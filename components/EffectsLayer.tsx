"use client";

import { useEffect, useRef } from "react";
import { onEffect, type BurstShape } from "@/lib/effects";
import { PALETTE, makeGlintSprite, makeGlowSprite, makeHeartSprite, prefersReducedMotion } from "@/lib/glow";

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
  g: number; // gravity (negative floats up)
  tw: number; // twinkle phase, 0 = none
  sway?: number; // sideways sway amplitude, px/s
};

type Rocket = { x: number; y: number; vx: number; vy: number; shape: BurstShape };

const GRAVITY = 300;
const MAX_PARTICLES = 2200;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Full-screen canvas: tap sparkles, the pointer's glitter trail, pink fireworks and rising hearts. */
export default function EffectsLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = prefersReducedMotion();

    const dot = {
      pink: makeGlowSprite(PALETTE.pink),
      blush: makeGlowSprite(PALETTE.blush),
      white: makeGlowSprite(PALETTE.white),
      lilac: makeGlowSprite(PALETTE.lilac),
      peach: makeGlowSprite(PALETTE.peach),
      raspberry: makeGlowSprite(PALETTE.raspberry),
    };
    const glint = [makeGlintSprite(PALETTE.blush), makeGlintSprite(PALETTE.white), makeGlintSprite(PALETTE.pink), makeGlintSprite(PALETTE.lilac)];
    const heart = [makeHeartSprite(PALETTE.pink), makeHeartSprite(PALETTE.blush), makeHeartSprite(PALETTE.raspberry), makeHeartSprite(PALETTE.lilac)];
    const ringColors = [dot.pink, dot.lilac, dot.blush, dot.peach];
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

    const parts: Particle[] = [];
    const rockets: Rocket[] = [];
    const timers: number[] = [];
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
      for (let i = 0; i < 14; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(50, 190);
        const isHeart = i % 5 === 0;
        add({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: rand(0.5, 1),
          size: isHeart ? rand(12, 18) : rand(10, 20),
          sprite: isHeart ? pick(heart) : pick(glint),
          drag: 3,
          g: 120,
          tw: rand(1, 6),
        });
      }
    };

    const trail = (x: number, y: number) => {
      add({
        x: x + rand(-4, 4),
        y: y + rand(-4, 4),
        vx: rand(-25, 25),
        vy: rand(-10, 30),
        life: rand(0.5, 0.9),
        size: rand(9, 17),
        sprite: Math.random() < 0.15 ? pick(heart) : pick(glint),
        drag: 2,
        g: 40,
        tw: rand(1, 6),
      });
    };

    const burst = (x: number, y: number, shape: BurstShape) => {
      if (shape === "pop") {
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          const s = rand(90, 140);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.5, 0.85), size: rand(9, 14), sprite: i % 3 ? dot.pink : glint[1], drag: 3, g: 60, tw: rand(1, 6) });
        }
        return;
      }
      const R = Math.max(60, Math.min(130, Math.min(w, h) * 0.17));
      const drag = 2.4;
      add({ x, y, vx: 0, vy: 0, life: 0.3, size: R * 1.3, sprite: dot.blush, drag: 0, g: 0, tw: 0 }); // flash
      if (shape === "heart") {
        const sprite = pick([dot.pink, dot.raspberry, dot.blush]);
        const n = 90;
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2;
          const hx = 16 * Math.sin(t) ** 3;
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const k = (R * drag * rand(0.97, 1.03)) / 16;
          add({ x, y, vx: hx * k, vy: hy * k, life: rand(1.6, 2), size: rand(12, 17), sprite: i % 6 ? sprite : dot.white, drag, g: 35, tw: rand(1, 6) });
        }
        // little hearts and glints tumbling out of the middle
        for (let i = 0; i < 22; i++) {
          const a = rand(0, Math.PI * 2);
          const s = rand(0.1, 0.6) * R * drag;
          const isHeart = i % 2 === 0;
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(1, 1.6), size: isHeart ? rand(12, 18) : rand(10, 16), sprite: isHeart ? pick(heart) : pick(glint), drag, g: 60, tw: rand(1, 6) });
        }
      } else {
        const main = pick(ringColors);
        const n = 96;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
          const s = R * 2.2 * rand(0.7, 1);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(1.2, 1.9), size: rand(10, 15), sprite: i % 4 === 0 ? dot.white : main, drag: 2, g: 90, tw: rand(1, 6) });
        }
        for (let i = 0; i < 16; i++) {
          const a = rand(0, Math.PI * 2);
          const s = R * rand(0.6, 1.6);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(1.3, 2), size: rand(14, 22), sprite: pick(glint), drag: 2, g: 50, tw: rand(1, 6) });
        }
      }
    };

    const heartRise = (count: number) => {
      const n = reduce ? Math.round(count / 3) : count;
      for (let i = 0; i < n; i++) {
        timers.push(
          window.setTimeout(() => {
            add({
              x: rand(0, w),
              y: h + 24,
              vx: 0,
              vy: -rand(70, 160),
              life: rand(3.5, 5.5),
              size: rand(16, 34),
              sprite: pick(heart),
              drag: 0,
              g: -8,
              tw: rand(1, 6),
              sway: rand(20, 45),
            });
            ensureRunning();
          }, i * 75),
        );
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
        add({ x: r.x + rand(-1.5, 1.5), y: r.y, vx: rand(-15, 15), vy: rand(10, 40), life: rand(0.25, 0.45), size: rand(7, 11), sprite: Math.random() < 0.5 ? dot.blush : dot.white, drag: 2, g: 0, tw: 0 });
        if (r.vy >= 0) {
          burst(r.x, r.y, r.shape);
          rockets.splice(i, 1);
        }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0 || p.y < -60) {
          parts.splice(i, 1);
          continue;
        }
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp;
        p.vy = p.vy * damp + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.sway) p.x += Math.sin((p.max - p.life) * 2.2 + p.tw) * p.sway * dt;
        const f = p.life / p.max;
        const twinkle = p.tw ? 0.7 + 0.3 * Math.sin((now / 1000) * 14 + p.tw) : 1;
        ctx.globalAlpha = Math.min(1, f * 1.4) * twinkle;
        const s = p.size * (p.sway ? 1 : 0.6 + 0.4 * f);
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

    function ensureRunning() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    let lastTrail = { x: -999, y: -999 };
    const onDown = (e: PointerEvent) => {
      sparkle(e.clientX, e.clientY);
      lastTrail = { x: e.clientX, y: e.clientY };
      ensureRunning();
    };
    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      // mouse: always; touch/pen: only while dragging
      if (e.pointerType !== "mouse" && e.buttons === 0) return;
      const dx = e.clientX - lastTrail.x;
      const dy = e.clientY - lastTrail.y;
      if (dx * dx + dy * dy < 14 * 14) return;
      lastTrail = { x: e.clientX, y: e.clientY };
      trail(e.clientX, e.clientY);
      ensureRunning();
    };

    const off = onEffect((e) => {
      if (e.kind === "burst") burst(e.x, e.y, e.shape);
      else if (e.kind === "rocket") launch(e.x, e.y, e.shape);
      else heartRise(e.count);
      ensureRunning();
    });

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      off();
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="effects" aria-hidden />;
}
