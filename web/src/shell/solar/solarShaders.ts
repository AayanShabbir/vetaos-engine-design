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
  AdditiveBlending: unknown;
  NormalBlending?: unknown;
}

export interface OverviewPlanetShaderOpts {
  rimColor: readonly [number, number, number];
  rimStrength: number;
  albedoBoost: number;
  nightLift: number;
}

export function createOverviewSunMaterial(three: ShaderThreeLike, sunTex: unknown): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uSunMap: { value: sunTex },
    },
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
      uniform sampler2D uSunMap;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);

        vec3 tex = texture2D(uSunMap, vUv).rgb;
        float luma = dot(tex, vec3(0.299, 0.587, 0.114));
        float gran = smoothstep(0.18, 0.92, luma);

        // Incandescent white-gold center tapering to rich solar amber at the limb
        vec3 coreColor = vec3(1.0, 0.99, 0.90);
        vec3 midColor = vec3(1.0, 0.78, 0.28);
        vec3 limbColor = vec3(0.96, 0.48, 0.12);

        float centerWeight = pow(ndotv, 0.48);
        vec3 base = mix(limbColor, mix(midColor, coreColor, centerWeight * 0.88), pow(ndotv, 0.30));
        vec3 detailed = base * (0.86 + 0.56 * gran) + coreColor * smoothstep(0.55, 0.94, luma) * 0.42;

        // Subtle chromosphere edge glow so the solar limb feels radiant, not flat
        float rim = pow(1.0 - ndotv, 3.0);
        vec3 chromo = vec3(1.0, 0.72, 0.26) * rim * 0.48;

        gl_FragColor = vec4(detailed + chromo, 1.0);
      }
    `,
  });
}

export function createOverviewCoronaMaterial(three: ShaderThreeLike): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uCoronaScale: { value: 13.8 },
      uIntensity: { value: 1.0 },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: three.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uCoronaScale;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvCenter.xy += position.xy * uCoronaScale;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r >= 1.0) discard;

        // Multi-scale Gaussian falloff guaranteed to reach 0.0 well before quad edge
        float inner = exp(-r * r * 12.5) * 0.76;
        float mid = exp(-r * r * 5.2) * 0.32;
        float outer = exp(-r * r * 2.5) * 0.12;
        float edgeMask = smoothstep(1.0, 0.62, r);
        float glow = (inner + mid + outer) * edgeMask * uIntensity;

        vec3 col = mix(vec3(1.0, 0.68, 0.24), vec3(1.0, 0.96, 0.82), exp(-r * r * 8.5));
        gl_FragColor = vec4(col * glow, glow);
      }
    `,
  });
}

export function createOverviewPlanetMaterial(
  three: ShaderThreeLike,
  tex: unknown,
  opts: OverviewPlanetShaderOpts,
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uRimColor: { value: new three.Vector3(opts.rimColor[0], opts.rimColor[1], opts.rimColor[2]) },
      uRimStrength: { value: opts.rimStrength },
      uAlbedoBoost: { value: opts.albedoBoost },
      uNightLift: { value: opts.nightLift },
    },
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
      uniform sampler2D uMap;
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform float uAlbedoBoost;
      uniform float uNightLift;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPosition);
        vec3 L = normalize(-vWorldPosition);

        float sunDot = dot(N, L);
        float dayFactor = smoothstep(-0.38, 0.34, sunDot);
        float diff = pow(clamp((sunDot + 0.15) / 1.15, 0.0, 1.0), 0.72);

        vec3 albedo = texture2D(uMap, vUv).rgb * uAlbedoBoost;
        vec3 warmKey = vec3(1.05, 0.98, 0.88);
        vec3 dayColor = albedo * warmKey * (0.32 + 1.02 * diff);
        vec3 nightColor = albedo * vec3(0.18, 0.21, 0.28) * uNightLift;

        float twilight = exp(-pow(sunDot * 4.2, 2.0)) * (1.0 - dayFactor * 0.42);
        vec3 twilightGlow = vec3(0.95, 0.52, 0.24) * 0.10 * twilight;

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float sunRim = smoothstep(-0.35, 0.55, sunDot);
        vec3 rim = uRimColor * fresnel * uRimStrength * (0.20 + 0.80 * sunRim);

        vec3 color = mix(nightColor, dayColor, dayFactor) + twilightGlow + rim;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

export function createOverviewSaturnRingMaterial(
  three: ShaderThreeLike,
  ringTex: unknown,
  innerR: number,
  outerR: number,
): ShaderMaterialLike {
  return new three.ShaderMaterial({
    uniforms: {
      uRingMap: { value: ringTex },
      uInnerR: { value: innerR },
      uOuterR: { value: outerR },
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

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        float radial = (length(vLocalPos.xz) - uInnerR) / max(uOuterR - uInnerR, 0.001);
        if (radial < 0.0 || radial > 1.0) discard;

        vec4 tex = texture2D(uRingMap, vec2(radial, 0.5));
        float alpha = tex.a * 0.92;
        if (alpha < 0.02) discard;

        // Warm sunlit ice scatter + subtle backlit translucency
        vec3 sunDir = normalize(-vWorldPos);
        float sunAlign = 0.65 + 0.35 * abs(sunDir.x + sunDir.z);
        vec3 ringColor = tex.rgb * vec3(1.08, 0.98, 0.84) * (0.72 + 0.38 * sunAlign);
        gl_FragColor = vec4(ringColor, alpha);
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

        // Depth-aware attenuation: near-side (toward camera) reads slightly clearer than far-side
        float camDist = length(cameraPosition - vWorldPos);
        float originDist = length(cameraPosition);
        float depthWeight = clamp(1.18 - (camDist - originDist) * 0.018, 0.45, 1.25);

        // Softly fade before entering side UI panels
        float edgeMask = 1.0 - smoothstep(uClearNdcHalfWidth * 0.82, uClearNdcHalfWidth, abs(vNdcX));
        float alpha = uOrbitOpacity * depthWeight * edgeMask;
        if (alpha < 0.005) discard;

        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
