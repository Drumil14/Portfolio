/* ------------------------------------------------------------------ *
 *  GLSL for the GPU fluid simulation (Navier–Stokes, ping-pong FBOs)
 *  plus a bespoke display/composite pass that reveals a restrained
 *  champagne / copper / silver metallic through the typography.
 *  Shaders are GLSL ES 1.00 (run in both WebGL1 & WebGL2 contexts).
 * ------------------------------------------------------------------ */

export const baseVertex = /* glsl */ `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = uv;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

export const clearShader = /* glsl */ `
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () {
  gl_FragColor = value * texture2D(uTexture, vUv);
}`;

export const splatShader = /* glsl */ `
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}`;

export const advectionShader = /* glsl */ `
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform vec2 dyeTexelSize;
uniform float dt;
uniform float dissipation;

vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
  vec2 st = uv / tsize - 0.5;
  vec2 iuv = floor(st);
  vec2 fuv = fract(st);
  vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
  vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
  vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
  vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
  return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}

void main () {
  #ifdef MANUAL_FILTERING
    vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
    vec4 result = bilerp(uSource, coord, dyeTexelSize);
  #else
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, coord);
  #endif
  float decay = 1.0 + dissipation * dt;
  gl_FragColor = result / decay;
}`;

export const divergenceShader = /* glsl */ `
precision mediump float;
precision mediump sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

export const curlShader = /* glsl */ `
precision mediump float;
precision mediump sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

export const vorticityShader = /* glsl */ `
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
}`;

export const pressureShader = /* glsl */ `
precision mediump float;
precision mediump sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

export const gradientSubtractShader = /* glsl */ `
precision mediump float;
precision mediump sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}`;

/* ---- display: composite background + ink + metallic-over-type ---- */
export const displayVertex = /* glsl */ `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main () {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

export const displayShader = /* glsl */ `
precision highp float;
precision highp sampler2D;
varying vec2 vUv;

uniform sampler2D uDye;       // ink density (.r)
uniform sampler2D uVelocity;  // velocity field
uniform sampler2D uText;      // display-type coverage (.a)
uniform vec2 uResolution;

uniform vec3 uBg;        // ivory background
uniform vec3 uInkText;   // near-black type
uniform vec3 uFluidInk;  // neutral dark ink
uniform vec3 uChampagne;
uniform vec3 uSilver;

uniform float uDisplace;      // velocity -> pixel refraction scale
uniform float uMaxDisp;       // hard clamp on glyph displacement (px)
uniform float uMetal;         // chrome reveal strength inside the type
uniform float uInkOpacity;    // max opacity of the translucent ink veil
uniform float uTextStrength;  // entrance handoff 0..1

void main () {
  vec2 uv = vUv;
  vec2 texel = 1.0 / uResolution;

  vec2 vel = texture2D(uVelocity, uv).xy;
  float speed = length(vel);
  float d = texture2D(uDye, uv).r;

  /* Contrast-curved ink body mapped to the dye's ACTUAL density range: a small
     dead-zone kills diffuse haze (no muddy gray cloud), then it ramps to full
     across the band real strokes reach. Presence from DEFINITION, not flooding. */
  float core = smoothstep(0.015, 0.22, d);

  /* Liquid contour from the dye-field gradient — lights the flowing edges so
     the ink reads as ink dispersing in water (recognisable contours). */
  vec2 g = 2.0 * texel;
  float gx = texture2D(uDye, uv + vec2(g.x, 0.0)).r - texture2D(uDye, uv - vec2(g.x, 0.0)).r;
  float gyd = texture2D(uDye, uv + vec2(0.0, g.y)).r - texture2D(uDye, uv - vec2(0.0, g.y)).r;
  float contour = clamp(length(vec2(gx, gyd)) * 11.0, 0.0, 1.0);

  /* ---- flat ivory background (no procedural noise) ---- */
  vec3 col = uBg;

  /* ---- type: a thin layer of moving liquid glass over SHARP typography ----
     Displacement is magnitude-clamped and masked by local ink coverage, so the
     glyphs refract only where the fluid actually sits and snap back to perfectly
     crisp (uv offset -> 0) the instant the ink clears. No blur taps: a single
     linear tap preserves the texture's antialiasing. */
  vec2 dispPx = vel * uDisplace;
  float dl = length(dispPx);
  dispPx = dl > uMaxDisp ? dispPx * (uMaxDisp / dl) : dispPx;
  vec2 disp = dispPx * texel * core;
  float t = texture2D(uText, uv + disp).a;

  /* metallic reveal inside the type where the ink crosses it — the payoff:
     silver + champagne banding (Vandana-style), clearly visible but confined
     to the ink's footprint so untouched type stays pure near-black. */
  float gy = fract(uv.y * 3.5 + disp.y * 7.0 + speed * 0.2);
  vec3 chrome = uInkText;
  chrome = mix(chrome, uSilver, smoothstep(0.12, 0.48, gy));
  chrome = mix(chrome, uChampagne, smoothstep(0.52, 0.86, gy));
  chrome = mix(chrome, uInkText, smoothstep(0.92, 1.0, gy));
  float metal = clamp(core * uMetal + contour * 0.35, 0.0, 1.0);
  vec3 typeCol = mix(uInkText, chrome, metal);
  col = mix(col, typeCol, t * uTextStrength);

  /* ---- ink veil: defined translucent charcoal with silver flowing rims and a
     champagne whisper. Opacity is driven by the DEFINED core (+ contour), never
     by a flat haze term, so it stays ink-in-water rather than a gray cloud. ---- */
  vec3 inkCol = mix(uFluidInk, uInkText, core * 0.35);           // dense cores deepen
  inkCol = mix(inkCol, uSilver, contour * (0.4 + smoothstep(0.0, 0.6, speed) * 0.35));
  inkCol = mix(inkCol, uChampagne, contour * 0.2);
  float inkA = (core * 0.85 + contour * 0.2) * uInkOpacity * (1.0 - t * 0.4);
  col = mix(col, inkCol, clamp(inkA, 0.0, 0.8));

  gl_FragColor = vec4(col, 1.0);
}`;
