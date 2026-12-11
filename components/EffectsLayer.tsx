"use client";

import { useEffect, useRef } from "react";
import { onEffect, type BurstShape } from "@/lib/effects";
import { makeGlowSprite, type RGB } from "@/lib/glow";

const COLORS: RGB[] = [
  [255, 208, 120], // gold
  [255, 140, 170], // rose
  [255, 246, 222], // warm white
  [255, 88, 116], // berry
  [140, 228, 184], // mint pine
];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  sprite: HTMLCanvasElement;
  drag: number; // per-second velocity decay
  g: number; // gravity
  tw: number; // twinkle phase, 0 = none
};

type Rocket = { x: number; y: number; vx: number; vy: number; shape: BurstShape };

const GRAVITY = 300;
const MAX_PARTICLES = 2000;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Full-screen canvas for tap sparkles and the finale's heart fireworks. */
export default function EffectsLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = COLORS.map((c) => makeGlowSprite(c));
    const parts: Particle[] = [];
    const rockets: Rocket[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const add = (p: Omit<Particle, "max">) => {
      if (parts.length < MAX_PARTICLES) parts.push({ ...p, max: p.life });
    };

    const sparkle = (x: number, y: number) => {
      for (let i = 0; i < 12; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(40, 170);
        add({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: rand(0.45, 0.9),
          size: rand(8, 16),
          sprite: sprites[i % 3],
          drag: 3,
          g: 120,
          tw: rand(1, 6),
        });
      }
    };

    const burst = (x: number, y: number, shape: BurstShape) => {
      if (shape === "pop") {
        // small, quick ring for tapping a bauble
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2;
          const s = rand(90, 130);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.5, 0.8), size: rand(8, 12), sprite: sprites[i % 2 ? 0 : 2], drag: 3, g: 60, tw: rand(1, 6) });
        }
        return;
      }
      const R = Math.max(60, Math.min(130, Math.min(w, h) * 0.17));
      const drag = 2.4;
      // a bright flash at the centre
      add({ x, y, vx: 0, vy: 0, life: 0.3, size: R * 1.2, sprite: sprites[2], drag: 0, g: 0, tw: 0 });
      if (shape === "heart") {
        const sprite = sprites[Math.random() < 0.5 ? 1 : 3];
        const n = 84;
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2;
          const hx = 16 * Math.sin(t) ** 3;
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const k = (R * drag * rand(0.97, 1.03)) / 16;
          add({ x, y, vx: hx * k, vy: hy * k, life: rand(1.5, 1.9), size: rand(12, 17), sprite, drag, g: 35, tw: rand(1, 6) });
        }
        // a sprinkle of gold inside
        for (let i = 0; i < 26; i++) {
          const a = rand(0, Math.PI * 2);
          const s = rand(0.1, 0.55) * R * drag;
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.9, 1.4), size: rand(7, 11), sprite: sprites[0], drag, g: 50, tw: rand(1, 6) });
        }
      } else {
        const main = sprites[Math.floor(rand(0, COLORS.length))];
        const n = 90;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
          const s = R * 1.1 * 2 * rand(0.7, 1);
          add({
            x,
            y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            life: rand(1.2, 1.9),
            size: rand(10, 15),
            sprite: i % 4 === 0 ? sprites[2] : main,
            drag: 2,
            g: 90,
            tw: rand(1, 6),
          });
        }
      }
    };

    const launch = (x: number, y: number, shape: BurstShape) => {
      const y0 = h + 10;
      const x0 = x + rand(-50, 50);
      const vy = -Math.sqrt(2 * GRAVITY * Math.max(40, y0 - y));
      const apex = -vy / GRAVITY;
      rockets.push({ x: x0, y: y0, vx: (x - x0) / apex, vy, shape });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.vy += GRAVITY * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        add({ x: r.x + rand(-1.5, 1.5), y: r.y, vx: rand(-15, 15), vy: rand(10, 40), life: rand(0.25, 0.45), size: rand(7, 11), sprite: sprites[2], drag: 2, g: 0, tw: 0 });
        if (r.vy >= 0) {
          burst(r.x, r.y, r.shape);
          rockets.splice(i, 1);
        }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp;
        p.vy = p.vy * damp + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const f = p.life / p.max;
        const twinkle = p.tw ? 0.7 + 0.3 * Math.sin((now / 1000) * 14 + p.tw) : 1;
        ctx.globalAlpha = Math.min(1, f * 1.4) * twinkle;
        const s = p.size * (0.6 + 0.4 * f);
        ctx.drawImage(p.sprite, p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      if (parts.length || rockets.length) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const ensureRunning = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onDown = (e: PointerEvent) => {
      sparkle(e.clientX, e.clientY);
      ensureRunning();
    };

    const off = onEffect((e) => {
      if (e.kind === "burst") burst(e.x, e.y, e.shape);
      else launch(e.x, e.y, e.shape);
      ensureRunning();
    });

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onDown);
    return () => {
      off();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} className="effects" aria-hidden />;
}
