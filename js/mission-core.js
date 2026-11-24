/**
 * VetaOS Engine — Unified 3D + JARVIS/Ultron Mission Core
 * Layers:
 *   1. WebGL procedural HUD shader (./shaders/jarvis-core.glsl) on #jarvis-shader-canvas
 *   2. Three.js 3D geodesic core + 4 Fresnel panels + 520 particles + 3 filaments + 8 Keplerian spacecraft on #core-3d-canvas
 *   3. Interactive 5-cluster Repo Constellation SVG + CheckoutPage.tsx collision halo
 *   4. 4 Data-Scientist corner HUD readouts & 90-tick Flight Recorder scrubber
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { loadGLB } from './glb-loader.js';

const CYAN_HEX = 0x58d6eb;
const ICE_HEX = 0xb9f6ff;
const ALERT_HEX = 0xff5c6c;
const SVG_NS = 'http://www.w3.org/2000/svg';

const DEFAULT_BLENDER_URLS = {
  core: './assets/models/engine-core.glb',
  claude: './assets/models/claude.glb',
  codex: './assets/models/codex.glb',
  gemini: './assets/models/gemini.glb',
  xai: './assets/models/xai.glb',
  perplexity: './assets/models/perplexity.glb',
  grokbot: './assets/models/grokbot.glb',
  opencode: './assets/models/opencode.glb',
  deepseek: './assets/models/deepseek.glb',
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createLineMaterial(color, opacity) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
}

function createGlowMaterial(hexColor = 0x67eaff, gain = 0.2) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      color: { value: new THREE.Color(hexColor) },
      gain: { value: gain },
    },
    vertexShader:
      'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:
      'uniform vec3 color;uniform float gain;varying vec2 vUv;void main(){float d=length(vUv-0.5)*2.0;gl_FragColor=vec4(color,exp(-d*d*6.0)*gain);}',
  });
}

function buildSpacecraftGeometry(type, holoFill, edgeColor) {
  const P2 = Math.PI / 2;
  const wrap = (geom, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(geom, holoFill));
    group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geom, 20), createLineMaterial(edgeColor, 0.92)));
    group.position.set(...pos);
    group.rotation.set(...rot);
    return group;
  };

  const craft = new THREE.Group();
  if (type === 'torus-triad') {
    craft.add(wrap(new THREE.TorusGeometry(0.16, 0.022, 8, 28), [0, 0, 0], [P2, 0, 0]));
    craft.add(wrap(new THREE.SphereGeometry(0.06, 12, 8)));
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI * 2) / 3;
      craft.add(
        wrap(
          new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4),
          [Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08],
          [P2, 0, -a + P2]
        )
      );
    }
  } else if (type === 'twin-wing-probe') {
    craft.add(wrap(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 12), [0, 0, 0], [P2, 0, 0]));
    craft.add(wrap(new THREE.BoxGeometry(0.28, 0.012, 0.13), [-0.2, 0, 0]));
    craft.add(wrap(new THREE.BoxGeometry(0.28, 0.012, 0.13), [0.2, 0, 0]));
  } else if (type === 'binary-orbiter') {
    craft.add(wrap(new THREE.SphereGeometry(0.075, 14, 10), [-0.13, 0, 0]));
    craft.add(wrap(new THREE.SphereGeometry(0.075, 14, 10), [0.13, 0, 0]));
    craft.add(wrap(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), [0, 0, 0], [0, 0, P2]));
  } else if (type === 'delta-spear') {
    craft.add(wrap(new THREE.ConeGeometry(0.1, 0.32, 4), [0, 0, 0], [P2, Math.PI / 4, 0]));
    craft.add(wrap(new THREE.BoxGeometry(0.22, 0.012, 0.09), [0, 0, -0.1]));
  } else if (type === 'ringed-octa') {
    craft.add(wrap(new THREE.OctahedronGeometry(0.13)));
    craft.add(wrap(new THREE.TorusGeometry(0.2, 0.01, 6, 32), [0, 0, 0], [Math.PI / 2.4, 0, 0]));
  } else if (type === 'quad-antenna') {
    craft.add(wrap(new THREE.BoxGeometry(0.16, 0.16, 0.16)));
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      craft.add(wrap(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 4), [x * 0.07, 0.15, z * 0.07]));
    }
  } else if (type === 'vertex-cube') {
    const cube = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    craft.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube), createLineMaterial(edgeColor, 0.95)));
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          craft.add(wrap(new THREE.SphereGeometry(0.022, 8, 6), [x * 0.1, y * 0.1, z * 0.1]));
        }
      }
    }
  } else {
    craft.add(wrap(new THREE.CylinderGeometry(0.05, 0.065, 0.24, 10), [0, 0, 0], [P2, 0, 0]));
    craft.add(wrap(new THREE.ConeGeometry(0.05, 0.12, 10), [0, 0, 0.18], [P2, 0, 0]));
    craft.add(
      wrap(
        new THREE.SphereGeometry(0.14, 14, 6, 0, Math.PI * 2, 0, 0.8),
        [0, 0, -0.16],
        [-P2, 0, 0]
      )
    );
  }
  return craft;
}

function solveKepler(M, e) {
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 4; k += 1) {
    E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

async function initJarvisShaderCanvas(canvas) {
  if (!canvas) return null;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) return null;

  let fragSource = '';
  try {
    const res = await fetch('./shaders/jarvis-core.glsl');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fragSource = await res.text();
  } catch (err) {
    console.warn('Unable to load shaders/jarvis-core.glsl:', err);
    return null;
  }

  const vertSource = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  try {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertSource);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const locPos = gl.getAttribLocation(program, 'a_pos');
    const uniforms = {
      u_resolution: gl.getUniformLocation(program, 'u_resolution'),
      u_time: gl.getUniformLocation(program, 'u_time'),
      u_accent: gl.getUniformLocation(program, 'u_accent'),
      u_alert: gl.getUniformLocation(program, 'u_alert'),
      u_progress: gl.getUniformLocation(program, 'u_progress'),
      u_tests: gl.getUniformLocation(program, 'u_tests'),
      u_budget: gl.getUniformLocation(program, 'u_budget'),
      u_ultron: gl.getUniformLocation(program, 'u_ultron'),
    };

    return {
      render({ width, height, time, progress, tests, budget, ultron }) {
        if (width < 4 || height < 4) return;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(uniforms.u_resolution, width, height);
        gl.uniform1f(uniforms.u_time, time);
        gl.uniform3f(uniforms.u_accent, 0.435, 0.89, 1.0);
        gl.uniform3f(uniforms.u_alert, 1.0, 0.302, 0.369);
        gl.uniform1f(uniforms.u_progress, progress);
        gl.uniform1f(uniforms.u_tests, tests);
        gl.uniform1f(uniforms.u_budget, budget);
        gl.uniform1f(uniforms.u_ultron, ultron);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  } catch (err) {
    console.warn('Failed to compile jarvis-core.glsl:', err);
    return null;
  }
}

export function createMissionCore({
  viewportEl,
  canvas3d,
  canvasShader,
  constellationEl,
  overlayEl,
  fallbackEl,
  harnesses,
  constellation,
  ticks,
  onSelectHarness,
  onHoverHarness,
  onSelectStar,
  onSelectGate,
  onScrubTick,
  onTogglePlay,
  onFrame,
}) {
  let selectedId = harnesses[0]?.id || 'claude';
  let hoveredId = null;
  let activeTickIndex = ticks.length - 1;
  let isPlaying = false;
  let reducedMotion = false;
  let ultronResolvedOverride = false;
  let highlightedStarId = null;

  const smoothState = {
    progress: ticks[activeTickIndex]?.coreProgress ?? 0.68,
    tests: (ticks[activeTickIndex]?.testsPassed ?? 412) / (ticks[activeTickIndex]?.testsTotal ?? 418),
    budget: (ticks[activeTickIndex]?.tokenBurnCost ?? 8.4) / 12,
    ultron: ticks[activeTickIndex]?.ultronAlert ?? 0.78,
  };

  /* ----------------------------------------------------------------------
     1. THREE.JS GEODESIC CORE + 8 KEPLERIAN SPACECRAFT
     ---------------------------------------------------------------------- */
  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let coreGroup = null;
  let filamentsGroup = null;
  let particles = null;
  let innerCage = null;
  let nucleus = null;
  let coreGlow = null;
  let shellLines = null;
  let orbits = [];
  let shaderRunner = null;

  const projectedNodes = new Map();
  const chipButtons = new Map();
  let leaderSvg = null;
  let corePointLight = null;
  let coreBlenderGroup = null;
  let proceduralCoreShells = [];

  const holoFill = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader:
      'varying vec3 n;varying vec3 v;varying vec3 l;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);v=-mv.xyz;n=normalize(normalMatrix*normal);l=position;gl_Position=projectionMatrix*mv;}',
    fragmentShader:
      'varying vec3 n;varying vec3 v;varying vec3 l;void main(){float e=pow(1.0-abs(dot(normalize(n),normalize(v))),2.0);float s=pow(0.5+0.5*sin(l.y*90.0),14.0);gl_FragColor=vec4(0.24,0.84,1.0,0.04+e*0.26+s*0.05);}',
  });

  function buildAppleStudioEnvironment(glRenderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(glRenderer);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      const domeGeom = new THREE.SphereGeometry(20, 32, 16);
      const domeMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: 'varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `
          varying vec3 vPos;
          void main() {
            float y = vPos.y * 0.5 + 0.5;
            vec3 zenith = vec3(0.52, 0.80, 0.96);
            vec3 horizon = vec3(0.08, 0.14, 0.22);
            vec3 nadir = vec3(0.03, 0.05, 0.09);
            vec3 col = mix(nadir, horizon, smoothstep(0.0, 0.52, y));
            col = mix(col, zenith, smoothstep(0.48, 0.95, y));
            float keyBand = smoothstep(0.84, 0.98, dot(vPos, normalize(vec3(0.6, 0.65, 0.45))));
            float warmBand = smoothstep(0.86, 0.98, dot(vPos, normalize(vec3(-0.75, 0.25, -0.55))));
            col += vec3(0.85, 0.96, 1.0) * keyBand * 1.4;
            col += vec3(1.0, 0.84, 0.64) * warmBand * 0.9;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      envScene.add(new THREE.Mesh(domeGeom, domeMat));
      const rt = pmrem.fromScene(envScene, 0.035);
      domeGeom.dispose();
      domeMat.dispose();
      pmrem.dispose();
      return rt.texture;
    } catch (err) {
      console.warn('PMREM studio env fallback:', err);
      return null;
    }
  }

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas3d,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    scene = new THREE.Scene();
    const envTex = buildAppleStudioEnvironment(renderer);
    if (envTex) scene.environment = envTex;

    // Apple Keynote 3-Point Metallic/Glass PBR Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xd9f2ff, 0x0b121c, 1.4);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xc4f0ff, 2.5);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffdfb8, 1.65);
    rimLight.position.set(-7, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x88b8ff, 0.95);
    fillLight.position.set(0, -5, 4);
    scene.add(fillLight);

    corePointLight = new THREE.PointLight(CYAN_HEX, 1.8, 10, 1.6);
    corePointLight.position.set(0, 0, 0);
    scene.add(corePointLight);

    camera = new THREE.PerspectiveCamera(34, 1.5, 0.1, 80);
    camera.position.set(3.2, 2.75, 8.85);

    controls = new OrbitControls(camera, canvas3d);
    Object.assign(controls, {
      enableDamping: true,
      dampingFactor: 0.08,
      enablePan: false,
      enableZoom: false,
      rotateSpeed: 0.72,
    });
    controls.update();

    coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const shellGeom = new THREE.IcosahedronGeometry(1.12, 2);
    const sp = shellGeom.getAttribute('position');
    const cageVerts = [];
    for (let i = 0; i < sp.count; i += 3) {
      const tri = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(sp, i + k));
      const mid = tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1 / 3);
      if (mid.x > 0.05 && mid.z > 0.05) continue;
      for (let k = 0; k < 3; k += 1) {
        cageVerts.push(...tri[k].toArray(), ...tri[(k + 1) % 3].toArray());
      }
    }
    shellGeom.dispose();
    const cageGeom = new THREE.BufferGeometry();
    cageGeom.setAttribute('position', new THREE.Float32BufferAttribute(cageVerts, 3));
    shellLines = new THREE.LineSegments(cageGeom, createLineMaterial(CYAN_HEX, 0.24));
    coreGroup.add(shellLines);

    for (let i = 0; i < 4; i += 1) {
      const fresnelPanel = new THREE.Mesh(
        new THREE.SphereGeometry(1.06, 40, 20, i * 1.6 + 0.2, 0.85, 0.38, 2.05),
        holoFill
      );
      proceduralCoreShells.push(fresnelPanel);
      coreGroup.add(fresnelPanel);
    }

    const dustCoords = [];
    for (let i = 0; i < 520; i += 1) {
      const y = 1 - (2 * (i + 0.5)) / 520;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.399963;
      const rad = 0.32 + 0.64 * Math.sqrt((i % 41) / 40);
      dustCoords.push(rad * r * Math.cos(a), rad * y, rad * r * Math.sin(a));
    }
    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute('position', new THREE.Float32BufferAttribute(dustCoords, 3));
    particles = new THREE.Points(
      dustGeom,
      new THREE.PointsMaterial({
        color: 0x9deeff,
        size: 0.02,
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
      })
    );
    coreGroup.add(particles);

    filamentsGroup = new THREE.Group();
    coreGroup.add(filamentsGroup);
    for (let i = 0; i < 3; i += 1) {
      const pts = Array.from({ length: 90 }, (_, j) => {
        const p = j / 89;
        const a = p * Math.PI * 3 + (i * Math.PI * 2) / 3;
        const r = 0.18 + Math.sin(p * Math.PI) * 0.52;
        return new THREE.Vector3(Math.cos(a) * r, (p - 0.5) * 1.4, Math.sin(a) * r);
      });
      filamentsGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.0038, 5, false),
          new THREE.MeshBasicMaterial({
            color: 0x9bedff,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          })
        )
      );
    }

    nucleus = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16, 2),
      new THREE.MeshBasicMaterial({
        color: 0x6fd2ec,
        wireframe: true,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      })
    );
    coreGroup.add(nucleus);

    innerCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.44, 1),
      new THREE.MeshBasicMaterial({
        color: 0x73e8fb,
        wireframe: true,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      })
    );
    coreGroup.add(innerCage);

    coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), createGlowMaterial(0x67eaff, 0.12));
    coreGroup.add(coreGlow);

    const systemGroup = new THREE.Group();
    scene.add(systemGroup);

    orbits = harnesses.map((h, idx) => {
      const a = h.orbitParams?.semiMajor ?? 1.9 + idx * 0.32;
      const e = h.orbitParams?.eccentricity ?? 0.04 + 0.07 * ((idx * 0.618) % 1);
      const b = a * Math.sqrt(1 - e * e);
      const craftColor = new THREE.Color(h.color || '#6fe3ff');

      const o = {
        id: h.id,
        harness: h,
        a,
        e,
        b,
        n: (2 * Math.PI) / (42 * Math.pow(a / 1.9, 1.5)),
        M0: h.orbitParams?.phase ?? (idx * Math.PI) / 4,
        inc0: h.orbitParams?.inclination ?? 0.07 * Math.sin(idx * 2.1),
        node0: 0.62 * idx,
        w1: 0.13 + 0.041 * idx,
        w2: 0.071 + 0.059 * idx,
        p1: 1.3 * idx,
        p2: 2.1 * idx,
        amp1: 0.11 + 0.015 * idx,
        amp2: 0.05 + 0.01 * idx,
        wNode: (idx % 2 ? -1 : 1) * (0.02 + 0.006 * (idx % 4)),
        pos: new Float32Array(36 * 3),
        col: new Float32Array(36 * 3),
        baseColor: craftColor,
        v: new THREE.Vector3(),
      };

      o.plane = new THREE.Group();
      systemGroup.add(o.plane);
      const pathPts = Array.from({ length: 181 }, (_, k) => {
        const u = (k / 180) * Math.PI * 2;
        return new THREE.Vector3(a * (Math.cos(u) - e), 0, -b * Math.sin(u));
      });
      o.orbitLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pathPts),
        createLineMaterial(craftColor.getHex(), h.status === 'offline' ? 0.06 : 0.14)
      );
      o.plane.add(o.orbitLine);

      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.BufferAttribute(o.pos, 3));
      tg.setAttribute('color', new THREE.BufferAttribute(o.col, 3));
      o.trail = new THREE.Line(
        tg,
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      o.trail.frustumCulled = false;
      systemGroup.add(o.trail);

      o.craft = new THREE.Group();
      o.modelGroup = buildSpacecraftGeometry(h.spacecraftType, holoFill, h.id === 'opencode' ? ALERT_HEX : ICE_HEX);
      o.craft.add(o.modelGroup);
      o.halo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.92),
        createGlowMaterial(craftColor.getHex(), h.status === 'offline' ? 0.06 : 0.18)
      );
      o.craft.add(o.halo);
      systemGroup.add(o.craft);

      return o;
    });
  } catch (err) {
    console.warn('WebGL 3D Core unavailable:', err);
    if (fallbackEl) fallbackEl.hidden = false;
  }

  /* ----------------------------------------------------------------------
     2. OVERLAY ORBITING CHIPS & LEADER HAIRLINES
     ---------------------------------------------------------------------- */
  if (overlayEl) {
    overlayEl.innerHTML = '';
    leaderSvg = document.createElementNS(SVG_NS, 'svg');
    leaderSvg.setAttribute('class', 'orbit-leader-svg');
    leaderSvg.setAttribute('aria-hidden', 'true');
    overlayEl.appendChild(leaderSvg);

    harnesses.forEach((h) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `orbit-chip status-${h.status}`;
      btn.dataset.orbitHarnessId = h.id;
      btn.setAttribute('aria-label', `${h.name} · ${h.role} (${h.status})`);
      btn.innerHTML = `<span class="orbit-chip-dot" aria-hidden="true"></span><span>${escapeHtml(h.name)}</span>`;
      btn.addEventListener('click', () => onSelectHarness?.(h.id, 'orbit'));
      btn.addEventListener('mouseenter', () => onHoverHarness?.(h.id));
      btn.addEventListener('mouseleave', () => onHoverHarness?.(null));
      overlayEl.appendChild(btn);
      chipButtons.set(h.id, btn);
    });
  }

  /* ----------------------------------------------------------------------
     3. REPO CONSTELLATION SVG + SMOKED-GLASS LABELS + COLLISION HALO
     ---------------------------------------------------------------------- */
  let cachedCornerObstacles = [];
  let cachedConstellationObstacles = [];
  let cachedViewportWidth = 0;
  let cachedViewportHeight = 0;

  function computeCornerObstacles(w, h) {
    if (!viewportEl) {
      return [
        { x: 10, y: 10, w: 232, h: 126 },
        { x: w - 242, y: 10, w: 232, h: 132 },
        { x: 10, y: h - 126, w: 232, h: 116 },
        { x: w - 260, y: h - 134, w: 250, h: 124 },
      ];
    }
    const vpRect = viewportEl.getBoundingClientRect();
    const ids = ['readout-tests', 'readout-diff', 'readout-burn', 'readout-gates'];
    const rects = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rects.push({
          x: r.left - vpRect.left,
          y: r.top - vpRect.top,
          w: r.width,
          h: r.height,
        });
      }
    }
    if (rects.length === 4) return rects;
    return [
      { x: 10, y: 10, w: 232, h: 126 },
      { x: w - 242, y: 10, w: 232, h: 132 },
      { x: 10, y: h - 126, w: 232, h: 116 },
      { x: w - 260, y: h - 134, w: 250, h: 124 },
    ];
  }

  function layoutConstellationPills() {
    if (!constellationEl || !constellation) return;
    const w = constellationEl.clientWidth || viewportEl?.clientWidth || 0;
    const h = constellationEl.clientHeight || viewportEl?.clientHeight || 0;
    if (w < 10 || h < 10) return;

    cachedViewportWidth = w;
    cachedViewportHeight = h;
    cachedCornerObstacles = computeCornerObstacles(w, h);
    const pillBoxes = [];

    constellationEl.querySelectorAll('.constellation-cluster-pill').forEach((pill) => {
      const ax = Number(pill.dataset.anchorX || 0.5);
      const ay = Number(pill.dataset.anchorY || 0.5);
      const dir = pill.dataset.dir || '';
      const estW = Math.max(64, dir.length * 6.8 + 20);
      const estH = 22;

      let px = ax * w;
      // Place infra above ring; upper clusters (checkout, sync) below ring; lower clusters (ui/orbit, docs) above ring
      let py;
      if (ay <= 0.25) {
        py = ay * h - 34;
      } else if (ay < 0.5) {
        py = ay * h + 38;
      } else {
        py = ay * h - 38;
      }

      // Push out of all 4 corner HUD cards with >=14px clearance
      for (const box of cachedCornerObstacles) {
        const left = box.x - estW * 0.5 - 14;
        const right = box.x + box.w + estW * 0.5 + 14;
        const top = box.y - estH * 0.5 - 14;
        const bottom = box.y + box.h + estH * 0.5 + 14;
        if (px > left && px < right && py > top && py < bottom) {
          const dLeft = Math.abs(px - left);
          const dRight = Math.abs(right - px);
          const dTop = Math.abs(py - top);
          const dBot = Math.abs(bottom - py);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dTop) py = top;
          else if (m === dBot) py = bottom;
          else if (m === dRight) px = right;
          else px = left;
        }
      }

      // Safe inner inset box
      px = Math.max(estW * 0.5 + 16, Math.min(w - estW * 0.5 - 16, px));
      py = Math.max(22, Math.min(h - 22, py));

      pill.style.left = `${px.toFixed(1)}px`;
      pill.style.top = `${py.toFixed(1)}px`;
      pillBoxes.push({ x: px - estW * 0.5, y: py - estH * 0.5, w: estW, h: estH });
    });

    cachedConstellationObstacles = pillBoxes;
  }

  function renderConstellation() {
    if (!constellationEl || !constellation) return;
    const tick = ticks[activeTickIndex] || ticks[ticks.length - 1];
    const collisionLive = Boolean(tick?.collisionActive) && !ultronResolvedOverride;

    const clusterMarkup = constellation.clusters
      .map((cluster) => {
        const cx = cluster.anchor.x * 1000;
        const cy = cluster.anchor.y * 600;
        const starsHtml = cluster.stars
          .map((star) => {
            const sx = cx + star.offset.dx * 1000;
            const sy = cy + star.offset.dy * 600;
            const isCollision = star.status === 'collision' && collisionLive;
            const isSelected =
              star.id === highlightedStarId || star.activeHarnesses.includes(selectedId);
            const r = Math.max(4.5, star.size * 0.72);
            const fillColor = isCollision
              ? 'var(--fu-alert)'
              : star.status === 'blocked'
              ? 'var(--fu-hold)'
              : star.status === 'offline'
              ? 'var(--fu-down)'
              : isSelected
              ? 'var(--fu-signal-ice)'
              : 'var(--fu-signal)';
            return `
              <g
                class="constellation-star-btn"
                data-star-id="${escapeHtml(star.id)}"
                data-star-path="${escapeHtml(star.path)}"
                data-star-added="${star.added}"
                data-star-removed="${star.removed}"
                data-star-harnesses="${escapeHtml(star.activeHarnesses.join(', '))}"
                tabindex="0"
                role="button"
                aria-label="${escapeHtml(star.path)} (+${star.added} -${star.removed})"
              >
                ${
                  isCollision
                    ? `<circle class="constellation-collision-halo" cx="${sx}" cy="${sy}" r="${r + 12}" style="transform-origin:${sx}px ${sy}px"/>`
                    : ''
                }
                ${
                  isSelected
                    ? `<circle cx="${sx}" cy="${sy}" r="${r + 5}" fill="none" stroke="var(--fu-signal)" stroke-opacity="0.7" stroke-width="1.2"/>`
                    : ''
                }
                <circle class="constellation-star-dot" cx="${sx}" cy="${sy}" r="${r}" fill="${fillColor}" fill-opacity="0.9"/>
              </g>
            `;
          })
          .join('');

        return `
          <g class="constellation-cluster">
            <circle class="constellation-cluster-ring" cx="${cx}" cy="${cy}" r="38"/>
            ${starsHtml}
          </g>
        `;
      })
      .join('');

    const labelPillsMarkup = constellation.clusters
      .map(
        (cluster) => `
          <div
            class="constellation-cluster-pill"
            data-cluster-id="${escapeHtml(cluster.id)}"
            data-anchor-x="${cluster.anchor.x}"
            data-anchor-y="${cluster.anchor.y}"
            data-dir="${escapeHtml(cluster.dir)}"
          >${escapeHtml(cluster.dir)}</div>
        `
      )
      .join('');

    constellationEl.innerHTML = `
      <svg class="constellation-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
        ${clusterMarkup}
      </svg>
      ${labelPillsMarkup}
      <div id="constellation-tooltip" class="constellation-tooltip" hidden></div>
    `;

    layoutConstellationPills();

    const tooltip = constellationEl.querySelector('#constellation-tooltip');
    constellationEl.querySelectorAll('[data-star-id]').forEach((starNode) => {
      const showTip = (ev) => {
        if (!tooltip) return;
        const rect = constellationEl.getBoundingClientRect();
        const x = (ev.clientX || rect.left + rect.width * 0.5) - rect.left;
        const y = (ev.clientY || rect.top + rect.height * 0.5) - rect.top;
        tooltip.innerHTML = `
          <div><strong>${escapeHtml(starNode.dataset.starPath)}</strong></div>
          <div>+${starNode.dataset.starAdded} −${starNode.dataset.starRemoved} · ${escapeHtml(starNode.dataset.starHarnesses)}</div>
        `;
        tooltip.style.left = `${Math.min(rect.width - 210, Math.max(12, x + 12))}px`;
        tooltip.style.top = `${Math.max(12, y - 38)}px`;
        tooltip.hidden = false;
      };
      const hideTip = () => {
        if (tooltip) tooltip.hidden = true;
      };
      starNode.addEventListener('mouseenter', showTip);
      starNode.addEventListener('mouseleave', hideTip);
      starNode.addEventListener('focus', showTip);
      starNode.addEventListener('blur', hideTip);
      starNode.addEventListener('click', () => {
        highlightedStarId = starNode.dataset.starId;
        renderConstellation();
        onSelectStar?.(starNode.dataset.starId);
      });
      starNode.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          highlightedStarId = starNode.dataset.starId;
          renderConstellation();
          onSelectStar?.(starNode.dataset.starId);
        }
      });
    });

    constellationEl.querySelector('[data-action="focus-collision"]')?.addEventListener('click', () => {
      onSelectHarness?.('codex', 'collision');
    });
  }

  /* ----------------------------------------------------------------------
     4. 4 DATA-SCIENTIST CORNER READOUTS & 90-TICK FLIGHT RECORDER
     ---------------------------------------------------------------------- */
  function renderReadouts() {
    const tick = ticks[activeTickIndex] || ticks[ticks.length - 1];
    const resolved = ultronResolvedOverride;

    const testsVal = document.getElementById('readout-tests-val');
    const testsMeta = document.getElementById('readout-tests-meta');
    const testsPill = document.getElementById('readout-tests-pill');
    const testsBars = document.getElementById('readout-tests-bars');

    const passed = resolved ? tick.testsTotal : tick.testsPassed;
    const failing = resolved ? 0 : tick.testsFailing;
    const pct = ((passed / tick.testsTotal) * 100).toFixed(1);

    if (testsVal) testsVal.textContent = `${passed} / ${tick.testsTotal}`;
    if (testsMeta) testsMeta.textContent = resolved ? 'All suites passing (simulated)' : tick.testsDelta;
    if (testsPill) {
      testsPill.textContent = `${pct}%`;
      testsPill.className = `readout-pill ${failing > 0 ? 'is-warn' : 'is-ok'}`;
    }
    if (testsBars) {
      const heights = [10, 12, 11, 14, failing > 0 ? 16 : 14, 15, 18];
      testsBars.innerHTML = heights
        .map((h, i) => `<span class="mini-bar ${failing > 0 && i === 4 ? 'is-warn' : ''}" style="height:${h}px"></span>`)
        .join('');
    }

    const diffVal = document.getElementById('readout-diff-val');
    const diffPill = document.getElementById('readout-diff-pill');
    const diffBars = document.getElementById('readout-diff-bars');
    if (diffVal) diffVal.textContent = `+${tick.diffAdded.toLocaleString()} −${tick.diffRemoved}`;
    if (diffPill) diffPill.textContent = `${tick.diffFiles} files`;
    if (diffBars) {
      const maxDir = Math.max(1, ...tick.dirDiffs.map((d) => d.added + d.removed));
      diffBars.innerHTML = tick.dirDiffs
        .slice(0, 4)
        .map((d) => {
          const total = Math.max(1, d.added + d.removed);
          const totalW = Math.max(18, Math.round((total / maxDir) * 100));
          const addPct = Math.round((d.added / total) * totalW);
          const remPct = Math.max(4, totalW - addPct);
          return `
            <div class="dir-bar-row" title="${escapeHtml(d.dir)}: +${d.added} −${d.removed}">
              <span class="dir-bar-name">${escapeHtml(d.dir)}</span>
              <span class="dir-bar-track">
                <span class="dir-bar-fill is-add" style="width:${addPct}%"></span>
                <span class="dir-bar-fill is-del" style="width:${remPct}%"></span>
              </span>
              <span class="dir-bar-nums">+${d.added}/−${d.removed}</span>
            </div>
          `;
        })
        .join('');
    }

    const burnVal = document.getElementById('readout-burn-val');
    const burnMeta = document.getElementById('readout-burn-meta');
    const burnPill = document.getElementById('readout-burn-pill');
    const burnSpark = document.getElementById('readout-burn-spark');
    if (burnVal) burnVal.textContent = tick.burnRate;
    if (burnMeta) burnMeta.textContent = `${tick.budgetSpent} / $12 cap`;
    if (burnPill) burnPill.textContent = `${Math.round((tick.tokenBurnCost / 12) * 100)}% cap`;
    if (burnSpark) {
      const sampleCount = 24;
      const pts = Array.from({ length: sampleCount }, (_, idx) => {
        const tIdx = Math.round((idx / (sampleCount - 1)) * Math.max(1, activeTickIndex));
        const val = ticks[tIdx]?.burnRateK ?? 1.2;
        const x = (idx / (sampleCount - 1)) * 120;
        const y = 20 - Math.min(18, Math.max(2, (val / 2.2) * 16));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const area = `0,22 ${pts.join(' ')} 120,22`;
      burnSpark.innerHTML = `
        <polygon class="burn-spark-area" points="${area}"/>
        <polyline class="burn-spark-line" points="${pts.join(' ')}"/>
      `;
    }

    const gatesVal = document.getElementById('readout-gates-val');
    const gatesMeta = document.getElementById('readout-gates-meta');
    const gatesPill = document.getElementById('readout-gates-pill');
    const gateTrack = document.getElementById('readout-gate-track');

    const effectiveGates = tick.gateStates.map((g) => {
      if (resolved && g.id === 'V-3') return { ...g, status: 'passed' };
      return g;
    });
    const passedCount = effectiveGates.filter((g) => g.status === 'passed').length;
    const isBlocked = effectiveGates.some((g) => g.status === 'blocked');

    if (gatesVal) gatesVal.textContent = resolved ? 'V-3 cleared' : tick.nextGate;
    if (gatesMeta) gatesMeta.textContent = `${passedCount} / 6 passed`;
    if (gatesPill) {
      gatesPill.textContent = resolved ? 'Gate clear' : isBlocked ? 'V-3 blocked' : 'Evaluating';
      gatesPill.className = `readout-pill ${resolved ? 'is-ok' : isBlocked ? 'is-alert' : 'is-warn'}`;
    }
    if (gateTrack) {
      gateTrack.innerHTML = effectiveGates
        .map(
          (g) => `
          <button
            type="button"
            class="gate-pip is-${escapeHtml(g.status)}"
            data-gate-id="${escapeHtml(g.id)}"
            title="${escapeHtml(g.id)}: ${escapeHtml(g.label)} (${escapeHtml(g.status)})"
          >${escapeHtml(g.id)}</button>
        `
        )
        .join('');
      gateTrack.querySelectorAll('[data-gate-id]').forEach((btn) => {
        btn.addEventListener('click', () => onSelectGate?.(btn.dataset.gateId));
      });
    }
  }

  function renderFlightRecorder() {
    const el = document.getElementById('flight-recorder');
    if (!el) return;
    const current = ticks[activeTickIndex] || ticks[ticks.length - 1];
    let nearestMilestone = ticks[0]?.eventMarker?.label || 'Timeline ready';
    for (let i = activeTickIndex; i >= 0; i -= 1) {
      if (ticks[i].eventMarker) {
        nearestMilestone = ticks[i].eventMarker.label;
        break;
      }
    }
    const ultronDisplay = ultronResolvedOverride ? 0.0 : current.ultronAlert;
    const cleanMilestone =
      current.offsetLabel === 'Now' ? nearestMilestone.replace(/^Now\s*·\s*/i, '') : nearestMilestone;

    el.innerHTML = `
      <div class="recorder-header">
        <div class="recorder-title-block">
          <span class="readout-kicker">FLIGHT RECORDER · 90 TICKS · 60 MIN</span>
          <div class="recorder-event-line"><strong>${escapeHtml(current.clock)} (${escapeHtml(current.offsetLabel)})</strong> · ${escapeHtml(cleanMilestone)}</div>
        </div>
        <div class="recorder-controls">
          <span class="readout-pill ${ultronDisplay > 0.25 ? 'is-alert' : 'is-ok'}">
            Ultron ${ultronDisplay.toFixed(2)}
          </span>
          <button type="button" class="hud-btn hud-btn-xs ${isPlaying ? 'is-active' : ''}" data-action="toggle-flight-play" aria-pressed="${isPlaying}">
            ${isPlaying ? 'Pause' : 'Play 90t'}
          </button>
        </div>
      </div>
      <div class="recorder-waveform" role="group" aria-label="90-tick activity timeline">
        ${ticks
          .map((t, idx) => {
            const kind = t.eventMarker?.kind || (t.collisionActive ? 'collision' : 'read');
            const heightPct = Math.round(28 + (t.burnRateK / 2.1) * 68);
            const hasMilestone = Boolean(t.eventMarker);
            const classes = [
              'wave-tick',
              `kind-${kind}`,
              hasMilestone ? 'has-milestone' : '',
              idx <= activeTickIndex ? 'is-past' : '',
              idx === activeTickIndex ? 'is-current' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `<button type="button" class="${classes}" style="--tick-h:${heightPct}%" data-tick-idx="${idx}" title="${escapeHtml(t.clock)} · ${escapeHtml(t.eventMarker?.label || t.budgetSpent)}" aria-label="Tick ${idx + 1}: ${escapeHtml(t.clock)}"></button>`;
          })
          .join('')}
      </div>
      <div class="recorder-scrubber-row">
        <input
          id="flight-range"
          class="recorder-scrubber"
          type="range"
          min="0"
          max="${ticks.length - 1}"
          step="1"
          value="${activeTickIndex}"
          aria-label="Scrub 90-tick flight recorder timeline"
        >
        <span class="recorder-clock-chip">${escapeHtml(current.clock)} · ${escapeHtml(current.offsetLabel)}</span>
      </div>
    `;

    el.querySelector('[data-action="toggle-flight-play"]')?.addEventListener('click', () => {
      onTogglePlay?.();
    });
    el.querySelector('#flight-range')?.addEventListener('input', (e) => {
      onScrubTick?.(Number(e.target.value));
    });
    el.querySelectorAll('[data-tick-idx]').forEach((btn) => {
      btn.addEventListener('click', () => onScrubTick?.(Number(btn.dataset.tickIdx)));
    });
  }

  /* ----------------------------------------------------------------------
     5. SHARED REQUESTANIMATIONFRAME LOOP & PROJECTION
     ---------------------------------------------------------------------- */
  const tempEuler = new THREE.Euler();
  const tempVec = new THREE.Vector3();

  function setPlaneEuler(o, t) {
    return tempEuler.set(
      o.inc0 + o.amp1 * Math.sin(o.w1 * t + o.p1) + o.amp2 * Math.sin(o.w2 * t + o.p2),
      o.node0 + o.wNode * t,
      0,
      'YXZ'
    );
  }

  function setOrbitPoint(o, t, out) {
    const E = solveKepler(o.M0 + o.n * t, o.e);
    return out.set(o.a * (Math.cos(E) - o.e), 0, -o.b * Math.sin(E));
  }

  function updateOrbitsAndOverlay(simTime) {
    if (!orbits.length || !camera || !canvas3d) return;
    const rect = canvas3d.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    const placedChips = [];

    orbits.forEach((o) => {
      o.plane.rotation.copy(setPlaneEuler(o, simTime));
      for (let k = 0; k < 36; k += 1) {
        const tt = simTime - k * 0.2 * (o.a / 1.9);
        setOrbitPoint(o, tt, o.v).applyEuler(setPlaneEuler(o, tt));
        o.pos.set([o.v.x, o.v.y, o.v.z], k * 3);
        const depthScale = o.v.z < 0 ? 0.42 : 1.0;
        const fade = Math.pow(1 - k / 35, 1.7) * (o.id === selectedId ? 1.0 : 0.65) * depthScale;
        o.col.set([o.baseColor.r * fade, o.baseColor.g * fade, o.baseColor.b * fade], k * 3);
        if (k === 0) o.craft.position.copy(o.v);
      }
      o.trail.geometry.attributes.position.needsUpdate = true;
      o.trail.geometry.attributes.color.needsUpdate = true;
      o.craft.lookAt(0, 0, 0);
      o.halo.quaternion.copy(o.craft.quaternion).invert().multiply(camera.quaternion);

      const isBehind = o.craft.position.z < -0.35;
      const depthAlpha = isBehind ? 0.48 : 1.0;
      o.halo.material.uniforms.gain.value = (o.id === selectedId || o.id === hoveredId ? 0.34 : 0.14) * depthAlpha;

      if (o.modelGroup) {
        o.modelGroup.traverse((child) => {
          if (child.isMesh && child.material) {
            const baseOp = child.userData.baseOpacity ?? child.material.opacity ?? 1;
            const baseEm = child.userData.baseEmissiveIntensity ?? 1;
            if (isBehind && child.material.transparent) {
              child.material.opacity = baseOp * 0.52;
            } else if (child.material.transparent) {
              child.material.opacity = baseOp;
            }
            if (child.material.emissiveIntensity !== undefined) {
              const focusBoost = o.id === selectedId || o.id === hoveredId ? 1.35 : 1.0;
              child.material.emissiveIntensity = baseEm * depthAlpha * focusBoost;
            }
          }
        });
      }

      tempVec.copy(o.craft.position).project(camera);
      const sx = (tempVec.x * 0.5 + 0.5) * w;
      const sy = (-tempVec.y * 0.5 + 0.5) * h;
      const anchorX = Math.max(48, Math.min(w - 48, sx));
      const anchorY = Math.max(36, Math.min(h - 36, sy));

      placedChips.push({
        id: o.id,
        o,
        anchorX,
        anchorY,
        x: anchorX,
        y: anchorY - 24,
        w: Math.max(80, o.harness.name.length * 7.4 + 32),
        h: 24,
        visible: tempVec.z < 1,
        depth: tempVec.z,
        behind: tempVec.z > 0.45 || isBehind,
      });
    });

    if (Math.abs(w - cachedViewportWidth) > 2 || Math.abs(h - cachedViewportHeight) > 2 || !cachedConstellationObstacles.length) {
      layoutConstellationPills();
    }

    // Screen-space label repulsion + corner HUD & constellation avoidance so labels never collide
    const cornerObstacles = cachedCornerObstacles.length ? cachedCornerObstacles : computeCornerObstacles(w, h);
    const allObstacles = [
      ...cornerObstacles.map((box) => ({ ...box, pad: 10 })),
      ...cachedConstellationObstacles.map((box) => ({ ...box, pad: 10 })),
    ];

    for (let iter = 0; iter < 8; iter += 1) {
      for (let i = 0; i < placedChips.length; i += 1) {
        const a = placedChips[i];
        // Repel from other chips
        for (let j = i + 1; j < placedChips.length; j += 1) {
          const b = placedChips[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const minDx = (a.w + b.w) * 0.5 + 14;
          const minDy = a.h + 10;
          if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
            const pushY = (dy >= 0 ? 1 : -1) * (minDy - Math.abs(dy)) * 0.58;
            const pushX = (dx >= 0 ? 1 : -1) * (minDx - Math.abs(dx)) * 0.34;
            a.y += pushY;
            b.y -= pushY;
            a.x += pushX;
            b.x -= pushX;
          }
        }
        // Push out of 4 corner HUD cards + Repo Constellation pills
        for (const box of allObstacles) {
          const pad = box.pad ?? 10;
          const left = box.x - a.w * 0.5 - pad;
          const right = box.x + box.w + a.w * 0.5 + pad;
          const top = box.y - a.h * 0.5 - pad;
          const bottom = box.y + box.h + a.h * 0.5 + pad;
          if (a.x > left && a.x < right && a.y > top && a.y < bottom) {
            const dLeft = Math.abs(a.x - left);
            const dRight = Math.abs(right - a.x);
            const dTop = Math.abs(a.y - top);
            const dBot = Math.abs(bottom - a.y);
            const m = Math.min(dLeft, dRight, dTop, dBot);
            if (m === dLeft) a.x = left;
            else if (m === dRight) a.x = right;
            else if (m === dTop) a.y = top;
            else a.y = bottom;
          }
        }
        // Clamp to safe inner inset box
        a.x = Math.max(a.w * 0.5 + 14, Math.min(w - a.w * 0.5 - 14, a.x));
        a.y = Math.max(22, Math.min(h - 22, a.y));
      }
    }

    let leaderMarkup = '';
    placedChips.forEach((item) => {
      projectedNodes.set(item.id, {
        id: item.id,
        clientX: rect.left + item.anchorX,
        clientY: rect.top + item.anchorY,
        localX: item.anchorX,
        localY: item.anchorY,
        visible: item.visible,
        depth: item.depth,
      });

      const chip = chipButtons.get(item.id);
      if (chip) {
        chip.style.left = `${item.x.toFixed(1)}px`;
        chip.style.top = `${item.y.toFixed(1)}px`;
        chip.classList.toggle('is-selected', item.id === selectedId);
        chip.classList.toggle(
          'is-collision',
          !ultronResolvedOverride &&
            ticks[activeTickIndex]?.collisionActive &&
            (item.id === 'codex' || item.id === 'opencode')
        );
        chip.classList.toggle('is-behind', item.behind);
      }

      const dist = Math.hypot(item.x - item.anchorX, item.y - item.anchorY);
      if (dist > 14 && item.visible) {
        const isSel = item.id === selectedId || item.id === hoveredId;
        leaderMarkup += `<line class="orbit-leader-line ${isSel ? 'is-selected' : ''}" x1="${item.anchorX.toFixed(1)}" y1="${item.anchorY.toFixed(1)}" x2="${item.x.toFixed(1)}" y2="${item.y.toFixed(1)}"/>`;
      }
    });

    if (leaderSvg) {
      leaderSvg.setAttribute('viewBox', `0 0 ${Math.max(1, w)} ${Math.max(1, h)}`);
      leaderSvg.innerHTML = leaderMarkup;
    }
  }

  let simClock = 0;
  let lastTs = 0;
  let rafId = 0;

  function resize() {
    if (!viewportEl) return;
    const width = viewportEl.clientWidth;
    const height = viewportEl.clientHeight;
    if (width < 4 || height < 4) return;
    if (renderer && camera) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
  }

  function renderSingleFrame(dt = 0) {
    const tick = ticks[activeTickIndex] || ticks[ticks.length - 1];
    const targetProgress = tick.coreProgress;
    const targetTests = ultronResolvedOverride ? 1.0 : tick.testsPassed / tick.testsTotal;
    const targetBudget = tick.tokenBurnCost / 12;
    const targetUltron = ultronResolvedOverride ? 0.0 : tick.ultronAlert;

    const lerpAmt = reducedMotion ? 1.0 : Math.min(1, dt * 4.5 + 0.06);
    smoothState.progress += (targetProgress - smoothState.progress) * lerpAmt;
    smoothState.tests += (targetTests - smoothState.tests) * lerpAmt;
    smoothState.budget += (targetBudget - smoothState.budget) * lerpAmt;
    smoothState.ultron += (targetUltron - smoothState.ultron) * lerpAmt;

    const coreSection = document.getElementById('mission-core');
    coreSection?.classList.toggle('is-ultron-alert', smoothState.ultron > 0.25);

    if (coreGroup && !reducedMotion) {
      coreGroup.rotation.y = simClock * 0.08;
      filamentsGroup.rotation.y = -simClock * 0.12;
      particles.rotation.y = -simClock * 0.03;
      innerCage.rotation.z = simClock * 0.08;
      nucleus.rotation.y = simClock * 0.24;
    }

    if (shellLines && coreGlow) {
      const alertColor = new THREE.Color(ALERT_HEX);
      const calmColor = new THREE.Color(CYAN_HEX);
      const mixed = calmColor.clone().lerp(alertColor, smoothState.ultron * 0.72);
      shellLines.material.color.copy(mixed);
      coreGlow.material.uniforms.color.value.copy(mixed);
      coreGlow.quaternion.copy(camera.quaternion);
      if (corePointLight) {
        corePointLight.color.copy(mixed);
        corePointLight.intensity = 1.6 + smoothState.ultron * 0.65;
      }
    }

    const orbitTime = simClock + activeTickIndex * 0.35;
    updateOrbitsAndOverlay(orbitTime);

    if (renderer && scene && camera) {
      controls?.update();
      renderer.render(scene, camera);
    }

    if (shaderRunner && viewportEl) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      shaderRunner.render({
        width: Math.round(viewportEl.clientWidth * dpr),
        height: Math.round(viewportEl.clientHeight * dpr),
        time: reducedMotion ? 1.8 : simClock,
        progress: smoothState.progress,
        tests: smoothState.tests,
        budget: smoothState.budget,
        ultron: smoothState.ultron,
      });
    }

    onFrame?.();
  }

  function frameLoop(ts) {
    rafId = 0;
    if (document.hidden) return;
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0.016;
    lastTs = ts;

    if (!reducedMotion) {
      simClock += dt;
    }
    renderSingleFrame(dt);

    if (!reducedMotion) {
      rafId = requestAnimationFrame(frameLoop);
    }
  }

  function ensureLoop() {
    if (reducedMotion) {
      renderSingleFrame(0);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTs = 0;
      rafId = requestAnimationFrame(frameLoop);
    }
  }

  canvas3d?.addEventListener('keydown', (e) => {
    if (!camera || !controls) return;
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    if (e.key === 'ArrowLeft') s.theta -= 0.12;
    else if (e.key === 'ArrowRight') s.theta += 0.12;
    else if (e.key === 'ArrowUp') s.phi = Math.max(0.15, s.phi - 0.12);
    else if (e.key === 'ArrowDown') s.phi = Math.min(Math.PI - 0.15, s.phi + 0.12);
    else return;
    e.preventDefault();
    camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(controls.target));
    controls.update();
    if (reducedMotion) renderSingleFrame(0);
  });

  controls?.addEventListener('change', () => {
    if (reducedMotion) renderSingleFrame(0);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureLoop();
  });

  if (viewportEl && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      resize();
      layoutConstellationPills();
      renderSingleFrame(0);
    }).observe(viewportEl);
  }

  async function loadBlenderModels(urlMap = DEFAULT_BLENDER_URLS) {
    if (!scene || !coreGroup) return { loaded: 0, hookReady: true };
    let loaded = 0;

    if (urlMap.core) {
      try {
        const coreModel = await loadGLB(urlMap.core);
        coreModel.scale.setScalar(0.98);
        if (coreBlenderGroup) coreGroup.remove(coreBlenderGroup);
        coreBlenderGroup = coreModel;
        coreGroup.add(coreBlenderGroup);
        proceduralCoreShells.forEach((m) => {
          m.visible = false;
        });
        if (innerCage) innerCage.visible = false;
        loaded += 1;
      } catch (err) {
        console.warn('Fallback to procedural core (GLB load error):', err);
      }
    }

    await Promise.all(
      orbits.map(async (o) => {
        const url = urlMap[o.id];
        if (!url) return;
        try {
          const craftModel = await loadGLB(url);
          craftModel.scale.setScalar(1.08);
          if (o.modelGroup) o.craft.remove(o.modelGroup);
          o.modelGroup = craftModel;
          o.craft.add(o.modelGroup);
          loaded += 1;
        } catch (err) {
          console.warn(`Fallback to procedural spacecraft for ${o.id}:`, err);
        }
      })
    );

    if (reducedMotion) renderSingleFrame(0);
    return { loaded, hookReady: true };
  }

  initJarvisShaderCanvas(canvasShader).then((runner) => {
    shaderRunner = runner;
    renderSingleFrame(0);
  });

  loadBlenderModels(DEFAULT_BLENDER_URLS).catch((err) => {
    console.warn('Blender GLB model loading error:', err);
  });

  resize();
  renderConstellation();
  renderReadouts();
  renderFlightRecorder();
  ensureLoop();

  return {
    setSelectedHarness(id) {
      selectedId = id;
      renderConstellation();
      if (reducedMotion) renderSingleFrame(0);
    },
    setHoveredHarness(id) {
      hoveredId = id;
      if (reducedMotion) renderSingleFrame(0);
    },
    setTickIndex(idx, { playing = isPlaying } = {}) {
      activeTickIndex = Math.max(0, Math.min(ticks.length - 1, idx));
      isPlaying = playing;
      renderConstellation();
      renderReadouts();
      renderFlightRecorder();
      if (reducedMotion) renderSingleFrame(0);
    },
    setPlaying(playing) {
      isPlaying = Boolean(playing);
      renderFlightRecorder();
    },
    setUltronResolved(resolved) {
      ultronResolvedOverride = Boolean(resolved);
      renderConstellation();
      renderReadouts();
      renderFlightRecorder();
      if (reducedMotion) renderSingleFrame(0);
    },
    setReducedMotion(flag) {
      reducedMotion = Boolean(flag);
      if (reducedMotion && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ensureLoop();
    },
    getProjectedNodes() {
      return projectedNodes;
    },
    loadBlenderModels,
  };
}
