export type RGB = [number, number, number];

/** Pink-first palette shared by every canvas effect. */
export const PALETTE = {
  pink: [255, 120, 178] as RGB,
  blush: [255, 194, 222] as RGB,
  white: [255, 244, 250] as RGB,
  lilac: [214, 150, 255] as RGB,
  peach: [255, 208, 170] as RGB,
  raspberry: [255, 70, 140] as RGB,
};

const lift = (v: number, k = 0.6) => Math.round(v + (255 - v) * k);

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")] as const;
}

/** Soft glowing dot, drawn with drawImage — much cheaper than shadowBlur every frame. */
export function makeGlowSprite([r, g, b]: RGB, size = 64): HTMLCanvasElement {
  const [c, ctx] = canvas(size);
  if (!ctx) return c;
  const h = size / 2;
  const grad = ctx.createRadialGradient(h, h, 0, h, h, h);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.1, `rgba(${lift(r)},${lift(g)},${lift(b)},1)`);
  grad.addColorStop(0.28, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(0.6, `rgba(${r},${g},${b},0.12)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/** Four-pointed twinkle star with a halo — the classic "lấp lánh" glint. */
export function makeGlintSprite([r, g, b]: RGB, size = 64): HTMLCanvasElement {
  const [c, ctx] = canvas(size);
  if (!ctx) return c;
  const h = size / 2;
  const halo = ctx.createRadialGradient(h, h, 0, h, h, h * 0.55);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const R = h * 0.95;
  const k = R * 0.13;
  ctx.beginPath();
  ctx.moveTo(h, h - R);
  ctx.quadraticCurveTo(h + k, h - k, h + R, h);
  ctx.quadraticCurveTo(h + k, h + k, h, h + R);
  ctx.quadraticCurveTo(h - k, h + k, h - R, h);
  ctx.quadraticCurveTo(h - k, h - k, h, h - R);
  const core = ctx.createRadialGradient(h, h, 0, h, h, R);
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.35, `rgb(${lift(r, 0.5)},${lift(g, 0.5)},${lift(b, 0.5)})`);
  core.addColorStop(1, `rgba(${r},${g},${b},0.2)`);
  ctx.fillStyle = core;
  ctx.fill();
  return c;
}

/** Glowing heart. */
export function makeHeartSprite([r, g, b]: RGB, size = 64): HTMLCanvasElement {
  const [c, ctx] = canvas(size);
  if (!ctx) return c;
  const h = size / 2;
  const s = size * 0.3;
  ctx.shadowColor = `rgba(${r},${g},${b},0.9)`;
  ctx.shadowBlur = size * 0.16;
  ctx.beginPath();
  ctx.moveTo(h, h + s * 0.95);
  ctx.bezierCurveTo(h - s * 1.55, h - s * 0.05, h - s * 0.75, h - s * 1.35, h, h - s * 0.55);
  ctx.bezierCurveTo(h + s * 0.75, h - s * 1.35, h + s * 1.55, h - s * 0.05, h, h + s * 0.95);
  const fill = ctx.createLinearGradient(0, h - s, 0, h + s);
  fill.addColorStop(0, `rgb(${lift(r, 0.45)},${lift(g, 0.45)},${lift(b, 0.45)})`);
  fill.addColorStop(1, `rgb(${r},${g},${b})`);
  ctx.fillStyle = fill;
  ctx.fill();
  return c;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Small deterministic PRNG, so decorative layouts render the same on server and client. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
