import type { SolarFocusTarget } from '../backdropArbiter';
import {
  earthCameraDistance,
  EARTH_REST_YAW,
  lifePlanetFrame,
  motionReduced,
  stepYaw,
  yawTarget,
  type LifeLatLon,
} from '../planetAnchor';
import {
  OVERVIEW_PLANET_OVERRIDES,
  OVERVIEW_PLANET_STYLES,
  OVERVIEW_SUN_RADIUS,
  overviewCameraDistance,
  overviewCameraOffset,
  overviewClearWidth,
  PLANET_SPECS,
  readSolarThemeColors,
  SUN_RADIUS,
  SUN_TEXTURE_URL,
  type PlanetSpec,
} from './solarConfig';
import {
  createOverviewCoronaMaterial,
  createOverviewOrbitMaterial,
  createOverviewPlanetMaterial,
  createOverviewSaturnRingMaterial,
  createOverviewSunMaterial,
  type ShaderMaterialLike,
  type ShaderThreeLike,
} from './solarShaders';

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

export interface SolarAnchorState {
  yaw: number;
  targetYaw: number;
  yawVel: number;
  settled: boolean;
  bearing: number;
  restYaw: number;
  anchor: LifeLatLon | null;
}

export interface SolarFocusProjection {
  centreX: number;
  centreY: number;
  diameter: number;
}

export interface SolarController {
  start: () => void;
  stop: () => void;
  setFocus: (focus: SolarFocusTarget) => void;
  setAnchor: (anchor: LifeLatLon | null) => void;
  getAnchor: () => SolarAnchorState;
  projectFocused: () => SolarFocusProjection | null;
  /** Mars' on-screen position, only while the overview is focused and the body is inside the viewport and in front of the camera. */
  projectBody: (id: 'mars') => SolarFocusProjection | null;
  setReducedMotion: (reduced: boolean) => void;
  setOverviewOrbits?: (visible: boolean) => void;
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
  clone?(): ThreeVector3;
  add?(v: ThreeVector3): this;
  multiplyScalar?(s: number): this;
  project?(camera: ThreeCamera): this;
  applyQuaternion?(q: { x: number; y: number; z: number; w: number }): this;
}

interface ThreeObject3D {
  position: ThreeVector3;
  rotation: { x: number; y: number; z: number };
  scale?: { set(x: number, y: number, z: number): void };
  visible?: boolean;
  material?: unknown;
  add(child: ThreeObject3D): this;
}

interface ThreeCamera extends ThreeObject3D {
  aspect: number;
  fov?: number;
  matrixWorld?: { elements: number[] };
  quaternion?: { x: number; y: number; z: number; w: number };
  updateProjectionMatrix(): void;
  updateMatrixWorld?(force?: boolean): void;
  lookAt(x: number, y: number, z: number): void;
  setViewOffset?(fullWidth: number, fullHeight: number, x: number, y: number, width: number, height: number): void;
  clearViewOffset?(): void;
}

interface ThreeMaterial {
  opacity?: number;
  roughness?: number;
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
  PlaneGeometry?: new (w: number, h: number) => ThreeGeometry;
  BufferGeometry: new () => ThreeGeometry & { setFromPoints(pts: ThreeVector3[]): ThreeGeometry };
  BufferAttribute: new (array: Float32Array, itemSize: number) => unknown;
  PointsMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  Points: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  MeshBasicMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  MeshStandardMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  ShaderMaterial?: ShaderThreeLike['ShaderMaterial'];
  LineBasicMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  Mesh: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  LineLoop: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  Group: new () => ThreeObject3D;
  AmbientLight: new (color: string | number, intensity: number) => ThreeObject3D & { intensity?: number };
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
  NormalBlending?: unknown;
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
      setAnchor: () => undefined,
      getAnchor: () => ({
        yaw: EARTH_REST_YAW,
        targetYaw: EARTH_REST_YAW,
        yawVel: 0,
        settled: true,
        bearing: 0,
        restYaw: EARTH_REST_YAW,
        anchor: null,
      }),
      projectFocused: () => null,
      projectBody: () => null,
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
  let viewWidth = width;
  let viewHeight = height;
  renderer.setPixelRatio(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1);
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  if (colors.bg) {
    scene.background = new THREE.Color(colors.bg);
  }
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 400);

  const ambient = new THREE.AmbientLight(colors.ambientLight || 0x304060, 0.95);
  scene.add(ambient);
  // Modest neutral fill only in overview so small inner bodies and Mars remain legible without altering close-mode lighting.
  const overviewFill = new THREE.AmbientLight(0xd8e0ea, currentFocus === 'overview' ? 0.3 : 0);
  scene.add(overviewFill);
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

  const shaderThree = THREE.ShaderMaterial ? (THREE as unknown as ShaderThreeLike) : null;
  let overviewOrbitsVisible = true;

  function computeClearNdcHalfWidth(w: number): number {
    return Math.min(0.94, Math.max(0.24, (overviewClearWidth(w) / Math.max(w, 1)) * 0.96));
  }

  // Sun
  const sunTex = trackTex(loader.load(SUN_TEXTURE_URL, handleTextureLoad, undefined, handleTextureError));
  const sunGeo = trackGeo(new THREE.SphereGeometry(SUN_RADIUS, 48, 36));
  const sunMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sunTex,
      color: colors.sunColor ? new THREE.Color(colors.sunColor) : undefined,
    }),
  );
  const overviewSunMat = shaderThree ? trackMat(createOverviewSunMaterial(shaderThree, sunTex)) : sunMat;
  const sunMesh = new THREE.Mesh(sunGeo, currentFocus === 'overview' ? overviewSunMat : sunMat);
  scene.add(sunMesh);

  // Close-mode solar corona shell (kept for close modes only; overview uses soft radial billboard)
  const coronaGeo = trackGeo(new THREE.SphereGeometry(SUN_RADIUS * 1.16, 32, 24));
  const coronaMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: colors.sunGlow ? new THREE.Color(colors.sunGlow) : undefined,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    }),
  );
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  scene.add(coronaMesh);

  let coronaBillboard: ThreeObject3D | null = null;
  if (shaderThree && THREE.PlaneGeometry) {
    const coronaPlaneGeo = trackGeo(new THREE.PlaneGeometry(2, 2));
    const coronaBillboardMat = trackMat(createOverviewCoronaMaterial(shaderThree));
    coronaBillboard = new THREE.Mesh(coronaPlaneGeo, coronaBillboardMat);
    scene.add(coronaBillboard);
  }

  // Close-mode orbit opacity; overview uses depth-aware shader orbits centered on the Sun.
  function orbitOpacity(id: string): number {
    if (currentFocus === 'overview') return 0;
    return id === currentFocus ? 0.42 : 0.14;
  }

  interface PlanetRuntime {
    spec: PlanetSpec;
    group: ThreeObject3D;
    mesh: ThreeObject3D;
    mat: ThreeMaterial;
    overviewMat: ThreeMaterial;
    ringMesh?: ThreeObject3D;
    ringMat?: ThreeMaterial;
    overviewRingMat?: ThreeMaterial;
    orbitLine: ThreeObject3D;
    orbitMat: ThreeMaterial;
    overviewOrbitMat?: ShaderMaterialLike;
    overviewOrbitLine?: ThreeObject3D;
    angle: number;
  }

  const planets: PlanetRuntime[] = [];
  const planetById = new Map<string, PlanetRuntime>();

  for (const spec of PLANET_SPECS) {
    const ov = OVERVIEW_PLANET_OVERRIDES[spec.id];
    // Close-mode HUD orbit ring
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
        opacity: orbitOpacity(spec.id),
      }),
    );
    const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
    scene.add(orbitLine);

    // Overview depth-aware orbit ellipse centered on the Sun at overview orbitRadius
    let overviewOrbitMat: ShaderMaterialLike | undefined;
    let overviewOrbitLine: ThreeObject3D | undefined;
    if (shaderThree) {
      const ovRingPoints: ThreeVector3[] = [];
      for (let i = 0; i < segments; i += 1) {
        const a = (i / segments) * Math.PI * 2;
        ovRingPoints.push(new THREE.Vector3(Math.cos(a) * ov.orbitRadius, 0, Math.sin(a) * ov.orbitRadius));
      }
      const ovOrbitGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(ovRingPoints));
      overviewOrbitMat = trackMat(createOverviewOrbitMaterial(shaderThree, 0x8bc6ec));
      overviewOrbitMat.uniforms.uClearNdcHalfWidth!.value = computeClearNdcHalfWidth(viewWidth);
      overviewOrbitLine = new THREE.LineLoop(ovOrbitGeo, overviewOrbitMat);
      scene.add(overviewOrbitLine);
    }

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
    const overviewMat = shaderThree
      ? trackMat(createOverviewPlanetMaterial(shaderThree, tex, OVERVIEW_PLANET_STYLES[spec.id]))
      : mat;
    const mesh = new THREE.Mesh(geo, currentFocus === 'overview' ? overviewMat : mat);
    mesh.rotation.z = spec.tilt;
    if (spec.id === 'earth') {
      mesh.rotation.y = 2.1;
    }
    group.add(mesh);

    let ringMesh: ThreeObject3D | undefined;
    let ringMat: ThreeMaterial | undefined;
    let overviewRingMat: ThreeMaterial | undefined;
    if (spec.ringTextureUrl) {
      const innerR = spec.radius * 1.32;
      const outerR = spec.radius * 2.35;
      const rTex = trackTex(loader.load(spec.ringTextureUrl, handleTextureLoad, undefined, handleTextureError));
      const rGeo = trackGeo(new THREE.RingGeometry(innerR, outerR, 64));
      rGeo.rotateX?.(-Math.PI * 0.5);
      ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: rTex,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        }),
      );
      overviewRingMat = shaderThree
        ? trackMat(createOverviewSaturnRingMaterial(shaderThree, rTex, innerR, outerR))
        : ringMat;
      ringMesh = new THREE.Mesh(rGeo, currentFocus === 'overview' ? overviewRingMat : ringMat);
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

    const runtime: PlanetRuntime = {
      spec,
      group,
      mesh,
      mat,
      overviewMat,
      ringMesh,
      ringMat,
      overviewRingMat,
      orbitLine,
      orbitMat,
      overviewOrbitMat,
      overviewOrbitLine,
      angle,
    };
    planets.push(runtime);
    planetById.set(spec.id, runtime);
  }

  function applyFocusComposition() {
    const isOverview = currentFocus === 'overview';
    const sunScale = isOverview ? OVERVIEW_SUN_RADIUS / SUN_RADIUS : 1;
    sunMesh.scale?.set(sunScale, sunScale, sunScale);
    sunMesh.material = isOverview ? overviewSunMat : sunMat;

    // Overview uses the soft radial corona billboard; close modes keep the subtle shell.
    coronaMesh.scale?.set(sunScale, sunScale, sunScale);
    coronaMesh.visible = !isOverview || !coronaBillboard;
    coronaMat.opacity = isOverview ? 0.26 : 0.16;
    if (coronaBillboard) {
      coronaBillboard.visible = isOverview;
    }

    for (const p of planets) {
      if (isOverview) {
        const ov = OVERVIEW_PLANET_OVERRIDES[p.spec.id];
        const s = ov.radius / p.spec.radius;
        p.group.scale?.set(s, s, s);
        p.mat.roughness = 0.68;
        p.mesh.material = p.overviewMat;
        if (p.ringMesh && p.overviewRingMat) p.ringMesh.material = p.overviewRingMat;
        p.group.position.set(Math.cos(ov.initialAngle) * ov.orbitRadius, 0, Math.sin(ov.initialAngle) * ov.orbitRadius);
      } else {
        p.group.scale?.set(1, 1, 1);
        p.mat.roughness = 0.85;
        p.mesh.material = p.mat;
        if (p.ringMesh && p.ringMat) p.ringMesh.material = p.ringMat;
        p.angle = p.spec.initialAngle + simTimeSec * p.spec.orbitSpeed;
        p.group.position.set(Math.cos(p.angle) * p.spec.orbitRadius, 0, Math.sin(p.angle) * p.spec.orbitRadius);
      }
      p.orbitLine.visible = !isOverview;
      if (p.overviewOrbitLine) {
        p.overviewOrbitLine.visible = isOverview && overviewOrbitsVisible;
      }
      if (p.overviewOrbitMat) {
        p.overviewOrbitMat.uniforms.uOrbitOpacity!.value = isOverview && overviewOrbitsVisible ? 0.18 : 0;
      }
    }
  }
  applyFocusComposition();

  function computePlanetCenter(focus: SolarFocusTarget): [number, number, number] {
    if (focus === 'sun' || focus === 'overview') return [0, 0, 0];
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
    if (focus === 'overview') {
      return {
        pos: overviewCameraOffset(overviewCameraDistance(viewWidth, viewHeight, camera.fov || 42)),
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
    const orbitDist = Math.hypot(px, pz) || 1;
    // Unit vector from planet toward Sun at origin, plus XZ tangent for 3/4 day-side framing
    const sx = -px / orbitDist;
    const sz = -pz / orbitDist;
    const tx = -sz;
    const tz = sx;
    const dirX = 0.9 * sx + 0.44 * tx;
    const dirZ = 0.9 * sz + 0.44 * tz;
    // Every planet gets Earth's framing (Life D1): distance from its radius, disc centred and sized by frameFocusOnScreen.
    const dirLen = Math.hypot(dirX, dirZ) || 1;
    const d = earthCameraDistance(viewHeight, p.spec.radius, camera.fov || 42);
    return {
      pos: [px + (d * dirX) / dirLen, py, pz + (d * dirZ) / dirLen],
      look: [px, py, pz],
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
    frameFocusOnScreen();
  }

  function updateOrbitHighlight() {
    for (const p of planets) {
      p.orbitMat.opacity = orbitOpacity(p.spec.id);
    }
  }

  function updateLightingForFocus() {
    overviewFill.intensity = currentFocus === 'overview' ? 0.3 : 0;
  }

  let lifeAnchor: LifeLatLon | null = null;
  let anchorQueued = false;
  let queuedAnchor: LifeLatLon | null = null;
  let anchorLock: string | null = null;
  let yawBearing = 0;
  let yawTargetAngle = EARTH_REST_YAW;
  let yawVel = 0;
  let yawSettled = true;

  // The pin yaws the focused planet (School: Mars). The overview has none, so nothing yaws in Life.
  function anchorRuntime() {
    if (currentFocus === 'overview') return undefined;
    return planetById.get(currentFocus) ?? planetById.get('earth');
  }

  function yawReduced(): boolean {
    return reducedMotion || motionReduced();
  }

  function readAnchorState(): SolarAnchorState {
    const focused = anchorRuntime();
    return {
      yaw: focused?.mesh.rotation.y ?? EARTH_REST_YAW,
      targetYaw: yawTargetAngle,
      yawVel,
      settled: yawSettled,
      bearing: yawBearing,
      restYaw: EARTH_REST_YAW,
      anchor: lifeAnchor,
    };
  }

  function applyAnchor(next: LifeLatLon | null) {
    const earth = anchorRuntime();
    lifeAnchor = next;
    anchorLock = next && earth ? earth.spec.id : null;
    if (!earth) {
      yawSettled = true;
      return;
    }
    yawBearing = Math.atan2(camera.position.x - earth.group.position.x, camera.position.z - earth.group.position.z);
    yawTargetAngle = next
      ? yawTarget(earth.mesh.rotation.y, next.lon, yawBearing)
      : shortestRest(earth.mesh.rotation.y);
    if (yawReduced()) {
      earth.mesh.rotation.y = yawTargetAngle;
      yawVel = 0;
      yawSettled = true;
      return;
    }
    yawSettled = false;
  }

  function shortestRest(current: number): number {
    const tau = Math.PI * 2;
    let delta = (EARTH_REST_YAW - current) % tau;
    if (delta > Math.PI) delta -= tau;
    if (delta < -Math.PI) delta += tau;
    return current + delta;
  }

  function projectSphere(
    x: number,
    y: number,
    z: number,
    radius: number,
  ): (SolarFocusProjection & { ndc: [number, number, number] }) | null {
    if (!Number.isFinite(viewWidth) || !Number.isFinite(viewHeight) || viewWidth < 1 || viewHeight < 1) return null;
    camera.updateMatrixWorld?.(true);
    const centre = new THREE.Vector3(x, y, z);
    const clone = centre.clone;
    const project = centre.project;
    if (!clone || !project) return null;
    const projected = project.call(clone.call(centre), camera);
    const centreX = (projected.x * 0.5 + 0.5) * viewWidth;
    const centreY = (-projected.y * 0.5 + 0.5) * viewHeight;
    const right = new THREE.Vector3(1, 0, 0);
    if (camera.quaternion && right.applyQuaternion) {
      right.applyQuaternion(camera.quaternion);
    } else if (camera.matrixWorld) {
      const e = camera.matrixWorld.elements;
      right.set(e[0] ?? 1, e[1] ?? 0, e[2] ?? 0);
    }
    const edgePoint = clone.call(centre);
    edgePoint.add?.(right.multiplyScalar?.(radius) ?? right);
    const edge = project.call(edgePoint, camera);
    const edgeX = (edge.x * 0.5 + 0.5) * viewWidth;
    const edgeY = (-edge.y * 0.5 + 0.5) * viewHeight;
    const diameter = Math.hypot(edgeX - centreX, edgeY - centreY) * 2;
    if (
      !Number.isFinite(centreX) ||
      !Number.isFinite(centreY) ||
      !Number.isFinite(diameter) ||
      !Number.isFinite(projected.x) ||
      !Number.isFinite(projected.y) ||
      !Number.isFinite(projected.z)
    ) {
      return null;
    }
    return {
      centreX,
      centreY,
      diameter,
      ndc: [projected.x, projected.y, projected.z],
    };
  }

  function projectFocused(): SolarFocusProjection | null {
    // The overview frames the Sun-centred system on the Life clear centre.
    const target =
      currentFocus === 'overview'
        ? { x: 0, y: 0, z: 0, radius: OVERVIEW_SUN_RADIUS }
        : (() => {
            const body = anchorRuntime();
            return body
              ? { x: body.group.position.x, y: body.group.position.y, z: body.group.position.z, radius: body.spec.radius }
              : null;
          })();
    if (!target) return null;
    const full = projectSphere(target.x, target.y, target.z, target.radius);
    if (!full) return null;
    const { centreX, centreY, diameter } = full;
    return { centreX, centreY, diameter };
  }

  function projectBody(id: 'mars'): SolarFocusProjection | null {
    if (disposed || failed || !running || currentFocus !== 'overview') return null;
    const body = planetById.get(id);
    if (!body) return null;
    const radius = OVERVIEW_PLANET_OVERRIDES[id].radius;
    const full = projectSphere(body.group.position.x, body.group.position.y, body.group.position.z, radius);
    if (!full) return null;
    const [nx, ny, nz] = full.ndc;
    // Outside the frustum (off-screen or behind the camera): no target.
    if (Math.abs(nx) > 1 || Math.abs(ny) > 1 || nz < -1 || nz > 1) return null;
    return { centreX: full.centreX, centreY: full.centreY, diameter: full.diameter };
  }

  function frameFocusOnScreen() {
    if (currentFocus === 'sun' || viewWidth < 1 || viewHeight < 1) {
      camera.clearViewOffset?.();
      return;
    }
    camera.clearViewOffset?.();
    camera.updateMatrixWorld?.(true);
    const projected = projectFocused();
    if (!projected || !camera.setViewOffset) return;
    const desired = lifePlanetFrame(viewWidth, viewHeight);
    const overviewLift = currentFocus === 'overview' ? Math.round(viewHeight * 0.035) : 0;
    const dx = projected.centreX - desired.centreX;
    const dy = projected.centreY - (desired.centreY - overviewLift);
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    camera.setViewOffset(viewWidth, viewHeight, dx, dy, viewWidth, viewHeight);
  }

  function stepSimulation(dt: number) {
    if (!reducedMotion) {
      // Pause orbital drift during overview so initial silhouette separation holds; resume continuously in close modes.
      const advanceOrbit = currentFocus !== 'overview';
      if (advanceOrbit) {
        simTimeSec += dt;
      }
      sunMesh.rotation.y += dt * 0.04;
      for (const p of planets) {
        if (advanceOrbit) {
          p.angle = p.spec.initialAngle + simTimeSec * p.spec.orbitSpeed;
          p.group.position.set(
            Math.cos(p.angle) * p.spec.orbitRadius,
            0,
            Math.sin(p.angle) * p.spec.orbitRadius,
          );
        }
        if (anchorLock !== p.spec.id) {
          p.mesh.rotation.y += dt * p.spec.axialSpeed;
        }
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
      advanceYaw(0);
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
    advanceYaw(dt);
  }

  function advanceYaw(dt: number) {
    if (anchorQueued && (settled || yawReduced())) {
      applyAnchor(queuedAnchor);
      anchorQueued = false;
    }
    const earth = anchorRuntime();
    if (earth && !yawSettled && (settled || yawReduced())) {
      const next = stepYaw(earth.mesh.rotation.y, yawTargetAngle, yawVel, dt, yawReduced());
      earth.mesh.rotation.y = next.yaw;
      yawVel = next.vel;
      yawSettled = next.settled;
    }
    frameFocusOnScreen();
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
      applyFocusComposition();
      prevFocusCenter = computePlanetCenter(currentFocus);
      updateOrbitHighlight();
      updateLightingForFocus();
      if (lifeAnchor) {
        queuedAnchor = lifeAnchor;
        anchorQueued = true;
      }
      if (nextFocus === 'sun') camera.clearViewOffset?.();
      if (reducedMotion) {
        snapToGoal();
        if (running) renderCurrentFrame();
      } else {
        settled = false;
      }
    },
    setAnchor: (next) => {
      queuedAnchor = next;
      anchorQueued = true;
      if (settled || yawReduced()) {
        applyAnchor(next);
        anchorQueued = false;
        if (running) renderCurrentFrame();
      }
    },
    getAnchor: () => readAnchorState(),
    projectFocused,
    projectBody,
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
    setOverviewOrbits: (visible: boolean) => {
      overviewOrbitsVisible = visible;
      const isOverview = currentFocus === 'overview';
      for (const p of planets) {
        if (p.overviewOrbitLine) {
          p.overviewOrbitLine.visible = isOverview && overviewOrbitsVisible;
        }
        if (p.overviewOrbitMat) {
          p.overviewOrbitMat.uniforms.uOrbitOpacity!.value = isOverview && overviewOrbitsVisible ? 0.18 : 0;
        }
      }
      if (running) {
        renderCurrentFrame();
      }
    },
    resize: (nextWidth: number, nextHeight: number) => {
      if (disposed || failed || !Number.isFinite(nextWidth) || !Number.isFinite(nextHeight) || nextWidth <= 0 || nextHeight <= 0) return;
      viewWidth = nextWidth;
      viewHeight = nextHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight, false);
      const halfNdc = computeClearNdcHalfWidth(nextWidth);
      for (const p of planets) {
        if (p.overviewOrbitMat) {
          p.overviewOrbitMat.uniforms.uClearNdcHalfWidth!.value = halfNdc;
        }
      }
      // The overview distance depends on width; reduced motion has no spring to follow it.
      if (reducedMotion && currentFocus === 'overview') snapToGoal();
      frameFocusOnScreen();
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
