export type RGB = [number, number, number];

/** Pre-rendered soft glow dot, drawn with drawImage — much cheaper than shadowBlur. */
export function makeGlowSprite([r, g, b]: RGB, size = 64): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const h = size / 2;
  const grad = ctx.createRadialGradient(h, h, 0, h, h, h);
  const lift = (v: number) => Math.round(v + (255 - v) * 0.6);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.1, `rgba(${lift(r)},${lift(g)},${lift(b)},1)`);
  grad.addColorStop(0.28, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(0.6, `rgba(${r},${g},${b},0.12)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
