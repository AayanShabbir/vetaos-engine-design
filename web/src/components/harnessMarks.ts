// Harness mark geometry for HarnessSprite. Brand marks are the repo's own vector paths (no rasters).
// Claude, Codex, Grok and Hermes are original drawings in each brand's spirit; see SOURCES.md.
// All geometry is in a 24x24 box; HarnessSprite places it inside the 48x48 pad frame.
export type MarkShape =
  | { kind: 'path'; d: string; evenodd?: boolean }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; rx?: number }
  | { kind: 'circle'; cx: number; cy: number; r: number };

export interface HarnessMark {
  shapes: MarkShape[];
  /** Eye centres in the 24x24 box. */
  eyes: readonly [readonly [number, number], readonly [number, number]];
  /** Content centre (cx, cy) in the 24x24 box and scale k that puts the glyph in the shared 26-unit box. */
  fit: { cx: number; cy: number; k: number };
}

const pathShape = (d: string, evenodd = false): MarkShape => ({ kind: 'path', d, evenodd });

export const HARNESS_MARKS: Record<string, HarnessMark> = {
  claude: { shapes: [
    { kind: 'rect', x: 3, y: 7, w: 18, h: 10, rx: 1.5 },
    { kind: 'rect', x: 0, y: 10, w: 3, h: 4 },
    { kind: 'rect', x: 21, y: 10, w: 3, h: 4 },
    { kind: 'rect', x: 5, y: 17, w: 2, h: 4 },
    { kind: 'rect', x: 9, y: 17, w: 2, h: 4 },
    { kind: 'rect', x: 13, y: 17, w: 2, h: 4 },
    { kind: 'rect', x: 17, y: 17, w: 2, h: 4 },
  ], eyes: [[8, 11.5], [16, 11.5]], fit: { cx: 12.0, cy: 14.0, k: 1.0833 } },
  codex: { shapes: [{ kind: 'circle', cx: 7.6, cy: 7.6, r: 1.7 }, { kind: 'circle', cx: 12, cy: 7.6, r: 1.7 }, { kind: 'circle', cx: 16.4, cy: 7.6, r: 1.7 }, { kind: 'circle', cx: 7.6, cy: 12, r: 1.7 }, { kind: 'circle', cx: 12, cy: 12, r: 1.7 }, { kind: 'circle', cx: 16.4, cy: 12, r: 1.7 }, { kind: 'circle', cx: 7.6, cy: 16.4, r: 1.7 }, { kind: 'circle', cx: 12, cy: 16.4, r: 1.7 }, { kind: 'circle', cx: 16.4, cy: 16.4, r: 1.7 }], eyes: [[9, 12], [15, 12]], fit: { cx: 12.0, cy: 12.0, k: 1.25 } },
  // Simplified: a heavy rounded frame with one lintel stroke; the lower half is clear for the eyes.
  perplexity: { shapes: [
    pathShape('M6 2H18A4 4 0 0 1 22 6V18A4 4 0 0 1 18 22H6A4 4 0 0 1 2 18V6A4 4 0 0 1 6 2ZM5 5V19H19V5Z', true),
    { kind: 'rect', x: 5, y: 8.5, w: 14, h: 2.5 },
  ], eyes: [[9, 15], [15, 15]], fit: { cx: 12.0, cy: 12.0, k: 1.0 } },
  gemini: { shapes: [pathShape("M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81")], eyes: [[10, 12], [14, 12]], fit: { cx: 12.0, cy: 12.0, k: 0.9 } },
  // Arch with a crossbar: the two eyes sit on the crossbar; the clear middle is the negative space.
  antigravity: { shapes: [
    pathShape('M3 21V10A9 8.5 0 0 1 21 10V21H18V10A6 5.5 0 0 0 6 10V21Z'),
    { kind: 'rect', x: 6, y: 12, w: 12, h: 2.4 },
  ], eyes: [[9.5, 13.2], [14.5, 13.2]], fit: { cx: 12.0, cy: 11.25, k: 1.0 } },
  deepseek: { shapes: [pathShape("M23.748 4.651c-.254-.124-.364.113-.512.233-.051.04-.094.09-.137.137-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.155-.708-.311-.955-.65-.172-.24-.219-.509-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.094.172.187.129.323-.082.28-.18.553-.266.833-.055.179-.137.218-.328.14a5.5 5.5 0 0 1-1.737-1.179c-.857-.828-1.631-1.743-2.597-2.46a12 12 0 0 0-.689-.47c-.985-.957.13-1.743.387-1.836.27-.098.094-.433-.778-.428-.872.003-1.67.295-2.687.685a3 3 0 0 1-.465.136 9.6 9.6 0 0 0-2.883-.101c-1.885.21-3.39 1.1-4.497 2.622C.082 8.776-.231 10.854.152 13.02c.403 2.284 1.568 4.175 3.36 5.653 1.857 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.132-.284 4.994-1.86.47.234.962.328 1.78.398.629.058 1.235-.031 1.705-.129.735-.155.684-.836.418-.961-2.155-1.004-1.682-.595-2.112-.926 1.095-1.295 2.768-3.598 3.284-6.733.05-.346.115-.834.108-1.114-.004-.171.035-.238.23-.257a4.2 4.2 0 0 0 1.545-.475c1.397-.763 1.96-2.016 2.093-3.517.02-.23-.004-.467-.247-.588M11.58 18.168c-2.088-1.642-3.101-2.183-3.52-2.16-.39.024-.32.472-.234.763.09.288.207.487.371.74.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.168-1.361-.801-2.5-1.86-3.301-3.306-.775-1.393-1.225-2.888-1.299-4.482-.02-.385.094-.522.477-.592a4.7 4.7 0 0 1 1.53-.038c2.131.311 3.946 1.264 5.467 2.774.868.86 1.525 1.887 2.202 2.89.72 1.066 1.494 2.082 2.48 2.915.348.291.626.513.892.677-.802.09-2.14.109-3.055-.615zm1.001-6.44a.306.306 0 0 1 .415-.287.3.3 0 0 1 .113.074.3.3 0 0 1 .086.214c0 .17-.136.307-.308.307a.303.303 0 0 1-.306-.307m3.11 1.596c-.2.081-.4.151-.591.16a1.25 1.25 0 0 1-.798-.254c-.274-.23-.47-.358-.551-.758a1.7 1.7 0 0 1 .015-.588c.07-.327-.007-.537-.238-.727-.188-.156-.426-.199-.689-.199a.6.6 0 0 1-.254-.078.253.253 0 0 1-.114-.358 1 1 0 0 1 .192-.21c.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.392.451.462.576.685.915.176.264.336.536.446.848.066.194-.02.353-.25.45")], eyes: [[8.5, 12], [15.5, 12]], fit: { cx: 12.0, cy: 12.0, k: 0.85 } },
  grok: { shapes: [
    { kind: 'rect', x: 11, y: 1, w: 2, h: 5, rx: 1 },
    { kind: 'circle', cx: 12, cy: 1.2, r: 1.6 },
    { kind: 'rect', x: 3, y: 6, w: 18, h: 14, rx: 4 },
  ], eyes: [[9, 13], [15, 13]], fit: { cx: 12.0, cy: 9.8, k: 0.95 } },
  opencode: { shapes: [pathShape("M22 24H2V0h20zM17 4.8H7v14.4h10z", true)], eyes: [[9, 12], [15, 12]], fit: { cx: 12.0, cy: 12.0, k: 0.8 } },
  hermes: { shapes: [
    pathShape('M6 15 C6 8 9 5 12 5 C15 5 18 8 18 15 Z'),
    pathShape('M6 10 C3 9 1 6 1 3 C4 4 6 6 7 9 Z'),
    pathShape('M18 10 C21 9 23 6 23 3 C20 4 18 6 17 9 Z'),
  ], eyes: [[9.5, 12], [14.5, 12]], fit: { cx: 12.0, cy: 9.2, k: 0.9 } },
};

// Small-size variants (16 and 20 px): fewer, heavier strokes. HarnessSprite uses these at size <= 20.
export const HARNESS_MARKS_SMALL: Record<string, HarnessMark> = {
  perplexity: { shapes: [
    pathShape('M6 2H18A4 4 0 0 1 22 6V18A4 4 0 0 1 18 22H6A4 4 0 0 1 2 18V6A4 4 0 0 1 6 2ZM4.5 4.5V19.5H19.5V4.5Z', true),
  ], eyes: [[9, 13], [15, 13]], fit: { cx: 12.0, cy: 12.0, k: 1.0 } },
  deepseek: { shapes: [pathShape('M2 13.5C2 9.5 5 8 9 8H14.5L19.5 5V8.5C21.5 9 22 11 22 13.5C22 17 19 19 14 19H6C3.5 19 2 17 2 13.5Z')],
    eyes: [[8, 12.5], [15.5, 12.5]], fit: { cx: 12.0, cy: 12.0, k: 1.0 } },
  hermes: { shapes: [
    pathShape('M5 15C5 9 8 5 12 5C16 5 19 9 19 15Z'),
    pathShape('M5 11C2.5 10 1 7 1 3.5C3.8 4 6 6 7.5 9Z'),
    pathShape('M19 11C21.5 10 23 7 23 3.5C20.2 4 18 6 16.5 9Z'),
  ], eyes: [[9.5, 12.5], [14.5, 12.5]], fit: { cx: 12.0, cy: 11.5, k: 0.9 } },
};
