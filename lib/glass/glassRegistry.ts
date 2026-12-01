/*
 * Global liquid-glass layer registry.
 *
 * The single <GlobalGlass/> instance (mounted in the root layout) refracts a
 * "scene" composed of refractable layers. Any section registers what it wants
 * the lens to refract — typically its display typography — via a painter that
 * draws into the shared scene canvas (in CSS-pixel coordinates; the canvas is
 * pre-scaled by devicePixelRatio). This keeps ONE engine for the whole site and
 * lets sections contribute content without spinning up their own canvas.
 *
 * Painters should draw ONLY refractable display content (big type, graphics).
 * Crisp foreground UI (nav, body copy, buttons, links) must stay in the DOM
 * above the glass — it is not registered here.
 */

export type GlassPainter = (
  ctx: CanvasRenderingContext2D,
  viewportWidth: number,
  viewportHeight: number
) => void;

const layers = new Map<string, GlassPainter>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

/** Register a refractable layer. Returns an unregister function. */
export function registerGlassLayer(id: string, painter: GlassPainter): () => void {
  layers.set(id, painter);
  emit();
  return () => unregisterGlassLayer(id);
}

export function unregisterGlassLayer(id: string): void {
  if (layers.delete(id)) emit();
}

/** Signal that a layer's content changed and the scene must be repainted. */
export function markGlassDirty(): void {
  emit();
}

export function getGlassLayers(): GlassPainter[] {
  return [...layers.values()];
}

export function getGlassLayerCount(): number {
  return layers.size;
}

export function getGlassVersion(): number {
  return version;
}

/** Subscribe to any registry change (register / unregister / dirty). */
export function onGlassChange(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
