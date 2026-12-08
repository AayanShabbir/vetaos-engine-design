import { useEffect, useRef } from 'react';
import { createHeroSunMaterial, type ShaderMaterialLike, type ShaderThreeLike } from '../../shell/solar/solarShaders';
import { SUN_TEXTURE_URL } from '../../shell/solar/solarConfig';
import styles from './LifeSunHero.module.css';

const THREE_SPECIFIER = '/vendor/three.module.min.js';
/** 30 fps is plenty for a slow surface and leaves the backdrop its GPU headroom. */
const FRAME_MS = 1000 / 30;
/** Reduced motion still needs a frame with structure, not a blank disc at t=0. */
const STILL_TIME = 8;

interface HeroRenderer {
  setPixelRatio(ratio: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  setClearColor(color: number, alpha?: number): void;
  render(scene: unknown, camera: unknown): void;
  dispose(): void;
}

type HeroThree = ShaderThreeLike & {
  WebGLRenderer: new (options: Record<string, unknown>) => HeroRenderer;
  Scene: new () => { add(object: unknown): void };
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => {
    aspect: number;
    position: { set(x: number, y: number, z: number): void };
    lookAt(x: number, y: number, z: number): void;
    updateProjectionMatrix(): void;
  };
  SphereGeometry: new (radius: number, widthSegments: number, heightSegments: number) => { dispose(): void };
  Mesh: new (geometry: unknown, material: unknown) => { position: { set(x: number, y: number, z: number): void } };
  TextureLoader: new () => { load(url: string): unknown };
};

/**
 * Life's hero Sun: a real, animated sun inside the hero card, so the station keeps one
 * shared backdrop while still having its subject.
 */
export function LifeSunHero({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let frame = 0;
    let extraCleanup: (() => void) | null = null;
    let renderer: HeroRenderer | null = null;
    let geometry: { dispose(): void } | null = null;
    let material: ShaderMaterialLike | null = null;

    const start = async () => {
      let three: HeroThree;
      try {
        three = (await import(/* @vite-ignore */ THREE_SPECIFIER)) as unknown as HeroThree;
      } catch {
        return;
      }
      if (disposed) return;
      try {
        renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch {
        renderer = null;
        return;
      }
      const gl = renderer;
      gl.setClearColor(0x000000, 0);

      const scene = new three.Scene();
      const camera = new three.PerspectiveCamera(38, 1, 0.1, 20);
      camera.position.set(0, 0, 3.4);
      camera.lookAt(0, 0, 0);

      const sunTex = new three.TextureLoader().load(SUN_TEXTURE_URL);
      const geo = new three.SphereGeometry(0.72, 96, 64);
      geometry = geo;
      const mat = createHeroSunMaterial(three, sunTex);
      material = mat;
      // Offset the disc right so the clock stays on empty sky instead of on the brightest pixels.
      const sun = new three.Mesh(geo, mat);
      sun.position.set(0.45, 0.30, 0);
      scene.add(sun);

      const resize = () => {
        const width = canvas.clientWidth || 320;
        const height = canvas.clientHeight || 240;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        gl.setSize(width, height, false);
      };
      resize();
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
      observer?.observe(canvas);

      const draw = (seconds: number) => {
        const uTime = mat.uniforms['uTime'];
        if (uTime) uTime.value = seconds;
        gl.render(scene, camera);
      };

      if (reducedMotion) {
        draw(STILL_TIME);
      } else {
        const t0 = performance.now();
        let last = 0;
        const loop = (now: number) => {
          if (disposed) return;
          frame = requestAnimationFrame(loop);
          if (document.hidden || now - last < FRAME_MS) return;
          last = now;
          draw((now - t0) / 1000);
        };
        frame = requestAnimationFrame(loop);
      }

      const onVisibility = () => {
        if (!document.hidden) resize();
      };
      document.addEventListener('visibilitychange', onVisibility);
      extraCleanup = () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
      };
    };

    void start();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      extraCleanup?.();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className={styles.sunCanvas} aria-hidden="true" />;
}
