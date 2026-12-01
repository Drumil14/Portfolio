/**
 * Draw a single line of DOM text into the glass scene canvas, matching the
 * element's computed font so the refracted copy lines up with the layout. The
 * scene canvas is pre-scaled by devicePixelRatio, so draw in CSS pixels using
 * the element's getBoundingClientRect (which includes any live transform).
 */
export function drawGlassTextEl(
  ctx: CanvasRenderingContext2D,
  el: HTMLElement,
  text: string,
  alpha = 1
): void {
  if (alpha <= 0.01 || !text) return;
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const fontSize = parseFloat(cs.fontSize);
  const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing);
  ctx.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls}px`;
  }
  const m = ctx.measureText(text);
  const ascent = m.fontBoundingBoxAscent || fontSize * 0.74;
  const descent = m.fontBoundingBoxDescent || fontSize * 0.2;
  const baselineY = rect.top + (rect.height - (ascent + descent)) / 2 + ascent;
  ctx.globalAlpha = alpha;
  ctx.fillText(text, rect.left, baselineY);
  ctx.globalAlpha = 1;
}
