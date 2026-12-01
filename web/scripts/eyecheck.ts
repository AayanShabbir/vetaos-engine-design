import fs from 'node:fs';
import path from 'node:path';
import gifencPkg from 'gifenc';
import pixelmatch from 'pixelmatch';

const { applyPalette, GIFEncoder, quantize } = gifencPkg;
import { chromium, type Browser, type Page } from 'playwright-core';
import { PNG } from 'pngjs';

interface ViewportSpec {
  width: number;
  height: number;
}

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GridTileMeta {
  id: string;
  file: string;
  row: number;
  col: number;
  logicalBounds: Bounds;
  physicalBounds: Bounds;
}

interface RegionTileMeta {
  id: string;
  kind: string;
  file: string;
  logicalBounds: Bounds;
  physicalBounds: Bounds;
}

interface CompareTileMeta {
  id: string;
  file: string;
  row: number;
  col: number;
}

function parseArgs(argv: string[]) {
  const args = new Map<string, string | boolean>();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token || !token.startsWith('--')) continue;
    const key = token.slice(2);
    if (key === 'self-compare' || key === 'headed') {
      args.set(key, true);
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      throw new Error(`Missing value for --${key}`);
    }
    args.set(key, next);
    i++;
  }

  const url = args.get('url');
  const out = args.get('out');
  if (typeof url !== 'string' || !url) {
    throw new Error('Missing required --url <url>');
  }
  if (typeof out !== 'string' || !out) {
    throw new Error('Missing required --out <dir>');
  }

  const vpRaw = typeof args.get('viewport') === 'string' ? (args.get('viewport') as string) : '1440x900';
  const [wStr, hStr] = vpRaw.split('x');
  const width = Number(wStr);
  const height = Number(hStr);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid --viewport "${vpRaw}"`);
  }

  const waitMsRaw = args.get('wait-ms');
  const waitMs = typeof waitMsRaw === 'string' ? Number(waitMsRaw) : 500;
  if (!Number.isFinite(waitMs) || waitMs < 0) {
    throw new Error(`Invalid --wait-ms "${String(waitMsRaw)}"`);
  }

  return {
    url,
    outDir: path.resolve(out),
    viewport: { width, height } as ViewportSpec,
    name: typeof args.get('name') === 'string' ? (args.get('name') as string) : 'capture',
    ref: typeof args.get('ref') === 'string' ? (args.get('ref') as string) : undefined,
    selfCompare: Boolean(args.get('self-compare')),
    waitMs,
    headed: Boolean(args.get('headed')),
  };
}

function resolveExecutablePath(): string | undefined {
  const envPath = process.env.CHROMIUM_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (fs.existsSync(macChrome)) return macChrome;
  return undefined;
}

function buildLaunchArgs(headed: boolean): string[] {
  const args = ['--ignore-gpu-blocklist'];
  if (process.platform === 'linux') {
    args.push('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  } else if (process.platform === 'darwin' && headed) {
    args.push('--enable-gpu-rasterization', '--use-angle=metal');
  }
  return args;
}

function cropPng(src: PNG, x: number, y: number, w: number, h: number): PNG {
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(src, out, x, y, w, h, 0, 0);
  return out;
}

function computeAxisOrigins(total: number, tileSize: number, overlap: number): number[] {
  if (total <= tileSize) return [0];
  const step = tileSize - overlap;
  const origins: number[] = [];
  let cur = 0;
  while (cur + tileSize < total) {
    origins.push(cur);
    cur += step;
  }
  const last = Math.max(0, total - tileSize);
  if (origins[origins.length - 1] !== last) {
    origins.push(last);
  }
  return origins;
}

function downsample2x(src: PNG): { width: number; height: number; data: Uint8Array } {
  const w = Math.max(1, Math.floor(src.width / 2));
  const h = Math.max(1, Math.floor(src.height / 2));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const sx = Math.min(src.width - 1, x * 2 + dx);
          const sy = Math.min(src.height - 1, y * 2 + dy);
          const off = (sy * src.width + sx) * 4;
          r += src.data[off] ?? 0;
          g += src.data[off + 1] ?? 0;
          b += src.data[off + 2] ?? 0;
          a += src.data[off + 3] ?? 255;
        }
      }
      const outOff = (y * w + x) * 4;
      data[outOff] = Math.round(r / 4);
      data[outOff + 1] = Math.round(g / 4);
      data[outOff + 2] = Math.round(b / 4);
      data[outOff + 3] = Math.round(a / 4);
    }
  }
  return { width: w, height: h, data };
}

function writeBlinkGif(refPng: PNG, newPng: PNG, outPath: string): void {
  const frameA = downsample2x(refPng);
  const frameB = downsample2x(newPng);
  const encoder = GIFEncoder();

  for (const frame of [frameA, frameB]) {
    const palette = quantize(frame.data, 256);
    const index = applyPalette(frame.data, palette);
    encoder.writeFrame(index, frame.width, frame.height, {
      palette,
      delay: 500,
      repeat: 0,
    });
  }
  encoder.finish();
  fs.writeFileSync(outPath, encoder.bytes());
}

function makeSideBySide(left: PNG, right: PNG): PNG {
  const dividerW = 4;
  const w = left.width + dividerW + right.width;
  const h = Math.max(left.height, right.height);
  const out = new PNG({ width: w, height: h });

  // Fill divider & background with #1f2937
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4;
      out.data[off] = 0x1f;
      out.data[off + 1] = 0x29;
      out.data[off + 2] = 0x37;
      out.data[off + 3] = 255;
    }
  }
  PNG.bitblt(left, out, 0, 0, left.width, left.height, 0, 0);
  PNG.bitblt(right, out, 0, 0, right.width, right.height, left.width + dividerW, 0);
  return out;
}

function makeContactSheet(tiles: { png: PNG; row: number; col: number }[]): PNG {
  const maxRow = tiles.reduce((m, t) => Math.max(m, t.row), 0);
  const maxCol = tiles.reduce((m, t) => Math.max(m, t.col), 0);
  const cellW = Math.max(1, Math.floor((tiles[0]?.png.width ?? 960) / 2));
  const cellH = Math.max(1, Math.floor((tiles[0]?.png.height ?? 720) / 2));
  const gap = 8;
  const cols = maxCol + 1;
  const rows = maxRow + 1;
  const sheetW = cols * cellW + (cols + 1) * gap;
  const sheetH = rows * cellH + (rows + 1) * gap;
  const sheet = new PNG({ width: sheetW, height: sheetH });

  for (let i = 0; i < sheet.data.length; i += 4) {
    sheet.data[i] = 0x0b;
    sheet.data[i + 1] = 0x0f;
    sheet.data[i + 2] = 0x17;
    sheet.data[i + 3] = 255;
  }

  for (const t of tiles) {
    const down = downsample2x(t.png);
    const ox = gap + t.col * (cellW + gap);
    const oy = gap + t.row * (cellH + gap);
    const copyW = Math.min(cellW, down.width);
    const copyH = Math.min(cellH, down.height);
    for (let y = 0; y < copyH; y++) {
      for (let x = 0; x < copyW; x++) {
        const sOff = (y * down.width + x) * 4;
        const dOff = ((oy + y) * sheetW + (ox + x)) * 4;
        sheet.data[dOff] = down.data[sOff] ?? 0;
        sheet.data[dOff + 1] = down.data[sOff + 1] ?? 0;
        sheet.data[dOff + 2] = down.data[sOff + 2] ?? 0;
        sheet.data[dOff + 3] = down.data[sOff + 3] ?? 255;
      }
    }
  }
  return sheet;
}

async function inspectDomRuler(page: Page, url: string, vp: ViewportSpec) {
  const raw = await page.evaluate(() => {
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;

    function isShown(el: Element): boolean {
      if (!el.getClientRects().length) return false;
      if (el.closest('[hidden], [aria-hidden="true"]')) return false;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) <= 0) {
        return false;
      }
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= viewW || r.top >= viewH) return false;
      return true;
    }

    function textSampleOf(el: Element): string {
      return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64);
    }

    function hasDirectText(el: Element): boolean {
      for (const n of Array.from(el.childNodes)) {
        if (n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0) {
          return true;
        }
      }
      return false;
    }

    function parseRgba(str: string): [number, number, number, number] {
      const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
      if (!m) return [0, 0, 0, 0];
      return [
        Number(m[1] ?? 0),
        Number(m[2] ?? 0),
        Number(m[3] ?? 0),
        m[4] !== undefined ? Number(m[4]) : 1,
      ];
    }

    function blendOver(
      fg: [number, number, number, number],
      bg: [number, number, number],
    ): [number, number, number] {
      const a = Math.max(0, Math.min(1, fg[3]));
      return [
        fg[0] * a + bg[0] * (1 - a),
        fg[1] * a + bg[1] * (1 - a),
        fg[2] * a + bg[2] * (1 - a),
      ];
    }

    function relLuminance([r, g, b]: [number, number, number]): number {
      const toLin = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
    }

    const theme = document.documentElement.getAttribute('data-theme');
    const rootBase: [number, number, number] = theme === 'light' ? [245, 247, 250] : [5, 7, 12];

    function effectiveBg(el: Element): [number, number, number] {
      const chain: [number, number, number, number][] = [];
      let cur: Element | null = el;
      while (cur) {
        const bg = parseRgba(getComputedStyle(cur).backgroundColor);
        if (bg[3] > 0) chain.push(bg);
        cur = cur.parentElement;
      }
      let color: [number, number, number] = rootBase;
      for (let i = chain.length - 1; i >= 0; i--) {
        const layer = chain[i];
        if (layer) color = blendOver(layer, color);
      }
      return color;
    }

    const allEls = Array.from(document.querySelectorAll('body *')).filter(isShown);
    const elements: Array<{
      index: number;
      tag: string;
      id: string | null;
      testid: string | null;
      className: string;
      textSample: string;
      rect: { x: number; y: number; width: number; height: number };
      padding: { top: number; right: number; bottom: number; left: number };
      borderRadius: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      lineHeight: string;
      color: string;
      backgroundColor: string;
      contrastRatio: number | null;
    }> = [];

    allEls.forEach((el, index) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      let contrastRatio: number | null = null;
      if (hasDirectText(el)) {
        const fg = parseRgba(st.color);
        const bg = effectiveBg(el);
        const fgRgb = blendOver(fg, bg);
        const l1 = relLuminance(fgRgb);
        const l2 = relLuminance(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        contrastRatio = Math.round(ratio * 100) / 100;
      }

      elements.push({
        index,
        tag: el.tagName.toLowerCase(),
        id: el.id || null,
        testid: el.getAttribute('data-testid'),
        className: typeof el.className === 'string' ? el.className : '',
        textSample: textSampleOf(el),
        rect: {
          x: Math.round(r.left * 10) / 10,
          y: Math.round(r.top * 10) / 10,
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        },
        padding: {
          top: parseFloat(st.paddingTop) || 0,
          right: parseFloat(st.paddingRight) || 0,
          bottom: parseFloat(st.paddingBottom) || 0,
          left: parseFloat(st.paddingLeft) || 0,
        },
        borderRadius: st.borderRadius,
        fontSize: Math.round((parseFloat(st.fontSize) || 0) * 100) / 100,
        fontFamily: st.fontFamily,
        fontWeight: st.fontWeight,
        lineHeight: st.lineHeight,
        color: st.color,
        backgroundColor: st.backgroundColor,
        contrastRatio,
      });
    });

    // Near touches & alignment near misses among interactive/card siblings
    const nearTouches: Array<{
      kind: 'gap_lt_4' | 'overlap' | 'align_edge_1_to_3';
      a: { tag: string; id: string | null; testid: string | null; rect: Bounds };
      b: { tag: string; id: string | null; testid: string | null; rect: Bounds };
      gapPx: number;
      overlapPx: { x: number; y: number };
    }> = [];

    const interactiveSel =
      'button, a, input, select, [role="button"], [role="tab"], [class*="card"], [class*="panel"]';
    const candidates = allEls.filter((el) => el.matches(interactiveSel));
    for (let i = 0; i < candidates.length; i++) {
      const elA = candidates[i];
      if (!elA) continue;
      const rA = elA.getBoundingClientRect();
      for (let j = i + 1; j < candidates.length; j++) {
        const elB = candidates[j];
        if (!elB) continue;
        if (elA.contains(elB) || elB.contains(elA)) continue;
        if (elA.parentElement !== elB.parentElement) continue;
        const rB = elB.getBoundingClientRect();

        const ix = Math.max(0, Math.min(rA.right, rB.right) - Math.max(rA.left, rB.left));
        const iy = Math.max(0, Math.min(rA.bottom, rB.bottom) - Math.max(rA.top, rB.top));
        const gapX = Math.max(0, Math.max(rA.left, rB.left) - Math.min(rA.right, rB.right));
        const gapY = Math.max(0, Math.max(rA.top, rB.top) - Math.min(rA.bottom, rB.bottom));

        const infoA = {
          tag: elA.tagName.toLowerCase(),
          id: elA.id || null,
          testid: elA.getAttribute('data-testid'),
          rect: { x: rA.left, y: rA.top, width: rA.width, height: rA.height },
        };
        const infoB = {
          tag: elB.tagName.toLowerCase(),
          id: elB.id || null,
          testid: elB.getAttribute('data-testid'),
          rect: { x: rB.left, y: rB.top, width: rB.width, height: rB.height },
        };

        if (ix > 1 && iy > 1) {
          nearTouches.push({
            kind: 'overlap',
            a: infoA,
            b: infoB,
            gapPx: 0,
            overlapPx: { x: Math.round(ix * 10) / 10, y: Math.round(iy * 10) / 10 },
          });
        } else if ((iy > 1 && gapX >= 0 && gapX < 4) || (ix > 1 && gapY >= 0 && gapY < 4)) {
          const gap = iy > 1 ? gapX : gapY;
          nearTouches.push({
            kind: 'gap_lt_4',
            a: infoA,
            b: infoB,
            gapPx: Math.round(gap * 10) / 10,
            overlapPx: { x: 0, y: 0 },
          });
        } else {
          const parentDisplay = elA.parentElement
            ? getComputedStyle(elA.parentElement).display
            : '';
          if (/(flex|grid)/.test(parentDisplay)) {
            const topDelta = Math.abs(rA.top - rB.top);
            const leftDelta = Math.abs(rA.left - rB.left);
            if ((topDelta >= 1 && topDelta <= 3) || (leftDelta >= 1 && leftDelta <= 3)) {
              const delta = topDelta >= 1 && topDelta <= 3 ? topDelta : leftDelta;
              nearTouches.push({
                kind: 'align_edge_1_to_3',
                a: infoA,
                b: infoB,
                gapPx: Math.round(delta * 10) / 10,
                overlapPx: { x: 0, y: 0 },
              });
            }
          }
        }
      }
    }

    // Clips
    const clips: Array<{
      tag: string;
      id: string | null;
      testid: string | null;
      textSample: string;
      scrollWidth: number;
      clientWidth: number;
      scrollHeight: number;
      clientHeight: number;
      overflowX: string;
      overflowY: string;
      intentionalScroll: boolean;
    }> = [];
    for (const el of allEls) {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw > 0 && (el.scrollWidth > cw + 1 || el.scrollHeight > ch + 1)) {
        const st = getComputedStyle(el);
        const intentionalScroll = /(auto|scroll)/.test(`${st.overflowX} ${st.overflowY}`);
        clips.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          testid: el.getAttribute('data-testid'),
          textSample: textSampleOf(el),
          scrollWidth: el.scrollWidth,
          clientWidth: cw,
          scrollHeight: el.scrollHeight,
          clientHeight: ch,
          overflowX: st.overflowX,
          overflowY: st.overflowY,
          intentionalScroll,
        });
      }
    }

    // Small targets
    const smallTargets: Array<{
      tag: string;
      id: string | null;
      testid: string | null;
      textSample: string;
      width: number;
      height: number;
      minDim: number;
      compactSub24: boolean;
    }> = [];
    const targetSel =
      'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="switch"]';
    for (const el of allEls) {
      if (!el.matches(targetSel)) continue;
      const r = el.getBoundingClientRect();
      const minDim = Math.min(r.width, r.height);
      if (minDim < 32) {
        smallTargets.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          testid: el.getAttribute('data-testid'),
          textSample: textSampleOf(el),
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
          minDim: Math.round(minDim * 10) / 10,
          compactSub24: minDim < 24,
        });
      }
    }

    // Type floor violations (< 11px)
    const typeFloorViolations: Array<{
      tag: string;
      id: string | null;
      testid: string | null;
      textSample: string;
      fontSize: number;
    }> = [];
    for (const el of allEls) {
      const svgText =
        el.localName === 'text' && el.namespaceURI === 'http://www.w3.org/2000/svg';
      if (!hasDirectText(el) && !svgText) continue;
      const text = textSampleOf(el);
      if (!text) continue;
      const st = getComputedStyle(el);
      let px = parseFloat(st.fontSize) || 0;
      if (svgText) {
        const svgEl = el as unknown as SVGTextElement;
        const m = svgEl.getScreenCTM?.();
        if (m) px *= Math.hypot(m.c, m.d);
        px = Math.min(px, el.getBoundingClientRect().height);
      }
      if (px < 11) {
        typeFloorViolations.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          testid: el.getAttribute('data-testid'),
          textSample: text,
          fontSize: Math.round(px * 100) / 100,
        });
      }
    }

    // Overflows outside non-scrollable parents
    const overflows: Array<{
      tag: string;
      id: string | null;
      testid: string | null;
      parentTag: string;
      parentId: string | null;
      delta: { left: number; right: number; top: number; bottom: number };
    }> = [];
    for (const el of allEls) {
      const st = getComputedStyle(el);
      if (st.position === 'fixed') continue;
      const parent = el.parentElement;
      if (!parent || parent === document.body || parent === document.documentElement) continue;
      const pst = getComputedStyle(parent);
      if (/(auto|scroll)/.test(`${pst.overflowX} ${pst.overflowY}`)) continue;
      const r = el.getBoundingClientRect();
      const pr = parent.getBoundingClientRect();
      const dl = Math.max(0, pr.left - r.left);
      const dr = Math.max(0, r.right - pr.right);
      const dt = Math.max(0, pr.top - r.top);
      const db = Math.max(0, r.bottom - pr.bottom);
      if (dl > 1 || dr > 1 || dt > 1 || db > 1) {
        overflows.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          testid: el.getAttribute('data-testid'),
          parentTag: parent.tagName.toLowerCase(),
          parentId: parent.id || null,
          delta: {
            left: Math.round(dl * 10) / 10,
            right: Math.round(dr * 10) / 10,
            top: Math.round(dt * 10) / 10,
            bottom: Math.round(db * 10) / 10,
          },
        });
      }
    }

    const nearTouchesCount = nearTouches.filter((n) => n.kind !== 'align_edge_1_to_3').length;
    const alignmentNearMissesCount = nearTouches.filter(
      (n) => n.kind === 'align_edge_1_to_3',
    ).length;
    const clipsCount = clips.filter((c) => !c.intentionalScroll).length;
    const intentionalScrollCount = clips.filter((c) => c.intentionalScroll).length;
    const compactSub24TargetsCount = smallTargets.filter((t) => t.compactSub24).length;

    return {
      summary: {
        totalVisibleElements: elements.length,
        nearTouchesCount,
        alignmentNearMissesCount,
        clipsCount,
        intentionalScrollCount,
        smallTargetsCount: smallTargets.length,
        compactSub24TargetsCount,
        typeFloorViolationsCount: typeFloorViolations.length,
        overflowsCount: overflows.length,
        totalNearMisses:
          nearTouchesCount +
          alignmentNearMissesCount +
          clipsCount +
          typeFloorViolations.length +
          overflows.length,
      },
      elements,
      near_touches: nearTouches,
      clips,
      small_targets: smallTargets,
      type_floor_violations: typeFloorViolations,
      overflows,
    };
  });

  return {
    url,
    viewport: vp,
    deviceScaleFactor: 2,
    timestamp: new Date().toISOString(),
    ...raw,
  };
}

async function capturePage(
  browser: Browser,
  targetUrl: string,
  vp: ViewportSpec,
  waitMs: number,
  headed: boolean,
  outPngPath: string,
) {
  const context = await browser.newContext({
    viewport: vp,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.addInitScript('window.__name = window.__name || function(fn) { return fn; };');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page
    .goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 })
    .catch(() => page.goto(targetUrl, { waitUntil: 'load', timeout: 30000 }));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(waitMs);
  await page.screenshot({ path: outPngPath, fullPage: false, animations: 'disabled' });
  return { context, page, headed };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const tilesDir = path.join(opts.outDir, 'tiles');
  fs.mkdirSync(tilesDir, { recursive: true });

  const executablePath = resolveExecutablePath();
  let browser: Browser | null = null;

  try {
    browser = await chromium.launch({
      headless: !opts.headed,
      ...(executablePath ? { executablePath } : {}),
      args: buildLaunchArgs(opts.headed),
    });

    const fullPath = path.join(opts.outDir, 'full.png');
    const { context, page } = await capturePage(
      browser,
      opts.url,
      opts.viewport,
      opts.waitMs,
      opts.headed,
      fullPath,
    );

    // Step 3: DOM geometry & contrast ruler
    const ruler = await inspectDomRuler(page, opts.url, opts.viewport);
    fs.writeFileSync(path.join(opts.outDir, 'ruler.json'), JSON.stringify(ruler, null, 2));

    // Query semantic region boxes
    const regionSelectors: Array<{ kind: string; selector: string }> = [
      { kind: 'topbar', selector: '#veta-menubar, [data-testid="menubar"], header' },
      { kind: 'dock', selector: '#veta-dock, #prism-dock, nav[role="tablist"]' },
      { kind: 'hero', selector: '#earth-stage, main, [data-audit-area]' },
      {
        kind: 'panel',
        selector: '.veta-station-window, .hv-glass-island, [role="tabpanel"]:not([hidden])',
      },
      { kind: 'drawer', selector: '#veta-ai-drawer:not([hidden]), dialog[open], [role="dialog"]' },
    ];

    const regionBoxes = await page.evaluate((specs) => {
      const results: Array<{ kind: string; bounds: Bounds }> = [];
      for (const spec of specs) {
        const els = Array.from(document.querySelectorAll(spec.selector));
        for (const el of els) {
          if (!el.getClientRects().length || el.closest('[hidden], [aria-hidden="true"]')) continue;
          const st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) <= 0) {
            continue;
          }
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) continue;
          results.push({
            kind: spec.kind,
            bounds: { x: r.left, y: r.top, width: r.width, height: r.height },
          });
        }
      }
      return results;
    }, regionSelectors);

    await context.close();

    // Step 2: 2x Retina grid slicing & semantic crops
    const fullPng = PNG.sync.read(fs.readFileSync(fullPath));
    const scale = 2;
    const logicalTileW = 480;
    const logicalTileH = 360;
    const logicalOverlap = 48;

    const xs = computeAxisOrigins(opts.viewport.width, logicalTileW, logicalOverlap);
    const ys = computeAxisOrigins(opts.viewport.height, logicalTileH, logicalOverlap);

    const gridTiles: GridTileMeta[] = [];
    const rawGridPngs: Array<{ png: PNG; row: number; col: number }> = [];

    for (let r = 0; r < ys.length; r++) {
      for (let c = 0; c < xs.length; c++) {
        const lx = xs[c] ?? 0;
        const ly = ys[r] ?? 0;
        const lw = Math.min(logicalTileW, opts.viewport.width - lx);
        const lh = Math.min(logicalTileH, opts.viewport.height - ly);

        const px = lx * scale;
        const py = ly * scale;
        const pw = Math.min(lw * scale, fullPng.width - px);
        const ph = Math.min(lh * scale, fullPng.height - py);

        const id = `grid-r${r}-c${c}`;
        const file = `${id}.png`;
        const cropped = cropPng(fullPng, px, py, pw, ph);
        fs.writeFileSync(path.join(tilesDir, file), PNG.sync.write(cropped));
        rawGridPngs.push({ png: cropped, row: r, col: c });

        gridTiles.push({
          id,
          file,
          row: r,
          col: c,
          logicalBounds: { x: lx, y: ly, width: lw, height: lh },
          physicalBounds: { x: px, y: py, width: pw, height: ph },
        });
      }
    }

    const regionTiles: RegionTileMeta[] = [];
    const kindCounts = new Map<string, number>();
    for (const reg of regionBoxes) {
      const idx = kindCounts.get(reg.kind) ?? 0;
      kindCounts.set(reg.kind, idx + 1);

      const pad = 16;
      const lx = Math.max(0, Math.floor(reg.bounds.x - pad));
      const ly = Math.max(0, Math.floor(reg.bounds.y - pad));
      const rx = Math.min(opts.viewport.width, Math.ceil(reg.bounds.x + reg.bounds.width + pad));
      const by = Math.min(opts.viewport.height, Math.ceil(reg.bounds.y + reg.bounds.height + pad));
      const lw = rx - lx;
      const lh = by - ly;
      if (lw <= 0 || lh <= 0) continue;

      const px = lx * scale;
      const py = ly * scale;
      const pw = Math.min(lw * scale, fullPng.width - px);
      const ph = Math.min(lh * scale, fullPng.height - py);

      const id = `region-${reg.kind}-${idx}`;
      const file = `${id}.png`;
      const cropped = cropPng(fullPng, px, py, pw, ph);
      fs.writeFileSync(path.join(tilesDir, file), PNG.sync.write(cropped));

      regionTiles.push({
        id,
        kind: reg.kind,
        file,
        logicalBounds: { x: lx, y: ly, width: lw, height: lh },
        physicalBounds: { x: px, y: py, width: pw, height: ph },
      });
    }

    const compareTiles: CompareTileMeta[] = [];
    if (opts.selfCompare || opts.ref) {
      const newPath = path.join(opts.outDir, 'new.png');
      const refPath = path.join(opts.outDir, 'ref.png');
      fs.copyFileSync(fullPath, newPath);

      if (opts.selfCompare) {
        fs.copyFileSync(fullPath, refPath);
      } else if (opts.ref) {
        if (/^https?:\/\//i.test(opts.ref)) {
          const refCap = await capturePage(
            browser,
            opts.ref,
            opts.viewport,
            opts.waitMs,
            opts.headed,
            refPath,
          );
          await refCap.context.close();
        } else {
          fs.copyFileSync(path.resolve(opts.ref), refPath);
        }
      }

      const refPng = PNG.sync.read(fs.readFileSync(refPath));
      const newPng = PNG.sync.read(fs.readFileSync(newPath));

      if (refPng.width === newPng.width && refPng.height === newPng.height) {
        const diffPng = new PNG({ width: refPng.width, height: refPng.height });
        pixelmatch(refPng.data, newPng.data, diffPng.data, refPng.width, refPng.height, {
          threshold: 0.094,
          includeAA: false,
        });
        fs.writeFileSync(path.join(opts.outDir, 'diff.png'), PNG.sync.write(diffPng));
        writeBlinkGif(refPng, newPng, path.join(opts.outDir, 'blink.gif'));

        for (const gt of gridTiles) {
          const { x, y, width, height } = gt.physicalBounds;
          const leftCrop = cropPng(refPng, x, y, width, height);
          const rightCrop = cropPng(newPng, x, y, width, height);
          const sideBySide = makeSideBySide(leftCrop, rightCrop);
          const cId = `compare-r${gt.row}-c${gt.col}`;
          const cFile = `${cId}.png`;
          fs.writeFileSync(path.join(tilesDir, cFile), PNG.sync.write(sideBySide));
          compareTiles.push({ id: cId, file: cFile, row: gt.row, col: gt.col });
        }
      }

      const sheetPng = makeContactSheet(rawGridPngs);
      fs.writeFileSync(path.join(opts.outDir, 'sheet.png'), PNG.sync.write(sheetPng));
    }

    const manifest = {
      name: opts.name,
      viewport: opts.viewport,
      deviceScaleFactor: scale,
      physicalSize: { width: fullPng.width, height: fullPng.height },
      tileConfig: {
        logicalWidth: logicalTileW,
        logicalHeight: logicalTileH,
        logicalOverlap,
      },
      gridTiles,
      regionTiles,
      compareTiles,
      totalTiles: gridTiles.length + regionTiles.length,
    };

    fs.writeFileSync(path.join(tilesDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(
      JSON.stringify({
        name: opts.name,
        fullPath,
        totalTiles: manifest.totalTiles,
        gridTiles: gridTiles.length,
        regionTiles: regionTiles.length,
        compareTiles: compareTiles.length,
        summary: ruler.summary,
      }),
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
