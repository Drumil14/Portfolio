import {
  Renderer,
  Program,
  Mesh,
  Geometry,
  RenderTarget,
  Texture,
  Vec2,
} from "ogl";
import * as S from "./shaders";

type RGB = [number, number, number];

export interface FluidPalette {
  bg: RGB;
  inkText: RGB;
  fluidInk: RGB;
  champagne: RGB;
  copper: RGB;
  silver: RGB;
}

export interface FluidQuality {
  simRes: number;
  dyeRes: number;
  pressureIterations: number;
  dpr: number;
}

interface DoubleFBO {
  read: RenderTarget;
  write: RenderTarget;
  swap: () => void;
}

const srgb = (c: RGB): RGB => [c[0] / 255, c[1] / 255, c[2] / 255];

export class FluidSimulation {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private gl: Renderer["gl"];
  private triangle: Geometry;

  private velocity!: DoubleFBO;
  private density!: DoubleFBO;
  private divergence!: RenderTarget;
  private curl!: RenderTarget;
  private pressure!: DoubleFBO;

  private clearP!: Mesh;
  private splatP!: Mesh;
  private advectionP!: Mesh;
  private divergenceP!: Mesh;
  private curlP!: Mesh;
  private vorticityP!: Mesh;
  private pressureP!: Mesh;
  private gradientP!: Mesh;
  private displayP!: Mesh;

  private textTexture: Texture;

  private quality: FluidQuality;
  private palette: FluidPalette;

  // tunables
  // Tuned for a thin, contoured ink trail that keeps evolving briefly then
  // fades cleanly — narrow splats, restrained vorticity, no explosive force.
  private velocityDissipation = 1.4;
  private densityDissipation = 0.95;
  private pressureDissipation = 0.8;
  private curlStrength = 6.5;
  private splatRadius = 0.001;
  private splatForce = 460;

  private supportLinearFiltering = true;
  private lost = false;
  private onLost?: () => void;

  private simTexel = new Vec2();
  private dyeTexel = new Vec2();
  private time = 0;

  constructor(
    canvas: HTMLCanvasElement,
    opts: {
      quality: FluidQuality;
      palette: FluidPalette;
      onContextLost?: () => void;
    }
  ) {
    this.canvas = canvas;
    this.quality = opts.quality;
    this.palette = opts.palette;
    this.onLost = opts.onContextLost;

    this.renderer = new Renderer({
      canvas,
      alpha: false,
      antialias: false,
      dpr: opts.quality.dpr,
      powerPreference: "high-performance",
    });
    this.gl = this.renderer.gl;
    this.applySize();
    const bg = srgb(this.palette.bg);
    this.gl.clearColor(bg[0], bg[1], bg[2], 1);

    // Half-float linear filtering: core in WebGL2, extension-gated in WebGL1.
    const isGL2 = (this.renderer as unknown as { isWebgl2: boolean }).isWebgl2;
    if (!isGL2) {
      this.supportLinearFiltering =
        !!this.gl.getExtension("OES_texture_half_float_linear");
    }

    this.triangle = new Geometry(this.gl, {
      position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
      uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) },
    });

    this.textTexture = new Texture(this.gl, {
      image: new Uint8Array([0, 0, 0, 0]),
      width: 1,
      height: 1,
      generateMipmaps: false,
      minFilter: this.gl.LINEAR,
      magFilter: this.gl.LINEAR,
    });

    this.buildPrograms();
    this.initFramebuffers();

    canvas.addEventListener("webglcontextlost", this.handleContextLost, false);
    canvas.addEventListener(
      "webglcontextrestored",
      this.handleContextRestored,
      false
    );
  }

  /* ----------------------------- setup ----------------------------- */

  private fboOptions() {
    const gl = this.gl as WebGL2RenderingContext;
    const isGL2 = (this.renderer as unknown as { isWebgl2: boolean }).isWebgl2;
    const filter = this.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    return {
      type: isGL2 ? gl.HALF_FLOAT : gl.getExtension("OES_texture_half_float")!.HALF_FLOAT_OES,
      format: gl.RGBA,
      internalFormat: isGL2 ? gl.RGBA16F : gl.RGBA,
      minFilter: filter,
      magFilter: filter,
      depth: false,
    };
  }

  private createDoubleFBO(width: number, height: number): DoubleFBO {
    const options = { width, height, ...this.fboOptions() };
    const fbo: DoubleFBO = {
      read: new RenderTarget(this.gl, options),
      write: new RenderTarget(this.gl, options),
      swap: () => {
        const t = fbo.read;
        fbo.read = fbo.write;
        fbo.write = t;
      },
    };
    return fbo;
  }

  private initFramebuffers() {
    const { simRes, dyeRes } = this.quality;
    const aspect = this.canvas.clientWidth / this.canvas.clientHeight || 1;

    const simW = Math.round(simRes * (aspect > 1 ? aspect : 1));
    const simH = Math.round(simRes * (aspect > 1 ? 1 : 1 / aspect));
    const dyeW = Math.round(dyeRes * (aspect > 1 ? aspect : 1));
    const dyeH = Math.round(dyeRes * (aspect > 1 ? 1 : 1 / aspect));

    this.simTexel.set(1 / simW, 1 / simH);
    this.dyeTexel.set(1 / dyeW, 1 / dyeH);

    this.velocity = this.createDoubleFBO(simW, simH);
    this.density = this.createDoubleFBO(dyeW, dyeH);
    const simOpts = { width: simW, height: simH, ...this.fboOptions() };
    this.divergence = new RenderTarget(this.gl, simOpts);
    this.curl = new RenderTarget(this.gl, simOpts);
    this.pressure = this.createDoubleFBO(simW, simH);
  }

  private program(fragment: string, uniforms: Record<string, unknown>, vertex = S.baseVertex) {
    return new Mesh(this.gl, {
      geometry: this.triangle,
      program: new Program(this.gl, {
        vertex,
        fragment,
        uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    });
  }

  private buildPrograms() {
    const texelSize = { value: this.simTexel };

    this.clearP = this.program(S.clearShader, {
      uTexture: { value: null },
      value: { value: this.pressureDissipation },
      texelSize,
    });

    this.splatP = this.program(S.splatShader, {
      uTarget: { value: null },
      aspectRatio: { value: 1 },
      color: { value: [0, 0, 0] },
      point: { value: new Vec2() },
      radius: { value: this.splatRadius },
      texelSize,
    });

    const advectionFragment = this.supportLinearFiltering
      ? S.advectionShader
      : "#define MANUAL_FILTERING\n" + S.advectionShader;

    this.advectionP = this.program(advectionFragment, {
      uVelocity: { value: null },
      uSource: { value: null },
      texelSize: { value: this.simTexel },
      dyeTexelSize: { value: this.dyeTexel },
      dt: { value: 0.016 },
      dissipation: { value: 1 },
    });

    this.divergenceP = this.program(S.divergenceShader, {
      uVelocity: { value: null },
      texelSize,
    });
    this.curlP = this.program(S.curlShader, {
      uVelocity: { value: null },
      texelSize,
    });
    this.vorticityP = this.program(S.vorticityShader, {
      uVelocity: { value: null },
      uCurl: { value: null },
      curl: { value: this.curlStrength },
      dt: { value: 0.016 },
      texelSize,
    });
    this.pressureP = this.program(S.pressureShader, {
      uPressure: { value: null },
      uDivergence: { value: null },
      texelSize,
    });
    this.gradientP = this.program(S.gradientSubtractShader, {
      uPressure: { value: null },
      uVelocity: { value: null },
      texelSize,
    });

    const p = this.palette;
    this.displayP = this.program(
      S.displayShader,
      {
        uDye: { value: null },
        uVelocity: { value: null },
        uText: { value: this.textTexture },
        uResolution: { value: new Vec2(1, 1) },
        uBg: { value: srgb(p.bg) },
        uInkText: { value: srgb(p.inkText) },
        uFluidInk: { value: srgb(p.fluidInk) },
        uChampagne: { value: srgb(p.champagne) },
        uSilver: { value: srgb(p.silver) },
        uDisplace: { value: 2.5 },
        uMaxDisp: { value: 5.0 },
        uMetal: { value: 1.0 },
        uInkOpacity: { value: 0.34 },
        uTextStrength: { value: 1.0 },
      },
      S.displayVertex
    );
  }

  /* --------------------------- public API --------------------------- */

  setTextImage(image: HTMLCanvasElement) {
    this.textTexture.image = image;
    this.textTexture.needsUpdate = true;
  }

  setTextStrength(v: number) {
    (this.displayP.program.uniforms.uTextStrength as { value: number }).value = v;
  }

  /**
   * Sizes the drawing buffer to the canvas's CSS box. OGL's setSize writes
   * inline px width/height onto the canvas, which would clobber our `width:100%`
   * rule, so we re-assert the fluid CSS sizing immediately afterwards.
   */
  private applySize() {
    const c = this.canvas;
    c.style.width = "100%";
    c.style.height = "100%";
    const w = c.clientWidth || c.parentElement?.clientWidth || window.innerWidth;
    const h = c.clientHeight || c.parentElement?.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    c.style.width = "100%";
    c.style.height = "100%";
  }

  resize(quality?: Partial<FluidQuality>) {
    if (this.lost) return;
    if (quality) Object.assign(this.quality, quality);
    this.applySize();
    this.initFramebuffers();
  }

  /** x,y in CSS pixels (top-left origin); dx,dy pointer delta in CSS px. */
  splat(x: number, y: number, dx: number, dy: number, amount: number) {
    if (this.lost) return;
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    const px = x / w;
    const py = 1 - y / h;
    const aspect = w / h;

    const velColor = [
      (dx / w) * this.splatForce,
      (-dy / h) * this.splatForce,
      0,
    ];

    const sp = this.splatP.program.uniforms;
    (sp.aspectRatio as { value: number }).value = aspect;
    (sp.radius as { value: number }).value = this.splatRadius;
    (sp.point as { value: Vec2 }).value.set(px, py);

    // velocity
    (sp.uTarget as { value: unknown }).value = this.velocity.read.texture;
    (sp.color as { value: number[] }).value = velColor;
    this.renderer.render({ scene: this.splatP, target: this.velocity.write, clear: false });
    this.velocity.swap();

    // dye (grayscale ink density)
    (sp.uTarget as { value: unknown }).value = this.density.read.texture;
    (sp.color as { value: number[] }).value = [amount, amount, amount];
    this.renderer.render({ scene: this.splatP, target: this.density.write, clear: false });
    this.density.swap();
  }

  update(dt: number) {
    if (this.lost) return;
    const clamped = Math.min(dt, 0.0166);
    this.time += clamped;

    const render = (scene: Mesh, target: RenderTarget | null) =>
      this.renderer.render({ scene, target: target ?? undefined, clear: false });

    // curl
    (this.curlP.program.uniforms.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    render(this.curlP, this.curl);

    // vorticity confinement
    const vo = this.vorticityP.program.uniforms;
    (vo.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    (vo.uCurl as { value: unknown }).value = this.curl.texture;
    (vo.dt as { value: number }).value = clamped;
    render(this.vorticityP, this.velocity.write);
    this.velocity.swap();

    // divergence
    (this.divergenceP.program.uniforms.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    render(this.divergenceP, this.divergence);

    // clear pressure
    const cl = this.clearP.program.uniforms;
    (cl.uTexture as { value: unknown }).value = this.pressure.read.texture;
    (cl.value as { value: number }).value = this.pressureDissipation;
    render(this.clearP, this.pressure.write);
    this.pressure.swap();

    // pressure solve
    const pr = this.pressureP.program.uniforms;
    (pr.uDivergence as { value: unknown }).value = this.divergence.texture;
    for (let i = 0; i < this.quality.pressureIterations; i++) {
      (pr.uPressure as { value: unknown }).value = this.pressure.read.texture;
      render(this.pressureP, this.pressure.write);
      this.pressure.swap();
    }

    // gradient subtract
    const gr = this.gradientP.program.uniforms;
    (gr.uPressure as { value: unknown }).value = this.pressure.read.texture;
    (gr.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    render(this.gradientP, this.velocity.write);
    this.velocity.swap();

    // advect velocity
    const ad = this.advectionP.program.uniforms;
    (ad.texelSize as { value: Vec2 }).value = this.simTexel;
    (ad.dt as { value: number }).value = clamped;
    (ad.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    (ad.uSource as { value: unknown }).value = this.velocity.read.texture;
    (ad.dyeTexelSize as { value: Vec2 }).value = this.simTexel;
    (ad.dissipation as { value: number }).value = this.velocityDissipation;
    render(this.advectionP, this.velocity.write);
    this.velocity.swap();

    // advect dye
    (ad.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    (ad.uSource as { value: unknown }).value = this.density.read.texture;
    (ad.dyeTexelSize as { value: Vec2 }).value = this.dyeTexel;
    (ad.dissipation as { value: number }).value = this.densityDissipation;
    render(this.advectionP, this.density.write);
    this.density.swap();

    // display composite to screen
    const d = this.displayP.program.uniforms;
    (d.uDye as { value: unknown }).value = this.density.read.texture;
    (d.uVelocity as { value: unknown }).value = this.velocity.read.texture;
    (d.uResolution as { value: Vec2 }).value.set(
      this.renderer.width,
      this.renderer.height
    );
    this.renderer.render({ scene: this.displayP, target: undefined });
  }

  /* ------------------------- context loss -------------------------- */

  private handleContextLost = (e: Event) => {
    // Recoverable by default: pause and wait for the browser to restore.
    e.preventDefault();
    this.lost = true;
  };

  private handleContextRestored = () => {
    this.buildPrograms();
    this.initFramebuffers();
    this.lost = false;
  };

  /** Report a genuinely unrecoverable context (used by the host for fallback). */
  onContextLost(cb: () => void) {
    this.onLost = cb;
  }

  dispose() {
    this.lost = true;
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener(
      "webglcontextrestored",
      this.handleContextRestored
    );
    // Intentionally does NOT force WEBGL_lose_context: doing so dispatches an
    // async contextlost event that a subsequently-mounted instance on the same
    // canvas would wrongly receive. GC reclaims the context.
  }
}
