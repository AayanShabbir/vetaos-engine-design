import type { PlanetSpec, OverviewPlanetStyle } from './solarConfig';

export interface ShaderMaterialLike {
  uniforms: Record<string, { value: unknown }>;
  opacity?: number;
  dispose(): void;
}

export interface ShaderThreeLike {
  ShaderMaterial: new (opts: {
    uniforms: Record<string, { value: unknown }>;
    vertexShader: string;
    fragmentShader: string;
    transparent?: boolean;
    depthWrite?: boolean;
    depthTest?: boolean;
    blending?: unknown;
    side?: unknown;
  }) => ShaderMaterialLike;
  Vector3: new (x?: number, y?: number, z?: number) => { x: number; y: number; z: number };
  DoubleSide: unknown;
  BackSide?: unknown;
  AdditiveBlending: unknown;
  NormalBlending?: unknown;
}

const GLSL_SIMPLEX_3D = /* glsl */ `
vec4 permute4(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute4(permute4(permute4(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm3(vec3 p) {
  float f = 0.0;
  f += 0.5000 * snoise(p); p *= 2.03;
  f += 0.2500 * snoise(p); p *= 2.01;
  f += 0.1250 * snoise(p);
  return f;
}
`;

export function createHeroSunMaterial(three: ShaderThreeLike, sunTex: unknown): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uSunMap: { value: sunTex },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vObjDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vUv = uv;
        vObjDir = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSunMap;
      uniform float uTime;

      varying vec2 vUv;
      varying vec3 vObjDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      ${GLSL_SIMPLEX_3D}

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);

        float t = uTime * 0.20;
        // Bulk convection: a slow domain warp drags the whole surface, so motion reads as flow, not shimmer.
        float bulk = snoise(vObjDir * 3.4 + vec3(0.0, t * 0.55, t * 0.32));
        vec3 flow = vObjDir + bulk * 0.06;
        float warp = snoise(flow * 7.5 + vec3(t, -t * 0.65, t * 0.45));
        vec2 uvWarped = vUv + vec2(warp * 0.006, -warp * 0.005);
        vec3 tex = texture2D(uSunMap, uvWarped).rgb;

        float luma = dot(tex, vec3(0.2126, 0.7152, 0.0722));
        // Larger cells over two octaves: stylized convection instead of photographic grain.
        float g1 = snoise(flow * 26.0 + vec3(0.0, t * 1.1, -t * 0.7));
        float g2 = snoise(flow * 58.0 - vec3(t * 0.8, 0.0, t * 1.3));
        float g3 = snoise(flow * 120.0 + vec3(t * 1.4, -t * 0.9, 0.0));
        float fineCell = 0.46 * g1 + 0.34 * g2 + 0.20 * g3;
        float granule = 0.45 + 0.95 * smoothstep(-0.16, 0.34, fineCell);

        // Dark sunspot umbrae/pores & bright magnetic faculae
        float sunspot = smoothstep(0.08, 0.30, luma);
        float facula = smoothstep(0.46, 0.88, luma + fineCell * 0.12);

        // True 5800K white-gold core -> Eddington limb darkening -> solar gold -> crimson chromospheric rim
        float mu = max(ndotv, 0.015);
        float eddington = 0.14 + 0.86 * pow(mu, 0.88);
        vec3 coreTint = vec3(1.0, 0.98, 0.91);
        vec3 goldTint = vec3(1.0, 0.72, 0.30);
        vec3 limbTint = vec3(0.85, 0.24, 0.05);
        vec3 thermalRamp = mix(limbTint, mix(goldTint, coreTint, smoothstep(0.36, 0.92, mu)), smoothstep(0.04, 0.62, mu));

        vec3 baseTex = pow(max(tex, vec3(0.001)), vec3(0.75));
        vec3 surface = baseTex * (0.65 + 0.85 * sunspot) * granule * eddington * thermalRamp * 2.15;
        surface *= 0.90 + 0.18 * bulk;
        surface += coreTint * facula * pow(mu, 2.2) * 0.75;

        // Chromospheric rim with travelling licks, so the limb is never a static ring.
        float rim = pow(1.0 - ndotv, 5.5);
        float lick = 0.5 + 0.5 * sin(atan(vObjDir.y, vObjDir.x + 1e-5) * 3.0 + uTime * 1.25);
        surface += vec3(0.95, 0.30, 0.05) * rim * (0.72 + 0.60 * lick);

        // Smooth filmic shoulder preserving granulation & true warm-gold spectrum (zero olive/green clamp)
        surface = surface / (vec3(1.0) + surface * 0.14);

        gl_FragColor = vec4(surface, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createSunCoronaMaterial(three: ShaderThreeLike, noiseTex: unknown = null): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uNoiseMap: { value: noiseTex },
      uHasNoiseMap: { value: noiseTex ? 1.0 : 0.0 },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: three.BackSide ?? three.DoubleSide,
    blending: three.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vObjDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vObjDir = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform sampler2D uNoiseMap;
      uniform float uHasNoiseMap;

      varying vec3 vObjDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        float camDist = length(cameraPosition);
        float nearHide = smoothstep(5.8, 8.4, camDist);
        if (nearHide < 0.005 || uIntensity <= 0.001) discard;

        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        // BackSide sphere: ndotv ~ 0.80 at solar limb for 1.68R shell, 0.0 at outer edge
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        // Smooth physical radial decay so outer boundary vanishes completely into black space
        float outerFade = smoothstep(0.03, 0.52, ndotv);
        float radialDecay = exp(-4.8 * (1.0 - ndotv)) * outerFade;
        if (radialDecay < 0.002) discard;

        float t = uTime * 0.035;
        vec3 radialDir = normalize(vObjDir - V * dot(vObjDir, V) + vec3(1e-5));
        float theta = atan(radialDir.y, radialDir.x + radialDir.z * 0.35) / 6.2831853 + 0.5;
        float streamer = 0.84;
        if (uHasNoiseMap > 0.5) {
          float n1 = texture2D(uNoiseMap, vec2(theta * 2.5 + t * 0.08, 0.35 + radialDir.z * 0.16)).r;
          float n2 = texture2D(uNoiseMap, vec2(theta * 5.5 - t * 0.11, 0.72 - radialDir.y * 0.16)).r;
          streamer = 0.72 + 0.36 * n1 + 0.20 * n2;
        }
        float eqBias = 0.82 + 0.28 * (1.0 - abs(vObjDir.y));

        float glow = radialDecay * streamer * eqBias * uIntensity * nearHide * 1.65;
        if (glow < 0.003) discard;
        vec3 col = mix(vec3(0.92, 0.30, 0.05), vec3(1.0, 0.82, 0.42), smoothstep(0.24, 0.80, ndotv));
        gl_FragColor = vec4(col * glow, glow);
        #include <colorspace_fragment>
      }
    `,
  });
}

export interface HeroPlanetShaderOpts {
  spec: PlanetSpec;
  overviewStyle: OverviewPlanetStyle;
  map: unknown;
  normalMap: unknown;
  nightMap: unknown;
  specularMap: unknown;
  cloudsMap: unknown;
  ringMap: unknown;
  sunDir: { x: number; y: number; z: number };
}

export function createHeroPlanetMaterial(
  three: ShaderThreeLike,
  opts: HeroPlanetShaderOpts,
): ShaderMaterialLike {
  const { spec, overviewStyle } = opts;
  const isEarth = spec.id === 'earth';
  const isMars = spec.id === 'mars';
  const isMercury = spec.id === 'mercury';
  const isJupiter = spec.id === 'jupiter';
  const isSaturn = spec.id === 'saturn';
  const isIceGiant = spec.id === 'uranus' || spec.id === 'neptune';

  return new three.ShaderMaterial({
    uniforms: {
      uMap: { value: opts.map },
      uNormalMap: { value: opts.normalMap },
      uNightMap: { value: opts.nightMap },
      uSpecularMap: { value: opts.specularMap },
      uCloudsMap: { value: opts.cloudsMap },
      uRingMap: { value: opts.ringMap },
      uHasNormal: { value: opts.normalMap ? 1.0 : 0.0 },
      uHasNight: { value: opts.nightMap ? 1.0 : 0.0 },
      uHasSpecular: { value: opts.specularMap ? 1.0 : 0.0 },
      uHasCloudShadow: { value: isEarth && opts.cloudsMap ? 1.0 : 0.0 },
      uCloudUvOffset: { value: 0.0 },
      uIsMercury: { value: isMercury ? 1.0 : 0.0 },
      uIsMars: { value: isMars ? 1.0 : 0.0 },
      uIsJupiter: { value: isJupiter ? 1.0 : 0.0 },
      uIsSaturn: { value: isSaturn ? 1.0 : 0.0 },
      uIsIceGiant: { value: isIceGiant ? 1.0 : 0.0 },
      uSunDir: { value: opts.sunDir },
      uTime: { value: 0 },
      uOverviewMix: { value: 0 },
      uRimColor: {
        value: new three.Vector3(
          overviewStyle.rimColor[0],
          overviewStyle.rimColor[1],
          overviewStyle.rimColor[2],
        ),
      },
      uRimStrength: { value: overviewStyle.rimStrength },
      uAlbedoBoost: { value: overviewStyle.albedoBoost },
      uNightLift: { value: overviewStyle.nightLift },
      uPlanetCenter: { value: new three.Vector3(0, 0, 0) },
      uRingNormal: { value: new three.Vector3(0, 1, 0) },
      uRingInner: { value: spec.radius * 1.32 },
      uRingOuter: { value: spec.radius * 2.35 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocalNormal;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vUv = uv;
        vLocalNormal = normalize(normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uNormalMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uSpecularMap;
      uniform sampler2D uCloudsMap;
      uniform sampler2D uRingMap;

      uniform float uHasNormal;
      uniform float uHasNight;
      uniform float uHasSpecular;
      uniform float uHasCloudShadow;
      uniform float uCloudUvOffset;
      uniform float uIsMercury;
      uniform float uIsMars;
      uniform float uIsJupiter;
      uniform float uIsSaturn;
      uniform float uIsIceGiant;

      uniform vec3 uSunDir;
      uniform float uTime;
      uniform float uOverviewMix;
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform float uAlbedoBoost;
      uniform float uNightLift;

      uniform vec3 uPlanetCenter;
      uniform vec3 uRingNormal;
      uniform float uRingInner;
      uniform float uRingOuter;

      varying vec2 vUv;
      varying vec3 vLocalNormal;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      // Derivative-based tangent-space frame (no precomputed tangents required)
      vec3 perturbNormal(vec3 N, vec3 pos, vec2 uv, vec3 mapN) {
        vec3 dp1 = dFdx(pos);
        vec3 dp2 = dFdy(pos);
        vec2 duv1 = dFdx(uv);
        vec2 duv2 = dFdy(uv);
        vec3 dp2perp = cross(dp2, N);
        vec3 dp1perp = cross(N, dp1);
        vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
        vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
        float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-8);
        mat3 tbn = mat3(T * invmax, B * invmax, N);
        return normalize(tbn * mapN);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        // Sun sits at world origin; fallback to shared uSunDir if near origin
        vec3 toSun = -vWorldPosition;
        vec3 L = length(toSun) > 0.001 ? normalize(toSun) : normalize(uSunDir);

        vec3 pN = N;
        if (uHasNormal > 0.5) {
          vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
          float normalAmp = uIsMercury > 0.5 ? 1.35 : (uIsMars > 0.5 ? 3.20 : 0.72);
          mapN.xy *= normalAmp;
          pN = perturbNormal(N, vWorldPosition, vUv, mapN);
        }

        // Subtle zonal shimmer on Jupiter & procedural band detail on Uranus/Neptune
        vec2 sampleUv = vUv;
        if (uIsJupiter > 0.5) {
          sampleUv.x += sin(vUv.y * 48.0 + uTime * 0.12) * 0.0010;
        }
        vec3 albedo = texture2D(uMap, sampleUv).rgb;
        if (uIsJupiter > 0.5) {
          // Natural NASA Juno-grade cream/ochre/rust/slate belt-zone contrast without neon clipping
          float jupLuma = dot(albedo, vec3(0.299, 0.587, 0.114));
          albedo = mix(vec3(jupLuma), albedo, 1.28);
          float grs = smoothstep(0.08, 0.24, albedo.r - 0.5 * (albedo.g + albedo.b));
          albedo = mix(albedo, albedo * vec3(1.22, 0.96, 0.84), grs * 0.75);
          float shear = sin(vUv.y * 92.0 + sampleUv.x * 18.0) * 0.025;
          albedo *= (1.0 + shear);
          albedo = pow(max(albedo, vec3(0.001)), vec3(0.95));
        }
        if (uIsSaturn > 0.5) {
          // Warm buttercream / golden-ochre / pale-taupe zonal bands + smooth polar hood blend (no pinch)
          float satLuma = dot(albedo, vec3(0.299, 0.587, 0.114));
          vec3 cleanBands = mix(vec3(satLuma), albedo, 1.16) * vec3(1.06, 1.01, 0.92);
          float absLat = abs(vLocalNormal.y);
          float polarBlend = smoothstep(0.84, 0.96, absLat);
          float hexAngle = atan(vLocalNormal.z, vLocalNormal.x);
          float hexMod = 0.94 + 0.06 * cos(hexAngle * 6.0);
          vec3 polarHood = vec3(0.48, 0.44, 0.38) * hexMod;
          albedo = mix(cleanBands, polarHood, polarBlend * 0.85);
        }
        if (uIsIceGiant > 0.5) {
          float band = sin(vUv.y * 54.0 + uTime * 0.08) * 0.04 + sin(vUv.y * 19.0) * 0.03;
          albedo *= (1.0 + band);
        }

        if (uIsMars > 0.5) {
          float polarCap = smoothstep(0.89, 0.96, abs(vLocalNormal.y));
          albedo = mix(albedo, vec3(0.92, 0.94, 0.96), polarCap * 0.55);
        }

        float boost = mix(1.06, uAlbedoBoost, uOverviewMix);
        albedo *= boost;

        float sunDotMacro = dot(N, L);
        float sunDotDetail = max(dot(pN, L), 0.0);

        // Analytical ring-casts-shadow-on-Saturn
        float ringShadow = 1.0;
        if (uIsSaturn > 0.5 && sunDotMacro > -0.05) {
          vec3 rN = normalize(uRingNormal);
          float denom = dot(L, rN);
          if (abs(denom) > 0.001) {
            float tHit = dot(uPlanetCenter - vWorldPosition, rN) / denom;
            if (tHit > 0.0) {
              vec3 hitPos = vWorldPosition + L * tHit;
              float dist = length(hitPos - uPlanetCenter);
              float radial = (dist - uRingInner) / max(uRingOuter - uRingInner, 0.001);
              if (radial > 0.0 && radial < 1.0) {
                float rAlpha = texture2D(uRingMap, vec2(radial, 0.5)).a;
                float rAtten = smoothstep(0.06, 0.52, rAlpha);
                float edgeFade = smoothstep(0.0, 0.02, radial) * (1.0 - smoothstep(0.98, 1.0, radial));
                ringShadow = 1.0 - rAtten * edgeFade * 0.76;
              }
            }
          }
        }

        // Earth soft cloud shadow offset (synced to cloud shell rotation)
        float cloudShadow = 1.0;
        if (uHasCloudShadow > 0.5 && sunDotMacro > 0.0) {
          vec2 shadowUv = vec2(fract(vUv.x + uCloudUvOffset + 0.010), clamp(vUv.y - 0.006, 0.0, 1.0));
          float cDensity = pow(max(texture2D(uCloudsMap, shadowUv).r, 0.0), 0.45);
          cloudShadow = 1.0 - smoothstep(0.18, 0.72, cDensity) * 0.62;
        }

        // Diffuse response: Mercury gets rough matte Lommel-Seeliger/Oren-Nayar-ish terminator
        float diff = sunDotDetail;
        if (uIsMercury > 0.5) {
          float ndotv = max(dot(pN, V), 0.05);
          diff = (sunDotDetail / (sunDotDetail + ndotv + 0.18)) * 1.45;
        } else if (uIsMars > 0.5) {
          diff = pow(max(sunDotDetail, 0.0), 1.05);
        } else {
          diff = pow(clamp((sunDotDetail + 0.06) / 1.06, 0.0, 1.0), 0.82);
        }

        float dayFactor = uIsSaturn > 0.5
          ? smoothstep(-0.10, 0.16, sunDotMacro)
          : (uIsMars > 0.5 ? smoothstep(-0.18, 0.04, sunDotMacro) : smoothstep(-0.14, 0.22, sunDotMacro));
        vec3 warmKey = vec3(1.05, 0.99, 0.90);
        float ambientFloor = uIsMars > 0.5 ? 0.035 : 0.10;
        vec3 dayColor = uIsSaturn > 0.5
          ? albedo * warmKey * (0.04 + 1.12 * diff) * mix(0.28, 1.0, ringShadow)
          : albedo * warmKey * (ambientFloor + 1.10 * diff * ringShadow * cloudShadow);

        float nightLift = mix(0.12, uNightLift, uOverviewMix);
        float nightBounce = 0.78 + 0.22 * max(dot(N, V), 0.0);
        vec3 nightColor = uHasNight > 0.5
          ? (albedo * 0.022 + vec3(0.002, 0.005, 0.012)) * nightLift * nightBounce
          : uIsMercury > 0.5
            ? (albedo * 0.032 + vec3(0.003, 0.004, 0.006)) * nightLift * nightBounce
            : (albedo * 0.09 + vec3(0.007, 0.010, 0.016)) * nightLift * nightBounce;

        // Earth night city lights strictly confined to the night hemisphere
        vec3 nightLights = vec3(0.0);
        if (uHasNight > 0.5) {
          float nightMask = 1.0 - smoothstep(-0.18, 0.02, sunDotMacro);
          vec3 lightsRgb = texture2D(uNightMap, vUv).rgb;
          float luma = dot(lightsRgb, vec3(0.299, 0.587, 0.114));
          vec3 cleanLights = lightsRgb * smoothstep(0.018, 0.12, luma);
          nightLights = vec3(1.0, 0.80, 0.45) * pow(max(cleanLights, vec3(0.0)), vec3(0.80)) * 3.8 * nightMask;
        }

        // Earth ocean specular glint (natural two-lobe sea sheen + crisp glint core)
        vec3 oceanGlint = vec3(0.0);
        if (uHasSpecular > 0.5 && uIsMercury < 0.5) {
          float specMask = smoothstep(0.35, 0.75, texture2D(uSpecularMap, vUv).r);
          vec3 H = normalize(L + V);
          float specFresnel = 0.25 + 0.75 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
          float ndoth = max(dot(pN, H), 0.0);
          float specInt = (pow(ndoth, 10.0) * 0.65 + pow(ndoth, 140.0) * 0.90) * specMask * specFresnel;
          oceanGlint = vec3(0.95, 0.98, 1.0) * specInt * 1.45 * smoothstep(0.02, 0.24, sunDotMacro) * ringShadow;
        }

        // Mars polar ice sheen
        vec3 polarSheen = vec3(0.0);
        if (uIsMars > 0.5) {
          float polar = smoothstep(0.89, 0.96, abs(vLocalNormal.y));
          polarSheen = vec3(0.96, 0.96, 0.98) * polar * 0.55 * dayFactor;
        }

        // Warm twilight band (disabled for airless Mercury)
        float twilightExp = uHasNight > 0.5 ? 8.5 : 4.6;
        float twilightStr = uIsMercury > 0.5 ? 0.0 : (uHasNight > 0.5 ? 0.04 : 0.08);
        float twilight = exp(-pow(sunDotMacro * twilightExp, 2.0)) * (1.0 - dayFactor * 0.50);
        vec3 twilightGlow = vec3(0.84, 0.36, 0.14) * twilightStr * twilight;

        // Rayleigh/Mie Fresnel rim (disabled for airless Mercury in hero view)
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
        float sunRim = smoothstep(-0.35, 0.55, sunDotMacro);
        vec3 rimLin = pow(uRimColor, vec3(2.2));
        float rimStr = uIsMercury > 0.5 ? mix(0.0, uRimStrength, uOverviewMix) : mix(uRimStrength * 0.72, uRimStrength, uOverviewMix);
        vec3 rim = rimLin * fresnel * rimStr * (0.20 + 0.80 * sunRim);

        vec3 color = mix(nightColor, dayColor, dayFactor) + twilightGlow + oceanGlint + nightLights + polarSheen + rim;
        color = color / (vec3(1.0) + color * 0.20);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createCloudShellMaterial(
  three: ShaderThreeLike,
  cloudsTex: unknown,
  opts: { isVenus?: boolean; opacity?: number },
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uCloudsMap: { value: cloudsTex },
      uOpacity: { value: opts.opacity ?? 0.38 },
      uIsVenus: { value: opts.isVenus ? 1.0 : 0.0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uCloudsMap;
      uniform float uOpacity;
      uniform float uIsVenus;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec4 tex = texture2D(uCloudsMap, vUv);
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        vec3 L = normalize(-vWorldPosition);
        float sunDot = dot(N, L);
        float dayLit = smoothstep(-0.20, 0.30, sunDot);
        float twilight = exp(-pow(sunDot * 4.2, 2.0));

        float density = uIsVenus > 0.5 ? 1.0 : dot(tex.rgb, vec3(0.3333));
        float vLuma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        float vContrast = smoothstep(0.28, 0.82, vLuma);
        // Luminous creamy champagne-gold / pale-ivory / warm-amber sulfuric cloud chevrons
        vec3 venusBand = mix(vec3(0.76, 0.56, 0.28), vec3(1.0, 0.94, 0.78), vContrast);
        float vFresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
        venusBand += vec3(1.0, 0.82, 0.44) * vFresnel * 0.38 * dayLit;
        vec3 baseCol = uIsVenus > 0.5 ? venusBand : vec3(0.94, 0.96, 1.0);
        vec3 cloudCol = mix(baseCol, vec3(0.98, 0.78, 0.50), twilight * (uIsVenus > 0.5 ? 0.34 : 0.42));
        float alpha = density * uOpacity * (0.04 + 0.96 * dayLit);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(cloudCol * (0.22 + 0.96 * dayLit), alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createAtmosphereShellMaterial(
  three: ShaderThreeLike,
  color: readonly [number, number, number],
  strength: number,
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uAtmoColor: { value: new three.Vector3(color[0], color[1], color[2]) },
      uStrength: { value: strength },
    },
    side: three.BackSide ?? three.DoubleSide,
    transparent: true,
    blending: three.AdditiveBlending,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAtmoColor;
      uniform float uStrength;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        vec3 L = normalize(-vWorldPosition);
        float ndotv = abs(dot(N, V));
        float outerFade = smoothstep(0.02, 0.32, ndotv);
        float innerPeak = pow(clamp(1.0 - ndotv, 0.0, 1.0), 3.6);
        float intensity = outerFade * innerPeak * 3.2;
        float sunMask = 0.08 + 0.92 * smoothstep(-0.25, 0.55, dot(N, L));
        vec3 linColor = pow(max(uAtmoColor, vec3(0.0)), vec3(2.2));
        float alpha = clamp(intensity * sunMask * uStrength, 0.0, 1.0);
        if (alpha < 0.002) discard;
        gl_FragColor = vec4(linColor * alpha, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createSaturnRingMaterial(
  three: ShaderThreeLike,
  ringTex: unknown,
  innerR: number,
  outerR: number,
  planetRadius: number,
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uRingMap: { value: ringTex },
      uInnerR: { value: innerR },
      uOuterR: { value: outerR },
      uPlanetRadius: { value: planetRadius },
      uPlanetCenter: { value: new three.Vector3(0, 0, 0) },
    },
    transparent: true,
    depthWrite: false,
    side: three.DoubleSide,
    blending: three.NormalBlending ?? three.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uRingMap;
      uniform float uInnerR;
      uniform float uOuterR;
      uniform float uPlanetRadius;
      uniform vec3 uPlanetCenter;

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        float radial = (length(vLocalPos.xz) - uInnerR) / max(uOuterR - uInnerR, 0.001);
        if (radial < 0.0 || radial > 1.0) discard;

        vec4 tex = texture2D(uRingMap, vec2(radial, 0.5));
        // Procedural optical-depth micro-ringlets + Cassini Division + Encke Gap + F-ring edge
        float microRinglets = 1.0 + 0.10 * sin(radial * 240.0) + 0.06 * cos(radial * 540.0);
        float cRingCrepe = mix(0.42, 1.0, smoothstep(0.06, 0.24, radial));
        float cassiniGap = 1.0 - 0.92 * exp(-pow((radial - 0.592) / 0.024, 2.0));
        float enckeGap = 1.0 - 0.80 * exp(-pow((radial - 0.862) / 0.007, 2.0));
        float fRing = 0.22 * exp(-pow((radial - 0.980) / 0.006, 2.0));
        float alpha = clamp((tex.a * microRinglets * cRingCrepe * cassiniGap * enckeGap + fRing) * 0.96, 0.0, 1.0);
        if (alpha < 0.015) discard;

        vec3 L = normalize(-vWorldPos);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Analytical Saturn-sphere-casts-shadow-on-ring ray-sphere test with crisp penumbra
        vec3 oc = vWorldPos - uPlanetCenter;
        float b = dot(oc, L);
        float shadow = 1.0;
        if (b < 0.0) {
          float d2 = max(dot(oc, oc) - b * b, 0.0);
          float dist = sqrt(d2);
          shadow = smoothstep(uPlanetRadius * 0.985, uPlanetRadius * 1.025, dist);
        }

        // Mie forward & back scatter + warm icy ring tint
        float phase = pow(max(dot(V, -L), 0.0), 4.0) * 0.38 + pow(max(dot(V, L), 0.0), 2.0) * 0.18;
        vec3 band = pow(max(tex.rgb, vec3(0.001)), vec3(0.84)) * microRinglets;
        vec3 icyTint = mix(vec3(0.78, 0.74, 0.70), vec3(1.14, 1.05, 0.90), smoothstep(0.15, 0.45, radial));
        vec3 ringColor = band * icyTint * (0.10 + 0.90 * shadow) * (0.92 + phase);
        ringColor = ringColor / (vec3(1.0) + ringColor * 0.18);
        gl_FragColor = vec4(ringColor, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createSkyDomeMaterial(
  three: ShaderThreeLike,
  skyTex: unknown,
  exposure: number,
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uSkyMap: { value: skyTex },
      uExposure: { value: exposure },
    },
    side: three.BackSide ?? three.DoubleSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSkyMap;
      uniform float uExposure;
      varying vec2 vUv;

      void main() {
        vec3 raw = texture2D(uSkyMap, vUv).rgb;
        float luma = dot(raw, vec3(0.2126, 0.7152, 0.0722));
        float cleanMask = smoothstep(0.0025, 0.015, luma);
        vec3 col = pow(max(raw, vec3(0.0)), vec3(0.92)) * cleanMask * uExposure * 2.4;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createStarfieldMaterial(three: ShaderThreeLike): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uReducedMotion: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: three.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReducedMotion;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;
        float t = uReducedMotion > 0.5 ? 0.0 : uTime;
        vTwinkle = 0.88 + 0.12 * sin(t * 1.5 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * uPixelRatio * (185.0 / max(-mvPosition.z, 1.0)), 1.0 * uPixelRatio, 4.5 * uPixelRatio);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        float r = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (r >= 1.0) discard;
        float core = exp(-r * r * 7.5);
        float edge = 1.0 - smoothstep(0.55, 0.98, r);
        float falloff = core * edge;
        if (falloff < 0.002) discard;
        gl_FragColor = vec4(vColor * vTwinkle, falloff);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createOverviewOrbitMaterial(three: ShaderThreeLike, colorHex: number): ShaderMaterialLike {
  const r = ((colorHex >> 16) & 255) / 255;
  const g = ((colorHex >> 8) & 255) / 255;
  const b = (colorHex & 255) / 255;
  return new three.ShaderMaterial({
    uniforms: {
      uColor: { value: new three.Vector3(r, g, b) },
      uOrbitOpacity: { value: 0.24 },
      uClearNdcHalfWidth: { value: 0.46 },
      uPlanetAngle: { value: 0.0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying float vNdcX;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 clip = projectionMatrix * viewMatrix * worldPos;
        vNdcX = clip.x / max(abs(clip.w), 0.001);
        gl_Position = clip;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOrbitOpacity;
      uniform float uClearNdcHalfWidth;
      uniform float uPlanetAngle;

      varying vec3 vWorldPos;
      varying float vNdcX;

      void main() {
        if (uOrbitOpacity <= 0.001) discard;
        float camDist = length(cameraPosition - vWorldPos);
        float originDist = length(cameraPosition);
        float depthWeight = clamp(1.18 - (camDist - originDist) * 0.018, 0.48, 1.28);
        float edgeMask = 1.0 - smoothstep(uClearNdcHalfWidth * 0.80, uClearNdcHalfWidth, abs(vNdcX));
        // Subtle leading-arc phase brightness: brighter near planet's orbital position, fading behind
        float angle = atan(vWorldPos.z, vWorldPos.x);
        float diff = mod(uPlanetAngle - angle + 6.2831853, 6.2831853);
        float trail = 0.55 + 1.15 * exp(-diff * 1.0);
        float alpha = uOrbitOpacity * depthWeight * edgeMask * trail;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
