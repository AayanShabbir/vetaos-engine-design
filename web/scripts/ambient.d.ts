declare module 'ssim.js' {
  export interface SsimImageData {
    data: Uint8Array | Uint8ClampedArray;
    width: number;
    height: number;
  }
  export interface SsimResult {
    mssim: number;
    performance: number;
  }
  export type SsimFn = (
    img1: SsimImageData,
    img2: SsimImageData,
    options?: Record<string, unknown>,
  ) => SsimResult;

  const ssim: SsimFn & { ssim?: SsimFn; default?: SsimFn };
  export default ssim;
}

declare module 'gifenc' {
  export interface GifWriter {
    writeFrame(
      index: Uint8Array,
      width: number,
      height: number,
      opts?: {
        palette?: number[][];
        delay?: number;
        repeat?: number;
        transparent?: boolean;
        transparentIndex?: number;
        dispose?: number;
      },
    ): void;
    finish(): void;
    bytes(): Uint8Array;
  }
  export function GIFEncoder(): GifWriter;
  export function quantize(rgba: Uint8Array | Uint8ClampedArray, maxColors: number): number[][];
  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    palette: number[][],
  ): Uint8Array;
  const gifencDefault: {
    GIFEncoder: typeof GIFEncoder;
    quantize: typeof quantize;
    applyPalette: typeof applyPalette;
  };
  export default gifencDefault;
}
