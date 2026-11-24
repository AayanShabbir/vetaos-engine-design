#ifdef GL_ES
precision highp float;
#endif
/** @resolution */
uniform vec2 u_resolution;
/** @label Background */
uniform sampler2D u_bg;
/**
 * @label Corner radius
 * @default 20
 * @range 2, 80
 */
uniform float u_radius;
/**
 * @label Selected lens
 * @default 0
 * @range 0, 1
 */
uniform float u_lens;
/**
 * @label Tint
 * @color
 * @default #0B2A38
 */
uniform vec3 u_tint;

float sdRound(vec2 p, vec2 half_size, float r) {
    vec2 q = abs(p) - half_size + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 c = px - 0.5 * u_resolution;
    vec2 hs = 0.5 * u_resolution;
    float r = min(u_radius, min(hs.x, hs.y));
    float d = sdRound(c, hs, r);
    if (d > 0.75) { gl_FragColor = vec4(0.0); return; }
    float cover = 1.0 - smoothstep(-0.75, 0.75, d);

    vec2 g = vec2(sdRound(c + vec2(1.0, 0.0), hs, r) - sdRound(c - vec2(1.0, 0.0), hs, r),
                  sdRound(c + vec2(0.0, 1.0), hs, r) - sdRound(c - vec2(0.0, 1.0), hs, r));
    vec2 n = g / max(length(g), 1e-4);

    float depth = clamp(-d / max(r * 0.85, 1.0), 0.0, 1.0);
    float bend = pow(1.0 - depth, 2.2);
    vec2 shift = -n * bend * (6.0 + 8.0 * u_lens);

    vec3 col = vec3(0.0);
    for (int i = -1; i <= 1; i++) {
        for (int j = -1; j <= 1; j++) {
            vec2 o = vec2(float(i), float(j)) * (5.0 + 2.0 * u_lens);
            col += texture2D(u_bg, (px + shift + o) / u_resolution).rgb;
        }
    }
    col /= 9.0;

    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 1.35);
    col = mix(col, u_tint, 0.2 + 0.08 * u_lens);
    col += vec3(0.09, 0.17, 0.2) * u_lens;
    col += vec3(0.5, 0.9, 1.0) * bend * 0.05;

    vec2 light = normalize(vec2(-0.55, 0.85));
    float facing = max(dot(n, light), 0.0);
    float back = max(dot(n, -light), 0.0);
    float rim = smoothstep(-1.6, -0.2, d) * (1.0 - smoothstep(-0.2, 0.7, d));
    col += vec3(0.78, 0.97, 1.0) * rim * (0.22 + 0.78 * pow(facing, 2.5) + 0.3 * pow(back, 3.0));
    col += vec3(0.7, 0.95, 1.0) * smoothstep(-3.5, -0.8, d) * (1.0 - smoothstep(-0.8, 0.0, d)) * 0.05 * pow(facing, 1.5);

    gl_FragColor = vec4(min(col, vec3(1.0)) * cover, cover);
}
