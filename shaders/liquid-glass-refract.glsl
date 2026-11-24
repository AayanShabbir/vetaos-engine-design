#ifdef GL_ES
precision highp float;
#endif
/** @resolution */
uniform vec2 u_resolution;
/** @label Background */
uniform sampler2D u_bg;
/**
 * @label Corner radius
 * @default 14
 * @range 2, 80
 */
uniform float u_radius;
/**
 * @label Edge thickness (px)
 * @default 14
 * @range 2, 40
 */
uniform float u_thick;
/**
 * @label Refraction index
 * @default 1.5
 * @range 1.05, 3
 */
uniform float u_ior;
/**
 * @label Refraction distance (px)
 * @default 22
 * @range 0, 80
 */
uniform float u_dist;
/**
 * @label Dispersion
 * @default 3
 * @range 0, 10
 */
uniform float u_disp;
/**
 * @label Tint
 * @color
 * @default #0B2A38
 */
uniform vec3 u_tint;
/**
 * @label Tint amount
 * @default 0.12
 * @range 0, 1
 */
uniform float u_tintamt;
/**
 * @label Fresnel
 * @default 0.5
 * @range 0, 1
 */
uniform float u_fresnel;
/**
 * @label Glare
 * @default 0.6
 * @range 0, 1
 */
uniform float u_glare;

// Refraction model after iyinchao/liquid-glass-studio (MIT):
// edge-height profile -> Snell refraction offset, per-channel dispersion,
// fresnel rim and angled glare. Ported to GLSL ES 1.0 for a single rounded rect.

float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 blurBg(vec2 p, float rad) {
    vec3 s = texture2D(u_bg, (p + vec2(-rad, -rad)) / u_resolution).rgb;
    s += texture2D(u_bg, (p + vec2(rad, -rad)) / u_resolution).rgb;
    s += texture2D(u_bg, (p + vec2(-rad, rad)) / u_resolution).rgb;
    s += texture2D(u_bg, (p + vec2(rad, rad)) / u_resolution).rgb;
    s += texture2D(u_bg, p / u_resolution).rgb;
    return s * 0.2;
}

void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 c = px - 0.5 * u_resolution;
    vec2 hs = 0.5 * u_resolution;
    float r = min(u_radius, min(hs.x, hs.y));
    float d = sdRoundBox(c, hs, r);
    if (d > 0.75) { gl_FragColor = vec4(0.0); return; }
    float cover = 1.0 - smoothstep(-0.75, 0.75, d);

    vec2 g = vec2(sdRoundBox(c + vec2(1.0, 0.0), hs, r) - sdRoundBox(c - vec2(1.0, 0.0), hs, r),
                  sdRoundBox(c + vec2(0.0, 1.0), hs, r) - sdRoundBox(c - vec2(0.0, 1.0), hs, r));
    vec2 n = g / max(length(g), 1e-4);

    float nm = max(-d, 0.0);
    float ratio = clamp(1.0 - nm / u_thick, 0.0, 1.0);
    float thetaI = asin(clamp(ratio * ratio, 0.0, 1.0));
    float thetaT = asin(clamp(sin(thetaI) / u_ior, 0.0, 1.0));
    float edgeFactor = 0.0;
    if (nm < u_thick) {
        edgeFactor = -tan(thetaT - thetaI);
    }
    edgeFactor = clamp(edgeFactor, 0.0, 6.0);

    vec2 off = -n * edgeFactor * u_dist;
    float k = u_disp * 0.01;
    float edgeH = clamp(nm / u_thick, 0.0, 1.0);
    float blurAmt = mix(1.5, 5.0, edgeH);
    vec3 col;
    col.r = blurBg(px + off * (1.0 + k), blurAmt).r;
    col.g = blurBg(px + off, blurAmt).g;
    col.b = blurBg(px + off * (1.0 - k), blurAmt).b;

    col = mix(col, u_tint, u_tintamt);

    float fres = clamp(pow(max(1.0 - nm / 14.0, 0.0), 3.0), 0.0, 1.0);
    col = mix(col, vec3(1.0), fres * u_fresnel * 0.55);

    float ang = atan(n.y, n.x);
    float ga = (ang - 0.7853982 + 0.6) * 2.0;
    float gf = clamp(0.5 + 0.5 * sin(ga), 0.0, 1.0);
    gf = pow(gf, 1.6) * u_glare;
    float geo = clamp(pow(max(1.0 - nm / 10.0, 0.0), 2.5), 0.0, 1.0);
    col = mix(col, vec3(1.0), gf * geo * 0.85);

    col += vec3(0.04, 0.06, 0.08);
    gl_FragColor = vec4(min(col, vec3(1.0)) * cover, cover);
}
