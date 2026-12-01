/**
 * Serum field. A height field made by warping fractal noise with itself (twice), coloured with four
 * brand colours and lit like a glossy liquid: the surface normal comes from the screen-space slope of
 * the height (dFdx / dFdy), and one key light from the upper left adds a soft sheen.
 * The pointer pushes the liquid away from itself inside a Gaussian of radius ~0.35 panel heights.
 * Written by Chrollo.
 */
export const VERT = /* glsl */ `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec3 u_c4;
uniform vec2 u_pointer;   // in panel space, same units as p
uniform float u_push;     // 0..1, eased in and out as the pointer enters and leaves

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

// Gradient noise with a quintic fade, range about -0.7..0.7
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Four octaves, each turned 37 degrees so the grid never lines up
float fbm(vec2 p) {
  const mat2 R = mat2(0.80, 0.60, -0.60, 0.80);
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = R * p * 2.02;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time * 0.04;

  // Pointer: push the liquid away from the pointer, strongest at its centre
  vec2 d = p - u_pointer;
  float g = exp(-dot(d, d) / 0.12);
  p -= d * g * 0.32 * u_push;

  // Domain warp: q bends p, r bends it again, h is the final height
  vec2 q = vec2(fbm(p * 0.9 + vec2(0.0, t)), fbm(p * 0.9 + vec2(5.2, 1.3) - vec2(t * 0.8, 0.0)));
  vec2 r = vec2(fbm(p * 1.1 + 1.6 * q + vec2(1.7, 9.2) + t * 0.5), fbm(p * 1.1 + 1.6 * q + vec2(8.3, 2.8) - t * 0.4));
  float h = fbm(p * 0.8 + 1.8 * r);

  vec3 col = mix(u_c1, u_c2, smoothstep(-0.35, 0.45, h));
  col = mix(col, u_c3, smoothstep(0.1, 0.8, r.x + 0.25) * 0.85);
  col = mix(col, u_c4, smoothstep(0.25, 0.95, q.y + 0.3) * 0.75);

  // Light the height field like a glossy liquid
  float k = 90.0 / u_res.y * 6.0;
  vec3 n = normalize(vec3(-dFdx(h) / k, -dFdy(h) / k, 1.0));
  vec3 L = normalize(vec3(-0.55, 0.6, 0.6));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diffuse = 0.82 + 0.18 * dot(n, L);
  float sheen = pow(max(dot(n, H), 0.0), 28.0) * 0.28;
  col = col * diffuse + sheen;

  // Gentle vignette and moving grain so gradients never band
  col *= 1.0 - 0.18 * pow(length(uv - vec2(0.45, 0.6)), 2.0);
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(u_time) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.035;

  outColor = vec4(col, 1.0);
}
`;
