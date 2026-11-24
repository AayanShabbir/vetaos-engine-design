#ifdef GL_ES
precision highp float;
#endif
/** @resolution */
uniform vec2 u_resolution;
/** @time */
uniform float u_time;
/**
 * @label Corner radius
 * @default 40
 * @range 0, 80
 */
uniform float u_radius;
/**
 * @label Line spacing (px)
 * @default 3
 * @range 2, 8
 */
uniform float u_gap;
/**
 * @label Intensity
 * @default 0.03
 * @range 0, 0.3
 */
uniform float u_amt;
/**
 * @label Color
 * @color
 * @default #7FE3FF
 */
uniform vec3 u_col;
/**
 * @label Sweep position (static fallback)
 * @default 0.35
 * @range 0, 1
 */
uniform float u_sweep;

float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Scanlines at rest. On load a single bright band travels top to bottom once
// (about 1.2 s), then the panel settles.
void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 c = px - 0.5 * u_resolution;
    float d = sdRoundBox(c, 0.5 * u_resolution, min(u_radius, 0.5 * min(u_resolution.x, u_resolution.y)));
    if (d > 0.0) { gl_FragColor = vec4(0.0); return; }
    float line = step(mod(px.y, u_gap), 1.0);
    float t = px.y / u_resolution.y;
    float run = step(u_time, 1.2);
    float pos = 1.0 - clamp(u_time / 1.2, 0.0, 1.0);
    float band = run * exp(-pow((t - pos) * 16.0, 2.0));
    float a = u_amt * line + band * 0.22;
    gl_FragColor = vec4(u_col * a, a);
}
