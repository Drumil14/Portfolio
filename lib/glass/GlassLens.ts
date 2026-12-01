/*
 * GlassLens — a localized, premium liquid-glass refraction lens (WebGL2).
 *
 * This is OUR own small shader (no fluid solver): it renders a crisp "scene"
 * texture (ivory + typography) 1:1, and inside a cursor-following lens it
 * refracts/magnifies that scene with soft specular highlights, a thin internal
 * rim reflection and restrained chromatic separation. Type stays crisp because
 * the scene is a full-resolution texture sampled with a single linear tap.
 *
 * Three lens shapes (variant): 0 circular lens, 1 soft organic field, 2 ribbon.
 */

export interface GlassSettings {
  variant: number; // 0 = circular lens, 1 = organic field, 2 = ribbon/wave
  radius: number; // lens size, fraction of viewport height
  refract: number; // edge refraction strength (uv)
  magnify: number; // central magnification (>1 zooms in)
  chroma: number; // chromatic separation at the rim
  highlight: number; // specular + rim-reflection strength
  edge: number; // edge falloff softness (uv)
  easing: number; // cursor follow easing (0..1 per frame)
}

const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uScene;
uniform vec2 uMouse;      // eased cursor, uv (y up)
uniform float uAspect;    // w / h
uniform float uTime;
uniform int uVariant;
uniform float uRadius;
uniform float uRefract;
uniform float uMagnify;
uniform float uChroma;
uniform float uHighlight;
uniform float uEdge;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec3 scene = texture(uScene, vUv).rgb;

  // aspect-corrected offset from the lens centre (round in screen space)
  vec2 p = vUv - uMouse;
  p.x *= uAspect;

  float t;        // 0 centre .. 1 rim
  float mask;     // 1 inside .. 0 outside (soft edge)
  vec2 dir;       // outward refraction direction (aspect space)

  if (uVariant == 2) {
    // thin refractive ribbon / wave riding the cursor height
    float wave = 0.016 * sin(vUv.x * 16.0 + uTime * 1.1)
               + 0.008 * sin(vUv.x * 37.0 - uTime * 0.7);
    float band = abs(p.y + wave);
    float r = max(uRadius * 0.42, 1e-3);
    t = clamp(band / r, 0.0, 1.0);
    mask = smoothstep(r, r - uEdge, band);
    dir = vec2(0.0, p.y + wave >= 0.0 ? 1.0 : -1.0);
  } else {
    float dist = length(p);
    float r = max(uRadius, 1e-3);
    if (uVariant == 1) {
      // soft organic field: gently wobble the boundary with low-freq noise
      float w = noise(vUv * 3.5 + uTime * 0.18) + noise(vUv * 7.0 - uTime * 0.13);
      r *= 1.0 + 0.20 * (w * 0.5 - 0.5);
      dist += (noise(vUv * 5.0 + uTime * 0.22) - 0.5) * uRadius * 0.22;
    }
    t = clamp(dist / r, 0.0, 1.0);
    mask = smoothstep(r, r - uEdge, dist);
    dir = dist > 1e-4 ? p / dist : vec2(0.0);
  }

  // rim-weighted refraction profile (flat at centre, bends toward the edge)
  float rim = smoothstep(0.30, 1.0, t) * mask;
  vec2 dirUv = vec2(dir.x / uAspect, dir.y); // back to uv space

  // central magnification + outward edge refraction
  vec2 magUv = mix(vUv, uMouse + (vUv - uMouse) / uMagnify, mask);
  vec2 refrUv = magUv + dirUv * rim * uRefract;

  // restrained chromatic separation, only near the rim
  float ca = uChroma * rim;
  vec3 refr;
  refr.r = texture(uScene, refrUv + dirUv * ca).r;
  refr.g = texture(uScene, refrUv).g;
  refr.b = texture(uScene, refrUv - dirUv * ca).b;

  vec3 col = mix(scene, refr, mask);

  // specular highlight from a soft top-left light over the lens "dome"
  vec3 n = normalize(vec3(dir * t, sqrt(max(1.0 - t * t, 0.0))));
  vec3 L = normalize(vec3(-0.35, 0.55, 0.78));
  float spec = pow(max(dot(n, L), 0.0), 40.0) * mask * uHighlight;

  // thin internal rim reflection
  float ring = smoothstep(0.68, 0.98, t) * (1.0 - smoothstep(0.98, 1.0, t)) * mask;

  col += spec;
  col += ring * 0.06 * uHighlight;

  outColor = vec4(col, 1.0);
}`;

export class GlassLens {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private tex: WebGLTexture;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private getScene: () => HTMLCanvasElement | null;
  private getSettings: () => GlassSettings;
  private raf = 0;
  private disposed = false;
  private start = performance.now();
  private lastV: string | null = null;

  // eased + target cursor, in uv (y up). Start OFF-SCREEN so the lens is absent
  // until the first real pointer move (then it snaps to the cursor, no sweep).
  private mouse = { x: -1, y: -1, tx: -1, ty: -1, seen: false };

  constructor(
    canvas: HTMLCanvasElement,
    opts: { scene: () => HTMLCanvasElement | null; settings: () => GlassSettings }
  ) {
    this.canvas = canvas;
    this.getScene = opts.scene;
    this.getSettings = opts.settings;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;

    this.program = this.build(VERT, FRAG);
    gl.useProgram(this.program);
    const count = gl.getProgramParameter(this.program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(this.program, i);
      if (info) this.u[info.name] = gl.getUniformLocation(this.program, info.name);
    }

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.program, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([239, 238, 234, 255]));

    window.addEventListener("pointermove", this.onMove, { passive: true });
    this.raf = requestAnimationFrame(this.loop);
  }

  private build(vs: string, fs: string): WebGLProgram {
    const gl = this.gl;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(s) || "shader compile error");
      }
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || "program link error");
    }
    return p;
  }

  private onMove = (e: PointerEvent) => {
    // Full-viewport overlay: map against the viewport, not the element box.
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!w || !h) return;
    this.mouse.tx = e.clientX / w;
    this.mouse.ty = 1 - e.clientY / h;
    if (!this.mouse.seen) {
      this.mouse.x = this.mouse.tx;
      this.mouse.y = this.mouse.ty;
      this.mouse.seen = true;
    }
  };

  private fit() {
    // Size off the viewport, never the element — a full-viewport overlay always
    // matches window dimensions, and reading clientWidth could feed back into
    // the drawing-buffer size if CSS hasn't constrained the canvas yet.
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * ratio));
    const h = Math.max(1, Math.floor(window.innerHeight * ratio));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private uploadScene() {
    const scene = this.getScene();
    if (!scene || !scene.width || !scene.height) return;
    const v = scene.dataset ? scene.dataset.v || "0" : "0";
    if (v === this.lastV) return;
    this.lastV = v;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  private loop = () => {
    if (this.disposed) return;
    const gl = this.gl;
    const s = this.getSettings();

    this.fit();
    this.uploadScene();

    const e = Math.min(Math.max(s.easing, 0.02), 1);
    this.mouse.x += (this.mouse.tx - this.mouse.x) * e;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * e;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(this.u.uScene, 0);
    gl.uniform2f(this.u.uMouse, this.mouse.x, this.mouse.y);
    gl.uniform1f(this.u.uAspect, this.canvas.width / this.canvas.height);
    gl.uniform1f(this.u.uTime, (performance.now() - this.start) / 1000);
    gl.uniform1i(this.u.uVariant, s.variant | 0);
    gl.uniform1f(this.u.uRadius, s.radius);
    gl.uniform1f(this.u.uRefract, s.refract);
    gl.uniform1f(this.u.uMagnify, Math.max(1, s.magnify));
    gl.uniform1f(this.u.uChroma, s.chroma);
    gl.uniform1f(this.u.uHighlight, s.highlight);
    gl.uniform1f(this.u.uEdge, Math.max(0.001, s.edge));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    this.raf = requestAnimationFrame(this.loop);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("pointermove", this.onMove);
    const gl = this.gl;
    gl.deleteTexture(this.tex);
    gl.deleteProgram(this.program);
  }
}
