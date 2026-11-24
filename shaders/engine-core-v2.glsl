#ifdef GL_ES
precision highp float;
#endif
/** @resolution */
uniform vec2 u_resolution;
/** @time */
uniform float u_time;
/**
 * @label Motion
 * @default 1
 * @range 0, 1
 */
uniform float u_motion;

const float TAU = 6.2831853;
const vec3 CYAN = vec3(0.16, 0.8, 1.0);
const vec3 ICE = vec3(0.72, 0.96, 1.0);

mat3 rotY(float a) { float c = cos(a); float s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a); float s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

float sdTorus(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
float sdBox(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float sdCapsule(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a; vec3 ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float sdFrame(vec3 p, vec3 b, float e) {
    p = abs(p) - b;
    vec3 q = abs(p + e) - e;
    float a = length(max(vec3(p.x, q.y, q.z), 0.0)) + min(max(p.x, max(q.y, q.z)), 0.0);
    float c = length(max(vec3(q.x, p.y, q.z), 0.0)) + min(max(q.x, max(p.y, q.z)), 0.0);
    float d = length(max(vec3(q.x, q.y, p.z), 0.0)) + min(max(q.x, max(q.y, p.z)), 0.0);
    return min(a, min(c, d));
}

float geodesic(vec3 p) {
    float m = min(abs(p.x), min(abs(p.y), abs(p.z)));
    for (int a = 0; a < 3; a++) {
        for (int s = 0; s < 4; s++) {
            float sy = mod(float(s), 2.0) * 2.0 - 1.0;
            float sz = floor(float(s) / 2.0) * 2.0 - 1.0;
            vec3 n = vec3(0.5, 0.809 * sy, 0.309 * sz);
            if (a == 1) n = n.zxy;
            if (a == 2) n = n.yzx;
            m = min(m, abs(dot(p, n)));
        }
    }
    return 1.0 - smoothstep(0.0, 0.024, m);
}

float dust(vec3 p) {
    vec2 g = vec2(atan(p.z, p.x) * 11.0, p.y * 34.0);
    vec2 id = floor(g);
    float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453);
    vec2 c = fract(vec2(r * 7.31, r * 13.17)) * 0.6 + 0.2;
    float d = length(fract(g) - c);
    return step(0.9, r) * (1.0 - smoothstep(0.08, 0.2, d));
}

float model(int id, vec3 p) {
    if (id == 0) return min(sdTorus(p, 0.16, 0.022), length(p) - 0.06);
    if (id == 1) {
        float s = clamp((p.z + 0.16) / 0.32, 0.0, 1.0);
        float body = max(max(abs(p.x), abs(p.y)) - 0.1 * (1.0 - s), abs(p.z) - 0.16);
        return min(body, sdBox(p - vec3(0.0, 0.0, -0.1), vec3(0.1, 0.006, 0.045)));
    }
    if (id == 2) {
        float oct = (abs(p.x) + abs(p.y) + abs(p.z) - 0.13) * 0.577;
        return min(oct, sdTorus(rotX(0.8) * p, 0.2, 0.01));
    }
    if (id == 3) {
        float twin = min(length(p - vec3(-0.13, 0.0, 0.0)), length(p - vec3(0.13, 0.0, 0.0))) - 0.075;
        return min(twin, sdCapsule(p, vec3(-0.1, 0.0, 0.0), vec3(0.1, 0.0, 0.0), 0.012));
    }
    if (id == 4) {
        float body = min(sdCapsule(p, vec3(0.0, 0.0, -0.12), vec3(0.0, 0.0, 0.12), 0.055), sdCapsule(p, vec3(0.0, 0.0, 0.12), vec3(0.0, 0.0, 0.22), 0.02));
        float dish = max(abs(length(p - vec3(0.0, 0.0, -0.16)) - 0.14) - 0.006, p.z + 0.16);
        return min(body, dish);
    }
    if (id == 5) {
        vec2 q = abs(p.xz) - 0.07;
        float antenna = max(length(q) - 0.004, max(p.y - 0.23, 0.07 - p.y));
        return min(sdBox(p, vec3(0.08)), antenna);
    }
    if (id == 6) {
        float cylinder = max(length(p.xy) - 0.06, abs(p.z) - 0.13);
        float panels = min(sdBox(p - vec3(0.2, 0.0, 0.0), vec3(0.14, 0.006, 0.065)), sdBox(p + vec3(0.2, 0.0, 0.0), vec3(0.14, 0.006, 0.065)));
        return min(cylinder, panels);
    }
    return sdFrame(p, vec3(0.1), 0.008);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
    float t = u_time * u_motion;
    vec3 ro = rotY(0.1 * sin(0.07 * t)) * vec3(3.4, 3.0, 8.6);
    vec3 fw = normalize(-ro);
    vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(rt, fw);
    vec3 rd = normalize(fw * 1.635 + rt * uv.x + up * uv.y);
    vec3 light = vec3(0.0);

    float b0 = dot(ro, rd);
    float roro = dot(ro, ro);
    float spin = t * 0.08;
    float h0 = b0 * b0 - roro + 1.21;
    if (h0 > 0.0) {
        float s0 = sqrt(h0);
        vec3 n0 = rotY(spin) * normalize(ro + rd * (-b0 - s0));
        vec3 n1 = rotY(spin) * normalize(ro + rd * (-b0 + s0));
        float rim = pow(1.0 - abs(dot(normalize(ro + rd * (-b0 - s0)), -rd)), 2.6);
        float cut0 = 1.0 - step(0.05, n0.x) * step(0.05, n0.z);
        float cut1 = 1.0 - step(0.05, n1.x) * step(0.05, n1.z);
        float panel0 = smoothstep(0.15, 0.5, sin(atan(n0.z, n0.x) * 2.0 + 1.0)) * (1.0 - smoothstep(0.55, 0.8, abs(n0.y)));
        float scan = pow(0.5 + 0.5 * sin(n0.y * 60.0), 16.0) * panel0;
        light += CYAN * (rim * 0.34 + panel0 * (0.05 + rim * 0.2) + scan * 0.07) * (0.35 + 0.65 * cut0);
        light += CYAN * (geodesic(n0) * 0.26 * cut0 + geodesic(n1) * 0.12 * cut1);
    }
    float h1 = b0 * b0 - roro + 0.49;
    if (h1 > 0.0) {
        vec3 w = ro + rd * (-b0 - sqrt(h1));
        vec3 q = rotY(-spin * 1.6) * normalize(w);
        float az = atan(q.z, q.x);
        float helix = 1.0 - smoothstep(0.0, 0.05, abs(sin(az * 3.0 + q.y * 7.0 + t * 0.25)));
        light += ICE * helix * 0.22 * (0.4 + 0.6 * pow(1.0 - abs(dot(normalize(w), -rd)), 1.2));
    }
    float h2 = b0 * b0 - roro + 0.36;
    if (h2 > 0.0) {
        vec3 w = ro + rd * (-b0 - sqrt(h2));
        vec3 q = rotY(spin * 0.6) * normalize(w);
        light += ICE * dust(q) * 0.7;
    }
    float h3 = b0 * b0 - roro + 0.8;
    if (h3 > 0.0) {
        vec3 w = ro + rd * (-b0 - sqrt(h3));
        light += CYAN * dust(rotY(-spin * 0.4) * normalize(w) + 3.0) * 0.45;
    }
    float h4 = b0 * b0 - roro + 0.1764;
    if (h4 > 0.0) {
        vec3 w = ro + rd * (-b0 - sqrt(h4));
        vec3 q = rotY(spin * 2.2) * normalize(w);
        light += ICE * geodesic(q) * 0.22 * pow(1.0 - abs(dot(normalize(w), -rd)), 0.8);
    }
    float h5 = b0 * b0 - roro + 0.0225;
    if (h5 > 0.0) {
        vec3 w = ro + rd * (-b0 - sqrt(h5));
        vec3 q = rotY(spin * 3.0) * normalize(w);
        light += ICE * (0.18 + geodesic(q * 1.0) * 0.6);
    }
    float closest = length(cross(rd, -ro));
    light += ICE * exp(-closest * closest * 90.0) * 0.38 + CYAN * exp(-closest * closest * 3.5) * 0.02;

    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float a = 1.9 + 0.32 * fi;
        float e = 0.04 + 0.075 * fract(fi * 0.618);
        float b = a * sqrt(1.0 - e * e);
        float tilt = 0.07 * sin(fi * 2.1) + (0.12 + 0.015 * fi) * sin((0.13 + 0.041 * fi) * t + 1.3 * fi) + (0.06 + 0.01 * fi) * sin((0.071 + 0.059 * fi) * t + 2.1 * fi);
        float node = 0.62 * fi + (mod(fi, 2.0) < 1.0 ? 1.0 : -1.0) * (0.02 + 0.006 * mod(fi, 4.0)) * t;
        mat3 plane = rotY(node) * rotX(tilt);
        float mean = fi * 0.7854 + TAU / (42.0 * pow(a / 1.9, 1.5)) * t;
        float E = mean + e * sin(mean);
        E -= (E - e * sin(E) - mean) / (1.0 - e * cos(E));
        E -= (E - e * sin(E) - mean) / (1.0 - e * cos(E));
        vec3 pos = plane * vec3(a * (cos(E) - e), 0.0, -b * sin(E));

        vec3 normal = plane * vec3(0.0, 1.0, 0.0);
        float hit = -dot(ro, normal) / dot(rd, normal);
        if (hit > 0.0) {
            vec3 q = (ro + rd * hit) * plane;
            vec2 ell = vec2((q.x + a * e) / a, q.z / b);
            float line = exp(-pow((length(ell) - 1.0) * a / 0.013, 2.0));
            float behind = mod(E - atan(-ell.y, ell.x), TAU);
            light += CYAN * line * (0.07 + exp(-behind * 4.5) * 0.7);
        }

        float miss = length(cross(rd, pos - ro));
        if (miss < 0.34) {
            vec3 fwdL = normalize(-pos);
            vec3 rgt = normalize(cross(vec3(0.0, 1.0, 0.0), fwdL));
            vec3 upL = cross(fwdL, rgt);
            float t0 = dot(pos - ro, rd) - 0.32;
            float glow = 0.0;
            for (int k = 0; k < 14; k++) {
                vec3 q = ro + rd * (t0 + float(k) * 0.046) - pos;
                float d = model(i, vec3(dot(q, rgt), dot(q, upL), dot(q, fwdL)));
                glow += exp(-abs(d) * 55.0) * 0.16 + step(d, 0.0) * 0.018;
            }
            light += mix(CYAN, ICE, 0.55) * glow + CYAN * exp(-miss * miss * 90.0) * 0.1;
        }
    }
    float alpha = clamp(max(light.r, max(light.g, light.b)), 0.0, 0.95);
    gl_FragColor = vec4(min(light, vec3(alpha)), alpha);
}
