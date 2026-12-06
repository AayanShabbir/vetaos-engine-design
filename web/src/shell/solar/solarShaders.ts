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

        float t = uTime * 0.07;
        float warp = snoise(vObjDir * 6.5 + vec3(t, -t * 0.7, t * 0.5));
        vec2 uvWarped = vUv + vec2(warp * 0.0038, -warp * 0.0032);
        vec3 tex = texture2D(uSunMap, uvWarped).rgb;

        float luma = dot(tex, vec3(0.2126, 0.7152, 0.0722));
        float granule = snoise(vObjDir * 14.0 + vec3(0.0, t * 1.2, -t * 0.8));
        float plasma = 0.88 + 0.34 * smoothstep(-0.35, 0.55, granule);

        // Sunspot dark umbra & bright penumbral filaments
        float sunspot = smoothstep(0.14, 0.34, luma);
        float filament = smoothstep(0.24, 0.44, luma) * (1.0 - smoothstep(0.44, 0.65, luma));

        // Wavelength-dependent limb darkening: bright yellow-white core -> orange -> deep crimson rim
        vec3 limbDark = pow(vec3(max(ndotv, 0.02)), vec3(0.24, 0.46, 0.86));
        vec3 surface = tex * (0.90 + 0.72 * sunspot) * plasma * limbDark * 2.15;

        // Active-region hotspots (warm gold-amber so R > G > B strictly, never lavender/grey)
        float hot = smoothstep(0.38, 0.86, luma + granule * 0.14) * pow(ndotv, 0.35);
        surface += vec3(1.0, 0.76, 0.24) * hot * 1.15;
        surface += vec3(1.0, 0.52, 0.12) * filament * 0.45;

        // Bright thin chromosphere rim
        float rim = pow(1.0 - ndotv, 4.2);
        surface += vec3(1.0, 0.62, 0.14) * rim * 1.35;

        // Soft shoulder to preserve granulation & keep R > G > B without flat white clipping
        surface = surface / (vec3(1.0) + surface * 0.10);
        surface.g = min(surface.g, min(surface.r, 1.0) * 0.92);
        surface.b = min(surface.b, min(surface.g, 1.0) * 0.65);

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
        float shellFade = smoothstep(0.03, 0.58, ndotv);
        float limbFocus = pow(ndotv, 2.2) * shellFade;
        if (limbFocus < 0.002) discard;

        float t = uTime * 0.04;
        vec3 radialDir = normalize(vObjDir - V * dot(vObjDir, V) + vec3(1e-5));
        float theta = atan(radialDir.y, radialDir.x + radialDir.z * 0.35) / 6.2831853 + 0.5;
        float s1 = 0.5 + 0.5 * sin(theta * 31.4159 + t * 1.4);
        float s2 = 0.5 + 0.5 * cos(theta * 69.115 - t * 2.1);
        float s3 = 0.5 + 0.5 * sin(theta * 113.097 + t * 0.9);
        float rays = 0.58 + 0.24 * s1 + 0.16 * s2 + 0.10 * s3;
        if (uHasNoiseMap > 0.5) {
          float n1 = texture2D(uNoiseMap, vec2(theta * 3.0 + t * 0.15, 0.35 + radialDir.z * 0.18)).r;
          float n2 = texture2D(uNoiseMap, vec2(theta * 7.0 - t * 0.22, 0.72 - radialDir.y * 0.18)).r;
          rays = rays * 0.65 + (0.45 * n1 + 0.25 * n2);
        }
        float eqBias = 0.78 + 0.32 * (1.0 - abs(vObjDir.y));

        float glow = limbFocus * rays * eqBias * uIntensity * nearHide * 1.52;
        if (glow < 0.004) discard;
        vec3 col = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.76, 0.28), smoothstep(0.22, 0.78, ndotv));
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
          mapN.xy *= 0.65;
          pN = perturbNormal(N, vWorldPosition, vUv, mapN);
        }

        // Subtle zonal shimmer on Jupiter & procedural band detail on Uranus/Neptune
        vec2 sampleUv = vUv;
        if (uIsJupiter > 0.5) {
          sampleUv.x += sin(vUv.y * 42.0 + uTime * 0.15) * 0.0014;
        }
        vec3 albedo = texture2D(uMap, sampleUv).rgb;
        if (uIsJupiter > 0.5) {
          vec3 jupLuma = vec3(dot(albedo, vec3(0.299, 0.587, 0.114)));
          albedo = mix(jupLuma, albedo, 1.32);
          float redMask = smoothstep(0.04, 0.18, albedo.r - albedo.b);
          albedo += vec3(0.22, 0.01, -0.06) * redMask;
          albedo = max(albedo, vec3(0.0));
        }
        if (uIsSaturn > 0.5) {
          float satLuma = dot(albedo, vec3(0.299, 0.587, 0.114));
          albedo = mix(vec3(satLuma), pow(max(albedo, vec3(0.001)), vec3(1.32)), 1.30);
        }
        if (uIsIceGiant > 0.5) {
          float band = sin(vUv.y * 54.0 + uTime * 0.08) * 0.04 + sin(vUv.y * 19.0) * 0.03;
          albedo *= (1.0 + band);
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

        // Earth soft cloud shadow offset
        float cloudShadow = 1.0;
        if (uHasCloudShadow > 0.5 && sunDotMacro > 0.0) {
          vec2 shadowUv = vUv + vec2(0.0035, -0.002);
          float cDensity = texture2D(uCloudsMap, shadowUv).r;
          cloudShadow = 1.0 - smoothstep(0.25, 0.85, cDensity) * 0.24;
        }

        // Diffuse response: Mercury gets rough matte Lommel-Seeliger/Oren-Nayar-ish terminator
        float diff = sunDotDetail;
        if (uIsMercury > 0.5) {
          float ndotv = max(dot(pN, V), 0.05);
          diff = (sunDotDetail / (sunDotDetail + ndotv + 0.18)) * 1.45;
        } else {
          diff = pow(clamp((sunDotDetail + 0.06) / 1.06, 0.0, 1.0), 0.82);
        }

        float dayFactor = uIsSaturn > 0.5
          ? smoothstep(-0.10, 0.16, sunDotMacro)
          : smoothstep(-0.14, 0.22, sunDotMacro);
        vec3 warmKey = vec3(1.05, 0.99, 0.90);
        vec3 dayColor = uIsSaturn > 0.5
          ? albedo * warmKey * (0.04 + 1.12 * diff) * mix(0.28, 1.0, ringShadow)
          : albedo * warmKey * (0.10 + 1.10 * diff * ringShadow * cloudShadow);

        float nightLift = mix(0.14, uNightLift, uOverviewMix);
        float nightBounce = 0.78 + 0.22 * max(dot(N, V), 0.0);
        vec3 nightColor = uHasNight > 0.5
          ? (albedo * 0.022 + vec3(0.002, 0.005, 0.012)) * nightLift * nightBounce
          : (albedo * 0.10 + vec3(0.008, 0.011, 0.018)) * nightLift * nightBounce;

        // Earth night city lights
        vec3 nightLights = vec3(0.0);
        if (uHasNight > 0.5) {
          float nightMask = 1.0 - smoothstep(-0.16, 0.14, sunDotMacro);
          vec3 lightsRgb = texture2D(uNightMap, vUv).rgb;
          float luma = dot(lightsRgb, vec3(0.299, 0.587, 0.114));
          vec3 cleanLights = lightsRgb * smoothstep(0.018, 0.12, luma);
          nightLights = vec3(1.0, 0.80, 0.45) * pow(max(cleanLights, vec3(0.0)), vec3(0.80)) * 3.8 * nightMask;
        }

        // Earth ocean specular glint
        vec3 oceanGlint = vec3(0.0);
        if (uHasSpecular > 0.5 && uIsMercury < 0.5) {
          float specMask = smoothstep(0.35, 0.75, texture2D(uSpecularMap, vUv).r);
          vec3 H = normalize(L + V);
          float specFresnel = 0.25 + 0.75 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
          float specInt = pow(max(dot(pN, H), 0.0), 900.0) * specMask * specFresnel;
          oceanGlint = vec3(0.95, 0.98, 1.0) * specInt * 2.25 * smoothstep(0.02, 0.24, sunDotMacro) * ringShadow;
        }

        // Mars polar ice sheen
        vec3 polarSheen = vec3(0.0);
        if (uIsMars > 0.5) {
          float polar = smoothstep(0.82, 0.96, abs(vLocalNormal.y));
          polarSheen = vec3(0.95, 0.92, 0.90) * polar * 0.16 * dayFactor;
        }

        // Warm twilight band
        float twilightExp = uHasNight > 0.5 ? 8.5 : 4.6;
        float twilightStr = uHasNight > 0.5 ? 0.04 : 0.09;
        float twilight = exp(-pow(sunDotMacro * twilightExp, 2.0)) * (1.0 - dayFactor * 0.50);
        vec3 twilightGlow = vec3(0.84, 0.36, 0.14) * twilightStr * twilight;

        // Rayleigh/Mie Fresnel rim
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        float sunRim = smoothstep(-0.35, 0.55, sunDotMacro);
        vec3 rimLin = pow(uRimColor, vec3(2.2));
        float rimStr = mix(uRimStrength * 0.72, uRimStrength, uOverviewMix);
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
        float vContrast = smoothstep(0.62, 0.85, vLuma);
        vec3 venusBand = mix(vec3(0.42, 0.22, 0.06), vec3(1.0, 0.90, 0.66), vContrast);
        float vFresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
        venusBand += vec3(1.0, 0.68, 0.22) * vFresnel * 0.45 * dayLit;
        vec3 baseCol = uIsVenus > 0.5 ? venusBand : vec3(0.94, 0.96, 1.0);
        vec3 cloudCol = mix(baseCol, vec3(0.95, 0.72, 0.48), twilight * 0.42);
        float alpha = density * uOpacity * (0.04 + 0.96 * dayLit);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(cloudCol * (0.25 + 0.95 * dayLit), alpha);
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
        float alpha = clamp(tex.a * 0.96, 0.0, 1.0);
        if (alpha < 0.015) discard;

        vec3 L = normalize(-vWorldPos);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Analytical Saturn-sphere-casts-shadow-on-ring ray-sphere test
        vec3 oc = vWorldPos - uPlanetCenter;
        float b = dot(oc, L);
        float shadow = 1.0;
        if (b < 0.0) {
          float d2 = max(dot(oc, oc) - b * b, 0.0);
          float dist = sqrt(d2);
          shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.04, dist);
        }

        // Mie forward & back scatter
        float phase = pow(max(dot(V, -L), 0.0), 4.0) * 0.35 + pow(max(dot(V, L), 0.0), 2.0) * 0.15;
        vec3 band = pow(max(tex.rgb, vec3(0.001)), vec3(0.88));
        vec3 ringColor = band * vec3(1.12, 1.02, 0.86) * (0.12 + 0.88 * shadow) * (0.85 + phase);
        ringColor = ringColor / (vec3(1.0) + ringColor * 0.20);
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
        vec3 col = texture2D(uSkyMap, vUv).rgb * uExposure;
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
        vTwinkle = 0.84 + 0.16 * sin(t * 1.7 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * 1.5 * uPixelRatio * (200.0 / max(-mvPosition.z, 1.0)), 2.0, 18.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        float r = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (r >= 1.0) discard;
        float core = exp(-r * r * 6.5);
        float edge = 1.0 - smoothstep(0.45, 0.96, r);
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
      uOrbitOpacity: { value: 0.16 },
      uClearNdcHalfWidth: { value: 0.46 },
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

      varying vec3 vWorldPos;
      varying float vNdcX;

      void main() {
        if (uOrbitOpacity <= 0.001) discard;
        float camDist = length(cameraPosition - vWorldPos);
        float originDist = length(cameraPosition);
        float depthWeight = clamp(1.18 - (camDist - originDist) * 0.018, 0.45, 1.25);
        float edgeMask = 1.0 - smoothstep(uClearNdcHalfWidth * 0.82, uClearNdcHalfWidth, abs(vNdcX));
        float alpha = uOrbitOpacity * depthWeight * edgeMask;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
