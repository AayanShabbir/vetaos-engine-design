import fs from 'node:fs';
import path from 'node:path';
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

interface MaskRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseArgs(argv: string[]) {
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

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outDir, { recursive: true });

  const basePng = PNG.sync.read(fs.readFileSync(opts.baselinePath));
  const candPng = PNG.sync.read(fs.readFileSync(opts.candidatePath));

  const parityPath = path.join(opts.outDir, 'parity.json');
  const diffPath = path.join(opts.outDir, 'diff.png');

  if (basePng.width !== candPng.width || basePng.height !== candPng.height) {
    const mismatchResult = {
      baseline: opts.baselinePath,
      candidate: opts.candidatePath,
      baselineDimensions: { width: basePng.width, height: basePng.height },
      candidateDimensions: { width: candPng.width, height: candPng.height },
      pass: false,
      error: 'dimension_mismatch',
      timestamp: new Date().toISOString(),
    };
    fs.writeFileSync(parityPath, JSON.stringify(mismatchResult, null, 2));
    console.log(JSON.stringify(mismatchResult));
    process.exit(1);
  }

  const { width, height } = basePng;
  const totalPixels = width * height;
  const bufA = new Uint8Array(basePng.data);
  const bufB = new Uint8Array(candPng.data);

  const maskFlags = new Uint8Array(totalPixels);
  for (const rect of opts.masks) {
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
    threshold: opts.threshold,
    includeAA: false,
  });
  fs.writeFileSync(diffPath, PNG.sync.write(diffPng));

  const ssimRes = computeSsim(
    { data: bufA, width, height },
    { data: bufB, width, height },
  );
  const activePixels = Math.max(1, totalPixels - maskedPixels);
  const diffPct = Number(((diffPixels / activePixels) * 100).toFixed(4));
  const pass = diffPct <= opts.maxDiffPct;

  const result = {
    baseline: opts.baselinePath,
    candidate: opts.candidatePath,
    width,
    height,
    totalPixels,
    maskedPixels,
    diffPixels,
    diffPct,
    maxDiffPct: opts.maxDiffPct,
    threshold: opts.threshold,
    ssim: Number(ssimRes.mssim.toFixed(6)),
    pass,
    diffImagePath: diffPath,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(parityPath, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  process.exit(pass ? 0 : 1);
}

main();
