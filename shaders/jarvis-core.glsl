#ifdef GL_ES
precision highp float;
#endif
/** @resolution */
uniform vec2 u_resolution;
/** @time */
uniform float u_time;
/**
 * @label Accent
 * @color
 * @default #6FE3FF
 */
uniform vec3 u_accent;
/**
 * @label Alert
 * @color
 * @default #FF4D5E
 */
uniform vec3 u_alert;
/**
 * @label Plan progress
 * @default 0.42
 * @range 0, 1
 */
uniform float u_progress;
/**
 * @label Tests passing
 * @default 0.985
 * @range 0, 1
 */
uniform float u_tests;
/**
 * @label Budget used
 * @default 0.70
 * @range 0, 1
 */
uniform float u_budget;
/**
 * @label Ultron (threat) mix
 * @default 0.0
 * @range 0, 1
 */
uniform float u_ultron;

const float PI = 3.14159265;
const float TAU = 6.2831853;

float ring(float r, float c, float w) { return smoothstep(w, 0.0, abs(r - c)); }
float band(float r, float a, float b) { return step(a, r) * step(r, b); }
float aa(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }

// angle 0 at 12 o'clock, increasing clockwise, 0..1
float ang01(vec2 p) { return fract(atan(p.x, p.y) / TAU + 1.0); }

float segs(float a, float n, float gap) { return step(gap, fract(a * n)) ; }

float hash(float n) { return fract(sin(n) * 43758.5453); }

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
    uv.y = -uv.y;
    float r = length(uv) * 2.0;           // 0 center .. 1 edge
    float a = ang01(uv);
    float px = 2.0 / min(u_resolution.x, u_resolution.y);
    float t = u_time;

    vec3 acc = mix(u_accent, u_alert, u_ultron);
    vec3 ice = mix(vec3(0.85, 0.98, 1.0), vec3(1.0, 0.8, 0.8), u_ultron);
    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // core: hot center, triangular Ultron iris blends in
    float pulse = 0.5 + 0.5 * sin(t * 2.2);
    float core = exp(-r * r * 60.0) * (1.1 + 0.25 * pulse);
    float halo = exp(-r * 7.0) * 0.55;
    col += ice * core + acc * halo;
    alpha += core + halo;

    // reactor ring with 10 trapezoid cells
    float rr = band(r, 0.13, 0.19) * segs(fract(a + t * 0.03), 10.0, 0.18);
    col += acc * rr * 0.9; alpha += rr * 0.9;
    col += ice * ring(r, 0.205, px * 1.5) * 0.8; alpha += ring(r, 0.205, px * 1.5) * 0.8;

    // plan progress arc (thick), remainder dim
    float pr = band(r, 0.25, 0.29);
    float done = step(a, u_progress);
    col += acc * pr * (done * 1.0 + (1.0 - done) * 0.12); alpha += pr * (done * 0.95 + (1.0 - done) * 0.15);
    // progress head marker
    float head = band(r, 0.235, 0.305) * smoothstep(0.004, 0.0, abs(a - u_progress));
    col += ice * head * 1.5; alpha += head;

    // fine tick dial: 120 ticks, every 10th long, slow rotation
    float ta = fract(a - t * 0.01);
    float tick = smoothstep(0.12, 0.0, abs(fract(ta * 120.0) - 0.5) - 0.38);
    float longT = step(0.5, 1.0 - abs(fract(ta * 12.0) - 0.5) * 2.0 - 0.9 + 0.5);
    float tickBand = band(r, 0.335, mix(0.355, 0.375, longT));
    col += ice * tick * tickBand * 0.55; alpha += tick * tickBand * 0.55;

    // tests ring: segmented, failing segments flash alert
    float tr = band(r, 0.405, 0.425);
    float cell = floor(a * 60.0);
    float pass = step(hash(cell + 3.0), u_tests * 1.0 + (1.0 - u_tests) * 0.0 + 0.0) ;
    float failing = step(u_tests, a) ; // tail fraction shown as failing
    float sg = segs(a, 60.0, 0.2);
    vec3 tc = mix(acc * 0.75, u_alert * (0.6 + 0.4 * sin(t * 6.0)), failing);
    col += tc * tr * sg; alpha += tr * sg * 0.85;

    // counter-rotating bracket arcs
    float ba = fract(a + t * 0.05);
    float br = band(r, 0.47, 0.485) * step(0.0, sin(ba * TAU * 3.0) - 0.35);
    col += acc * br * 0.8; alpha += br * 0.8;
    float ba2 = fract(a - t * 0.035);
    float br2 = band(r, 0.505, 0.512) * step(0.6, fract(ba2 * 4.0));
    col += ice * br2 * 0.6; alpha += br2 * 0.6;

    // budget gauge (outer, 270deg sweep from 7:30)
    float ga = fract(a + 0.375);
    float gband = band(r, 0.56, 0.575) * step(ga, 0.75);
    float gfill = step(ga, 0.75 * u_budget);
    vec3 gcol = mix(acc * 0.18, mix(acc, vec3(1.0, 0.78, 0.34), smoothstep(0.6, 0.9, u_budget)), gfill);
    col += gcol * gband; alpha += gband * mix(0.25, 0.9, gfill);

    // dashed outer frame
    float dash = band(r, 0.62, 0.624) * step(0.5, fract(a * 96.0 + t * 0.2));
    col += acc * dash * 0.5; alpha += dash * 0.5;

    // radar sweep
    float sw = fract(a - t * 0.12);
    float sweep = smoothstep(0.12, 0.0, sw) * band(r, 0.21, 0.62) * 0.22;
    col += acc * sweep; alpha += sweep;

    // data blips orbiting (agents)
    for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float orr = 0.30 + 0.06 * mod(fi, 3.0) + 0.17 * step(2.5, fi);
        float oa = fi / 6.0 + t * (0.02 + 0.01 * fi);
        vec2 bp = vec2(sin(oa * TAU), cos(oa * TAU)) * orr * 0.5;
        float d = length(uv - bp);
        float b = exp(-d * d * 9000.0);
        col += ice * b * 1.4; alpha += b;
    }

    // outer soft glow vignette
    float og = exp(-pow(max(r - 0.62, 0.0) * 9.0, 2.0)) * 0.06 * step(0.62, r);
    col += acc * og; alpha += og;

    alpha = clamp(alpha, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
}
