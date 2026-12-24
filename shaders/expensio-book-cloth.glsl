precision highp float;

/** @resolution */
uniform vec2 u_resolution;

/**
 * @label Cloth
 * @color
 * @default #D8D2C4
 */
uniform vec3 u_color;

/**
 * @label Thread Size
 * @default 3
 * @range 1.5, 12
 */
uniform float u_thread;

/**
 * @label Contrast
 * @default 0.5
 * @range 0, 1
 */
uniform float u_contrast;

/**
 * @label Irregularity
 * @default 0.6
 * @range 0, 1
 */
uniform float u_irregular;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 p = gl_FragCoord.xy / u_thread;
  float slubX = noise(vec2(p.x * 0.12, floor(p.y))) * u_irregular;
  float slubY = noise(vec2(floor(p.x), p.y * 0.12) + 9.0) * u_irregular;
  float warp = sin((p.x + slubY) * 3.14159);
  float weft = sin((p.y + slubX) * 3.14159);
  float over = step(0.0, sin(floor(p.x) * 3.14159 + floor(p.y) * 3.14159));
  float thread = mix(abs(warp), abs(weft), over);
  float shade = (thread - 0.6) * 0.16 * u_contrast;
  shade += (noise(gl_FragCoord.xy / 90.0) - 0.5) * 0.05;
  gl_FragColor = vec4(u_color + shade, 1.0);
}
