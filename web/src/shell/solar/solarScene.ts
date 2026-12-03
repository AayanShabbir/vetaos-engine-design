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

export interface SolarAnchorState {
  yaw: number;
  targetYaw: number;
  yawVel: number;
  settled: boolean;
  bearing: number;
  restYaw: number;
  anchor: LifeLatLon | null;
}

export interface SolarEarthProjection {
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
  projectEarth: () => SolarEarthProjection | null;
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
  clone?(): ThreeVector3;
  add?(v: ThreeVector3): this;
  multiplyScalar?(s: number): this;
  project?(camera: ThreeCamera): this;
  applyQuaternion?(q: { x: number; y: number; z: number; w: number }): this;
}

interface ThreeObject3D {
  position: ThreeVector3;
  rotation: { x: number; y: number; z: number };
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
      projectEarth: () => null,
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
    if (focus === 'earth') {
      const dirLen = Math.hypot(dirX, dirZ) || 1;
      const d = earthCameraDistance(viewHeight, p.spec.radius, camera.fov || 42);
      return {
        pos: [px + (d * dirX) / dirLen, py, pz + (d * dirZ) / dirLen],
        look: [px, py, pz],
      };
    }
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
    frameEarthOnScreen();
  }

  function updateOrbitHighlight() {
    for (const p of planets) {
      p.orbitMat.opacity = p.spec.id === currentFocus ? 0.42 : 0.14;
    }
  }

  let lifeAnchor: LifeLatLon | null = null;
  let anchorQueued = false;
  let queuedAnchor: LifeLatLon | null = null;
  let anchorLock: string | null = null;
  let yawBearing = 0;
  let yawTargetAngle = EARTH_REST_YAW;
  let yawVel = 0;
  let yawSettled = true;

  function earthRuntime() {
    return planetById.get('earth');
  }

  // The pin yaws the focused planet: Earth for Life, Mars for School.
  function anchorRuntime() {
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

  function projectEarth(): SolarEarthProjection | null {
    const earth = earthRuntime();
    if (!earth) return null;
    camera.updateMatrixWorld?.(true);
    const centre = new THREE.Vector3(earth.group.position.x, earth.group.position.y, earth.group.position.z);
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
    edgePoint.add?.(right.multiplyScalar?.(earth.spec.radius) ?? right);
    const edge = project.call(edgePoint, camera);
    const edgeX = (edge.x * 0.5 + 0.5) * viewWidth;
    const edgeY = (-edge.y * 0.5 + 0.5) * viewHeight;
    return {
      centreX,
      centreY,
      diameter: Math.hypot(edgeX - centreX, edgeY - centreY) * 2,
    };
  }

  function frameEarthOnScreen() {
    if (currentFocus !== 'earth' || viewWidth < 1 || viewHeight < 1) {
      camera.clearViewOffset?.();
      return;
    }
    camera.clearViewOffset?.();
    camera.updateMatrixWorld?.(true);
    const projected = projectEarth();
    if (!projected || !camera.setViewOffset) return;
    const desired = lifePlanetFrame(viewWidth, viewHeight);
    const dx = projected.centreX - desired.centreX;
    const dy = projected.centreY - desired.centreY;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    camera.setViewOffset(viewWidth, viewHeight, dx, dy, viewWidth, viewHeight);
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
    frameEarthOnScreen();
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
      if (lifeAnchor) {
        queuedAnchor = lifeAnchor;
        anchorQueued = true;
      }
      if (nextFocus !== 'earth') camera.clearViewOffset?.();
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
    projectEarth,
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
      viewWidth = nextWidth;
      viewHeight = nextHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight, false);
      frameEarthOnScreen();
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
