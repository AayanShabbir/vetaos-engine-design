import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import ssimPkg from 'ssim.js';

const rawSsim: unknown = ssimPkg;
const candidateSsim =
  typeof rawSsim === 'function'
    ? (rawSsim as typeof ssimPkg)
    : ((rawSsim as { ssim?: typeof ssimPkg; default?: typeof ssimPkg }).ssim ??
      (rawSsim as { ssim?: typeof ssimPkg; default?: typeof ssimPkg }).default);
if (typeof candidateSsim !== 'function') {
  throw new Error('Unable to resolve ssim.js callable export');
}
const computeSsim = candidateSsim;

export interface MaskRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ParityOptions {
  baselinePath: string;
  candidatePath: string;
  outDir: string;
  maxDiffPct: number;
  threshold: number;
  masks: MaskRect[];
}

export function parseArgs(argv: string[]): ParityOptions {
  const args = new Map<string, string>();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token || !token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      throw new Error(`Missing value for --${key}`);
    }
    args.set(key, next);
    i++;
  }

  const baseline = args.get('baseline');
  const candidate = args.get('candidate');
  const out = args.get('out');
  if (!baseline || !candidate || !out) {
    throw new Error('Required: --baseline <png> --candidate <png> --out <dir>');
  }

  const maxDiffPct = args.has('max-diff-pct') ? Number(args.get('max-diff-pct')) : 2.0;
  const threshold = args.has('threshold') ? Number(args.get('threshold')) : 0.094;
  if (!Number.isFinite(maxDiffPct) || !Number.isFinite(threshold)) {
    throw new Error('Invalid numeric --max-diff-pct or --threshold');
  }

  const masks: MaskRect[] = [];
  const maskRaw = args.get('mask');
  if (maskRaw) {
    for (const part of maskRaw.split(';')) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const nums = trimmed.split(',').map((n) => Number(n.trim()));
      const [x, y, w, h] = nums;
      if (
        nums.length !== 4 ||
        x === undefined ||
        y === undefined ||
        w === undefined ||
        h === undefined ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(w) ||
        !Number.isFinite(h)
      ) {
        throw new Error(`Invalid --mask rect "${trimmed}"`);
      }
      masks.push({ x, y, w, h });
    }
  }

  return {
    baselinePath: path.resolve(baseline),
    candidatePath: path.resolve(candidate),
    outDir: path.resolve(out),
    maxDiffPct,
    threshold,
    masks,
  };
}

export { parseArgs as parseParityArgs };

export interface ComparePngsInput {
  baseline: PNG;
  candidate: PNG;
  masks?: MaskRect[];
  maxDiffPct?: number;
  threshold?: number;
  baselinePath?: string;
  candidatePath?: string;
  diffImagePath?: string;
  timestamp?: string;
}

export function comparePngs(input: ComparePngsInput): {
  result: Record<string, unknown> & { pass: boolean };
  diffPng: PNG | null;
} {
  const {
    baseline: basePng,
    candidate: candPng,
    masks = [],
    maxDiffPct = 2.0,
    threshold = 0.094,
    baselinePath = 'baseline.png',
    candidatePath = 'candidate.png',
    diffImagePath = 'diff.png',
    timestamp = new Date().toISOString(),
  } = input;

  if (basePng.width !== candPng.width || basePng.height !== candPng.height) {
    return {
      result: {
        baseline: baselinePath,
        candidate: candidatePath,
        baselineDimensions: { width: basePng.width, height: basePng.height },
        candidateDimensions: { width: candPng.width, height: candPng.height },
        pass: false,
        error: 'dimension_mismatch',
        timestamp,
      },
      diffPng: null,
    };
  }

  const { width, height } = basePng;
  const totalPixels = width * height;
  const bufA = new Uint8Array(basePng.data);
  const bufB = new Uint8Array(candPng.data);

  const maskFlags = new Uint8Array(totalPixels);
  for (const rect of masks) {
    const x0 = Math.max(0, Math.floor(rect.x));
    const y0 = Math.max(0, Math.floor(rect.y));
    const x1 = Math.min(width, Math.ceil(rect.x + rect.w));
    const y1 = Math.min(height, Math.ceil(rect.y + rect.h));
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const idx = y * width + x;
        maskFlags[idx] = 1;
        const off = idx * 4;
        bufA[off] = 0;
        bufA[off + 1] = 0;
        bufA[off + 2] = 0;
        bufA[off + 3] = 255;
        bufB[off] = 0;
        bufB[off + 1] = 0;
        bufB[off + 2] = 0;
        bufB[off + 3] = 255;
      }
    }
  }

  let maskedPixels = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (maskFlags[i] === 1) maskedPixels++;
  }

  const diffPng = new PNG({ width, height });
  const diffPixels = pixelmatch(bufA, bufB, diffPng.data, width, height, {
    threshold,
    includeAA: false,
  });

  const ssimRes = computeSsim(
    { data: bufA, width, height },
    { data: bufB, width, height },
  );
  const activePixels = Math.max(1, totalPixels - maskedPixels);
  const diffPct = Number(((diffPixels / activePixels) * 100).toFixed(4));
  const pass = diffPct <= maxDiffPct;

  return {
    result: {
      baseline: baselinePath,
      candidate: candidatePath,
      width,
      height,
      totalPixels,
      maskedPixels,
      diffPixels,
      diffPct,
      maxDiffPct,
      threshold,
      ssim: Number(ssimRes.mssim.toFixed(6)),
      pass,
      diffImagePath,
      timestamp,
    },
    diffPng,
  };
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outDir, { recursive: true });

  const basePng = PNG.sync.read(fs.readFileSync(opts.baselinePath));
  const candPng = PNG.sync.read(fs.readFileSync(opts.candidatePath));

  const parityPath = path.join(opts.outDir, 'parity.json');
  const diffPath = path.join(opts.outDir, 'diff.png');

  const { result, diffPng } = comparePngs({
    baseline: basePng,
    candidate: candPng,
    masks: opts.masks,
    maxDiffPct: opts.maxDiffPct,
    threshold: opts.threshold,
    baselinePath: opts.baselinePath,
    candidatePath: opts.candidatePath,
    diffImagePath: diffPath,
  });

  if (diffPng) {
    fs.writeFileSync(diffPath, PNG.sync.write(diffPng));
  }
  fs.writeFileSync(parityPath, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  process.exit(result.pass ? 0 : 1);
}

const isDirectRun =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  main();
}
