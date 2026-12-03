import type { SolarFocusTarget } from '../backdropArbiter';
import {
  PLANET_SPECS,
  readSolarThemeColors,
  SUN_RADIUS,
  SUN_TEXTURE_URL,
  type PlanetSpec,
} from './solarConfig';

export type SolarFallbackReason = 'renderer-error' | 'texture-error' | 'context-lost' | 'import-error';

export interface SolarScheduler {
  requestAnimationFrame: (cb: (time: number) => void) => number;
  cancelAnimationFrame: (id: number) => void;
  now: () => number;
}

export interface SolarSceneState {
  mode: 'webgl' | 'fallback' | 'paused';
  focus: SolarFocusTarget;
  settled: boolean;
  frameCount: number;
  texturedFrames: number;
  running: boolean;
}

export interface SolarController {
  start: () => void;
  stop: () => void;
  setFocus: (focus: SolarFocusTarget) => void;
  setReducedMotion: (reduced: boolean) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
  getState: () => SolarSceneState;
}

interface ThreeVector3 {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): this;
  copy(v: ThreeVector3): this;
}

interface ThreeObject3D {
  position: ThreeVector3;
  rotation: { x: number; y: number; z: number };
  add(child: ThreeObject3D): this;
}

interface ThreeCamera extends ThreeObject3D {
  aspect: number;
  updateProjectionMatrix(): void;
  lookAt(x: number, y: number, z: number): void;
}

interface ThreeMaterial {
  opacity?: number;
  dispose(): void;
}

interface ThreeGeometry {
  rotateX?(angle: number): ThreeGeometry;
  setAttribute?(name: string, attr: unknown): void;
  dispose(): void;
}

interface ThreeTexture {
  colorSpace?: unknown;
  dispose(): void;
}

interface ThreeRenderer {
  domElement: HTMLCanvasElement;
  setPixelRatio(ratio: number): void;
  setSize(w: number, h: number, updateStyle?: boolean): void;
  render(scene: ThreeObject3D, camera: ThreeCamera): void;
  dispose(): void;
}

export interface ThreeModuleLike {
  Scene: new () => ThreeObject3D & { background: unknown };
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => ThreeCamera;
  WebGLRenderer: new (opts: Record<string, unknown>) => ThreeRenderer;
  SphereGeometry: new (r: number, wSeg: number, hSeg: number) => ThreeGeometry;
  RingGeometry: new (inner: number, outer: number, thetaSeg: number) => ThreeGeometry;
  BufferGeometry: new () => ThreeGeometry & { setFromPoints(pts: ThreeVector3[]): ThreeGeometry };
  BufferAttribute: new (array: Float32Array, itemSize: number) => unknown;
  PointsMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  Points: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  MeshBasicMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  MeshStandardMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  LineBasicMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  Mesh: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  LineLoop: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  Group: new () => ThreeObject3D;
  AmbientLight: new (color: string | number, intensity: number) => ThreeObject3D;
  PointLight: new (color: string | number, intensity: number, distance?: number, decay?: number) => ThreeObject3D;
  TextureLoader: new () => {
    load(
      url: string,
      onLoad?: (tex: ThreeTexture) => void,
      onProgress?: undefined,
      onError?: (err: unknown) => void,
    ): ThreeTexture;
  };
  Color: new (color?: string | number) => unknown;
  Vector3: new (x?: number, y?: number, z?: number) => ThreeVector3;
  DoubleSide: unknown;
  AdditiveBlending: unknown;
  SRGBColorSpace?: unknown;
}

const DEFAULT_SCHEDULER: SolarScheduler = {
  requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
  cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
  now: () => performance.now(),
};

const SPRING_STIFFNESS = 1444;
const SPRING_DAMPING = 76;
const SETTLE_POS_EPS = 0.08;
const SETTLE_VEL_EPS = 0.4;

export interface CreateSolarControllerOptions {
  three: ThreeModuleLike;
  canvas: HTMLCanvasElement;
  initialFocus: SolarFocusTarget;
  reducedMotion: boolean;
  scheduler?: SolarScheduler;
  onFallback: (reason: SolarFallbackReason) => void;
  onFirstTexturedFrame?: () => void;
}

export function createSolarController(opts: CreateSolarControllerOptions): SolarController {
  const { three: THREE, canvas, onFallback, onFirstTexturedFrame } = opts;
  const scheduler = opts.scheduler ?? DEFAULT_SCHEDULER;
  const colors = readSolarThemeColors();

  let currentFocus: SolarFocusTarget = opts.initialFocus;
  let reducedMotion = opts.reducedMotion;
  let running = false;
  let disposed = false;
  let failed = false;
  let rafId: number | null = null;
  let lastTimeMs = 0;
  let simTimeSec = 0;
  let frameCount = 0;
  let texturedFrames = 0;
  let settled = true;
  let loadedTextures = 0;
  const expectedTextures = 1 + PLANET_SPECS.length + 1; // sun + 8 planets + saturn ring

  const geometries: ThreeGeometry[] = [];
  const materials: ThreeMaterial[] = [];
  const textures: ThreeTexture[] = [];

  const trackGeo = <T extends ThreeGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends ThreeMaterial>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends ThreeTexture>(t: T): T => {
    textures.push(t);
    return t;
  };

  let renderer: ThreeRenderer;
  try {
    const canProbeWebgl = typeof window !== 'undefined' && typeof window.WebGLRenderingContext === 'function';
    if (canProbeWebgl && !canvas.getContext('webgl2') && !canvas.getContext('webgl')) {
      throw new Error('WebGL unavailable');
    }
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    failed = true;
    onFallback('renderer-error');
    return {
      start: () => undefined,
      stop: () => undefined,
      setFocus: (nextFocus) => {
        currentFocus = nextFocus;
      },
      setReducedMotion: (next) => {
        reducedMotion = next;
      },
      resize: () => undefined,
      dispose: () => {
        disposed = true;
      },
      getState: () => ({
        mode: 'fallback',
        focus: currentFocus,
        settled: true,
        frameCount,
        texturedFrames,
        running: false,
      }),
    };
  }

  const width = canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1440) || 1440;
  const height = canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 900) || 900;
  renderer.setPixelRatio(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1);
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  if (colors.bg) {
    scene.background = new THREE.Color(colors.bg);
  }
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 400);

  const ambient = new THREE.AmbientLight(colors.ambientLight || 0x304060, 0.95);
  scene.add(ambient);
  const sunLight = new THREE.PointLight(colors.sunLight || 0xfff3dc, 12, 260, 0.2);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  // Subtle starfield
  const starCount = 650;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = ((i * 137.508) % 360) * (Math.PI / 180);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    const dist = 120 + (i % 7) * 14;
    starPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = dist * Math.cos(phi);
    starPositions[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute?.('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: colors.starfield ? new THREE.Color(colors.starfield) : undefined,
      size: 0.45,
      transparent: true,
      opacity: 0.62,
    }),
  );
  scene.add(new THREE.Points(starGeo, starMat));

  const loader = new THREE.TextureLoader();
  const handleTextureLoad = (tex: ThreeTexture) => {
    if (THREE.SRGBColorSpace !== undefined) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    loadedTextures += 1;
    if (!disposed && !failed && running) {
      renderCurrentFrame();
    }
  };
  const handleTextureError = () => {
    if (disposed || failed) return;
    failed = true;
    stopLoop();
    onFallback('texture-error');
  };

  // Sun
  const sunTex = trackTex(loader.load(SUN_TEXTURE_URL, handleTextureLoad, undefined, handleTextureError));
  const sunGeo = trackGeo(new THREE.SphereGeometry(SUN_RADIUS, 48, 36));
  const sunMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sunTex,
      color: colors.sunColor ? new THREE.Color(colors.sunColor) : undefined,
    }),
  );
  const sunMesh = new THREE.Mesh(sunGeo, sunMat);
  scene.add(sunMesh);

  // Subtle solar corona shell
  const coronaGeo = trackGeo(new THREE.SphereGeometry(SUN_RADIUS * 1.16, 32, 24));
  const coronaMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: colors.sunGlow ? new THREE.Color(colors.sunGlow) : undefined,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(new THREE.Mesh(coronaGeo, coronaMat));

  interface PlanetRuntime {
    spec: PlanetSpec;
    group: ThreeObject3D;
    mesh: ThreeObject3D;
    orbitMat: ThreeMaterial;
    angle: number;
  }

  const planets: PlanetRuntime[] = [];
  const planetById = new Map<string, PlanetRuntime>();

  for (const spec of PLANET_SPECS) {
    // Faint HUD orbit ring
    const ringPoints: ThreeVector3[] = [];
    const segments = 128;
    for (let i = 0; i < segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      ringPoints.push(new THREE.Vector3(Math.cos(a) * spec.orbitRadius, 0, Math.sin(a) * spec.orbitRadius));
    }
    const orbitGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(ringPoints));
    const orbitMat = trackMat(
      new THREE.LineBasicMaterial({
        color: colors.orbitRing ? new THREE.Color(colors.orbitRing) : undefined,
        transparent: true,
        opacity: spec.id === currentFocus ? 0.42 : 0.14,
      }),
    );
    scene.add(new THREE.LineLoop(orbitGeo, orbitMat));

    const group = new THREE.Group();
    const tex = trackTex(loader.load(spec.textureUrl, handleTextureLoad, undefined, handleTextureError));
    const geo = trackGeo(new THREE.SphereGeometry(spec.radius, 48, 32));
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = spec.tilt;
    if (spec.id === 'earth') {
      mesh.rotation.y = 2.1;
    }
    group.add(mesh);

    if (spec.ringTextureUrl) {
      const rTex = trackTex(loader.load(spec.ringTextureUrl, handleTextureLoad, undefined, handleTextureError));
      const rGeo = trackGeo(new THREE.RingGeometry(spec.radius * 1.32, spec.radius * 2.35, 64));
      rGeo.rotateX?.(-Math.PI * 0.5);
      const rMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: rTex,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        }),
      );
      const ringMesh = new THREE.Mesh(rGeo, rMat);
      ringMesh.rotation.z = spec.tilt;
      group.add(ringMesh);
    }

    if (spec.id === 'earth') {
      const atmoGeo = trackGeo(new THREE.SphereGeometry(spec.radius * 1.045, 36, 24));
      const atmoMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: colors.earthAtmosphere ? new THREE.Color(colors.earthAtmosphere) : undefined,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
        }),
      );
      group.add(new THREE.Mesh(atmoGeo, atmoMat));
    }

    const angle = spec.initialAngle;
    group.position.set(Math.cos(angle) * spec.orbitRadius, 0, Math.sin(angle) * spec.orbitRadius);
    scene.add(group);

    const runtime: PlanetRuntime = { spec, group, mesh, orbitMat, angle };
    planets.push(runtime);
    planetById.set(spec.id, runtime);
  }

  function computePlanetCenter(focus: SolarFocusTarget): [number, number, number] {
    if (focus === 'sun') return [0, 0, 0];
    const p = planetById.get(focus);
    if (!p) return [0, 0, 0];
    return [p.group.position.x, p.group.position.y, p.group.position.z];
  }

  function computeCameraGoal(focus: SolarFocusTarget): { pos: [number, number, number]; look: [number, number, number] } {
    if (focus === 'sun') {
      return {
        pos: [0, 22, 46],
        look: [0, 0, 0],
      };
    }
    const p = planetById.get(focus);
    if (!p) {
      return { pos: [0, 22, 46], look: [0, 0, 0] };
    }
    const px = p.group.position.x;
    const py = p.group.position.y;
    const pz = p.group.position.z;
    const [ox, oy, oz] = p.spec.focusOffset;
    const [lx, ly] = p.spec.lookOffset;
    const orbitDist = Math.hypot(px, pz) || 1;
    // Unit vector from planet toward Sun at origin, plus XZ tangent for 3/4 day-side framing
    const sx = -px / orbitDist;
    const sz = -pz / orbitDist;
    const tx = -sz;
    const tz = sx;
    const camDist = Math.hypot(ox, oz);
    const dirX = 0.9 * sx + 0.44 * tx;
    const dirZ = 0.9 * sz + 0.44 * tz;
    const rightX = dirZ;
    const rightZ = -dirX;
    return {
      pos: [px + camDist * dirX, py + oy, pz + camDist * dirZ],
      look: [px + lx * rightX, py + ly, pz + lx * rightZ],
    };
  }

  let prevFocusCenter: [number, number, number] = computePlanetCenter(currentFocus);
  const initialGoal = computeCameraGoal(currentFocus);
  const camPos: [number, number, number] = [...initialGoal.pos];
  const camVel: [number, number, number] = [0, 0, 0];
  const lookPos: [number, number, number] = [...initialGoal.look];
  const lookVel: [number, number, number] = [0, 0, 0];
  camera.position.set(camPos[0], camPos[1], camPos[2]);
  camera.lookAt(lookPos[0], lookPos[1], lookPos[2]);

  function snapToGoal() {
    const goal = computeCameraGoal(currentFocus);
    for (let i = 0; i < 3; i += 1) {
      camPos[i] = goal.pos[i]!;
      camVel[i] = 0;
      lookPos[i] = goal.look[i]!;
      lookVel[i] = 0;
    }
    settled = true;
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookPos[0], lookPos[1], lookPos[2]);
  }

  function updateOrbitHighlight() {
    for (const p of planets) {
      p.orbitMat.opacity = p.spec.id === currentFocus ? 0.42 : 0.14;
    }
  }

  function stepSimulation(dt: number) {
    if (!reducedMotion) {
      simTimeSec += dt;
      sunMesh.rotation.y += dt * 0.04;
      for (const p of planets) {
        p.angle = p.spec.initialAngle + simTimeSec * p.spec.orbitSpeed;
        p.group.position.set(
          Math.cos(p.angle) * p.spec.orbitRadius,
          0,
          Math.sin(p.angle) * p.spec.orbitRadius,
        );
        p.mesh.rotation.y += dt * p.spec.axialSpeed;
      }
    }

    const nextCenter = computePlanetCenter(currentFocus);
    for (let i = 0; i < 3; i += 1) {
      const dc = nextCenter[i]! - prevFocusCenter[i]!;
      camPos[i] = camPos[i]! + dc;
      lookPos[i] = lookPos[i]! + dc;
    }
    prevFocusCenter = nextCenter;

    const goal = computeCameraGoal(currentFocus);
    if (reducedMotion) {
      snapToGoal();
      return;
    }

    let maxPosDiff = 0;
    let maxVel = 0;
    const totalDt = Math.min(dt, 0.05);
    const steps = 2;
    const subDt = totalDt / steps;
    for (let s = 0; s < steps; s += 1) {
      for (let i = 0; i < 3; i += 1) {
        const dx = camPos[i]! - goal.pos[i]!;
        const ax = -SPRING_STIFFNESS * dx - SPRING_DAMPING * camVel[i]!;
        camVel[i] = camVel[i]! + ax * subDt;
        camPos[i] = camPos[i]! + camVel[i]! * subDt;

        const ldx = lookPos[i]! - goal.look[i]!;
        const lax = -SPRING_STIFFNESS * ldx - SPRING_DAMPING * lookVel[i]!;
        lookVel[i] = lookVel[i]! + lax * subDt;
        lookPos[i] = lookPos[i]! + lookVel[i]! * subDt;
      }
    }
    for (let i = 0; i < 3; i += 1) {
      maxPosDiff = Math.max(
        maxPosDiff,
        Math.abs(camPos[i]! - goal.pos[i]!),
        Math.abs(lookPos[i]! - goal.look[i]!),
      );
      maxVel = Math.max(maxVel, Math.abs(camVel[i]!), Math.abs(lookVel[i]!));
    }

    settled = maxPosDiff < SETTLE_POS_EPS && maxVel < SETTLE_VEL_EPS;
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookPos[0], lookPos[1], lookPos[2]);
  }

  function renderCurrentFrame() {
    if (disposed || failed) return;
    renderer.render(scene, camera);
    frameCount += 1;
    if (loadedTextures >= expectedTextures) {
      const prev = texturedFrames;
      texturedFrames += 1;
      if (prev === 0) {
        onFirstTexturedFrame?.();
      }
    }
  }

  function tick(nowMs: number) {
    if (!running || disposed || failed) return;
    const dt = lastTimeMs > 0 ? Math.max(0, Math.min(0.1, (nowMs - lastTimeMs) / 1000)) : 1 / 60;
    lastTimeMs = nowMs;
    stepSimulation(dt);
    renderCurrentFrame();
    if (running && !reducedMotion && !disposed && !failed) {
      rafId = scheduler.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (disposed || failed || running) return;
    running = true;
    lastTimeMs = scheduler.now();
    if (reducedMotion) {
      snapToGoal();
      renderCurrentFrame();
      return;
    }
    rafId = scheduler.requestAnimationFrame(tick);
  }

  function stopLoop() {
    running = false;
    if (rafId !== null) {
      scheduler.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
    if (disposed || failed) return;
    failed = true;
    stopLoop();
    onFallback('context-lost');
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  return {
    start: startLoop,
    stop: stopLoop,
    setFocus: (nextFocus: SolarFocusTarget) => {
      if (currentFocus === nextFocus) return;
      currentFocus = nextFocus;
      prevFocusCenter = computePlanetCenter(currentFocus);
      updateOrbitHighlight();
      if (reducedMotion) {
        snapToGoal();
        if (running) renderCurrentFrame();
      } else {
        settled = false;
      }
    },
    setReducedMotion: (next: boolean) => {
      if (reducedMotion === next) return;
      reducedMotion = next;
      if (reducedMotion) {
        if (rafId !== null) {
          scheduler.cancelAnimationFrame(rafId);
          rafId = null;
        }
        snapToGoal();
        if (running) {
          renderCurrentFrame();
        }
      } else if (running && rafId === null) {
        lastTimeMs = scheduler.now();
        rafId = scheduler.requestAnimationFrame(tick);
      }
    },
    resize: (nextWidth: number, nextHeight: number) => {
      if (disposed || failed || !nextWidth || !nextHeight) return;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight, false);
      if (running) {
        renderCurrentFrame();
      }
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      stopLoop();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();
    },
    getState: () => ({
      mode: failed ? 'fallback' : running ? 'webgl' : 'paused',
      focus: currentFocus,
      settled,
      frameCount,
      texturedFrames,
      running,
    }),
  };
}
