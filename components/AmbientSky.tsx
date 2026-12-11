"use client";

import { useEffect, useRef } from "react";
import { PALETTE, makeGlintSprite, makeHeartSprite, prefersReducedMotion } from "@/lib/glow";

type Flake = { x: number; y: number; r: number; vy: number; drift: number; phase: number; alpha: number; pink: boolean };
type Glint = { x: number; y: number; size: number; phase: number; speed: number; sprite: HTMLCanvasElement };
type Heart = { x: number; y: number; size: number; vy: number; sway: number; phase: number; alpha: number; sprite: HTMLCanvasElement };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number };

/**
 * The whole background in one canvas: pink-tinted snow falling, glints twinkling,
 * a few hearts drifting up, and the occasional shooting star.
 */
export default function AmbientSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = prefersReducedMotion();

    const glintSprites = [makeGlintSprite(PALETTE.blush), makeGlintSprite(PALETTE.white), makeGlintSprite(PALETTE.pink)];
    const heartSprites = [makeHeartSprite(PALETTE.pink), makeHeartSprite(PALETTE.blush), makeHeartSprite(PALETTE.raspberry)];

    const flakes: Flake[] = [];
    const glints: Glint[] = [];
    const hearts: Heart[] = [];
    const meteors: Meteor[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    let nextMeteor = 2.5;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

    const makeFlake = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8,
        r: 0.6 + depth * 2.3,
        vy: (14 + depth * 44) * (reduce ? 0.35 : 1),
        drift: 6 + depth * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + depth * 0.6,
        pink: Math.random() < 0.35,
      };
    };
    const makeGlint = (): Glint => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: rand(10, 26),
      phase: Math.random() * Math.PI * 2,
      speed: rand(0.6, 1.6),
      sprite: pick(glintSprites),
    });
    const makeHeart = (anywhere: boolean): Heart => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 20,
      size: rand(10, 22),
      vy: rand(12, 30),
      sway: rand(10, 26),
      phase: Math.random() * Math.PI * 2,
      alpha: rand(0.25, 0.55),
      sprite: pick(heartSprites),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = w * h;
      const fit = <T,>(list: T[], target: number, make: () => T) => {
        while (list.length < target) list.push(make());
        list.length = Math.min(list.length, target);
      };
      fit(flakes, Math.round((area / 10000) * (reduce ? 0.4 : 1)), () => makeFlake(true));
      fit(glints, Math.round(area / 38000), makeGlint);
      fit(hearts, reduce ? 0 : Math.max(5, Math.round(area / 140000)), () => makeHeart(true));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      ctx.clearRect(0, 0, w, h);

      // snow
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.8;
        if (f.y - f.r > h) Object.assign(f, makeFlake(false));
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.pink ? "#ffd3e6" : "#ffffff";
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase) * f.drift, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "lighter";

      // glints: sharp flashes, then hop somewhere new while invisible
      for (const g of glints) {
        const s = Math.sin(time * g.speed * 2 + g.phase);
        const a = reduce ? 0.5 : Math.max(0, s) ** 3;
        if (a < 0.002 && Math.random() < 0.01) Object.assign(g, makeGlint(), { phase: g.phase });
        if (a <= 0.01) continue;
        const size = g.size * (0.4 + 0.6 * a);
        ctx.globalAlpha = a;
        ctx.drawImage(g.sprite, g.x - size / 2, g.y - size / 2, size, size);
      }

      // hearts drifting up
      for (const hh of hearts) {
        hh.y -= hh.vy * dt;
        hh.phase += dt * 0.9;
        if (hh.y < -30) Object.assign(hh, makeHeart(false));
        const fade = Math.min(1, hh.y / (h * 0.25)); // fade out near the top
        ctx.globalAlpha = hh.alpha * Math.max(0, fade);
        ctx.drawImage(hh.sprite, hh.x + Math.sin(hh.phase) * hh.sway - hh.size / 2, hh.y - hh.size / 2, hh.size, hh.size);
      }

      // shooting stars
      if (!reduce) {
        nextMeteor -= dt;
        if (nextMeteor <= 0) {
          nextMeteor = rand(4, 9);
          const speed = rand(700, 1000);
          const ang = rand(2.55, 2.75); // heading down-left
          meteors.push({ x: rand(w * 0.35, w * 1.05), y: rand(-20, h * 0.3), vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 0.9, max: 0.9 });
        }
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life -= dt;
        if (m.life <= 0) {
          meteors.splice(i, 1);
          continue;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const k = m.life / m.max;
        const tail = 0.16;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
        grad.addColorStop(0, `rgba(255,240,248,${0.9 * k})`);
        grad.addColorStop(0.3, `rgba(255,150,200,${0.45 * k})`);
        grad.addColorStop(1, "rgba(255,120,178,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
        ctx.stroke();
        ctx.globalAlpha = k;
        ctx.drawImage(glintSprites[1], m.x - 9, m.y - 9, 18, 18);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="ambient" aria-hidden />;
}
