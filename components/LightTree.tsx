"use client";

import { useEffect, useRef } from "react";
import { PALETTE, makeGlintSprite, makeGlowSprite, prefersReducedMotion } from "@/lib/glow";

type Light = {
  t: number; // 0 = bottom, 1 = top
  a: number; // base angle around the trunk
  rf: number; // radius factor (1 = on the surface)
  sprite: HTMLCanvasElement;
  size: number;
  phase: number;
  speed: number;
};

const TURNS = 6.5;

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(x, y - outer * 0.2, 0, x, y, outer);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.5, "#ffe0ee");
  g.addColorStop(1, "#ff8fc4");
  ctx.fillStyle = g;
  ctx.fill();
}

/** A rotating spiral of fairy lights in the shape of a tree, with a star on top. Drag to spin. */
export default function LightTree() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;
    const reduce = prefersReducedMotion();

    const pink = makeGlowSprite(PALETTE.pink);
    const blush = makeGlowSprite(PALETTE.blush);
    const peach = makeGlowSprite(PALETTE.peach);
    const white = makeGlowSprite(PALETTE.white);
    const starGlow = makeGlowSprite([255, 170, 210], 128);
    const glitterSprites = [makeGlintSprite(PALETTE.white), makeGlintSprite(PALETTE.blush), makeGlintSprite(PALETTE.peach)];

    // kim tuyến rắc từ ngôi sao xuống
    type Glitter = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; sprite: HTMLCanvasElement; phase: number };
    const glitter: Glitter[] = [];
    let glitterClock = 0;

    const lights: Light[] = [];
    const strand = (offset: number, sprite: HTMLCanvasElement, count: number, size: number) => {
      for (let i = 0; i < count; i++) {
        // spread evenly along the spiral's length (wider loops near the bottom need more bulbs)
        const u = (i + 0.5) / count;
        const t = 1 - Math.sqrt(1 - u);
        lights.push({
          t,
          a: t * TURNS * Math.PI * 2 + offset,
          rf: 1,
          sprite,
          size,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.8,
        });
      }
    };
    strand(0, pink, 170, 1);
    strand(Math.PI, peach, 150, 0.85);
    strand(Math.PI / 2, blush, 110, 0.7);
    for (let i = 0; i < 170; i++) {
      lights.push({
        t: 1 - Math.cbrt(Math.random()),
        a: Math.random() * Math.PI * 2,
        rf: Math.sqrt(Math.random()) * 0.95,
        sprite: i % 3 ? white : blush,
        size: 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 2 + Math.random() * 4,
      });
    }

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let time = 0;
    let rot = 0;
    let spin = 0;

    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      rot += dt * ((reduce ? 0.06 : 0.32) + spin);
      spin *= Math.exp(-dt * 1.6);

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const top = h * 0.13;
      const bottom = h * 0.93;
      const H = bottom - top;
      const baseR = Math.min(w * 0.44, H * 0.4);
      const unit = H / 50;
      const tilt = 0.16;

      ctx.globalCompositeOperation = "lighter";

      // warm glow on the ground
      ctx.save();
      ctx.translate(cx, bottom);
      ctx.scale(1, 0.22);
      const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * 1.35);
      gg.addColorStop(0, "rgba(255,196,120,0.3)");
      gg.addColorStop(1, "rgba(255,196,120,0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (const L of lights) {
        const ang = L.a + rot;
        const r = (1 - L.t) * baseR * L.rf;
        const s = Math.sin(ang);
        const x = cx + r * Math.cos(ang);
        const y = bottom - L.t * H + s * r * tilt;
        const depth = (s + 1) / 2; // 0 = back, 1 = front
        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(time * L.speed + L.phase);
        const size = unit * L.size * (1.6 + depth * 1.6) * (0.85 + 0.3 * tw);
        ctx.globalAlpha = (0.18 + 0.82 * depth) * tw;
        ctx.drawImage(L.sprite, x - size / 2, y - size / 2, size, size);
      }

      const pulse = 1 + (reduce ? 0 : 0.06 * Math.sin(time * 2.2));
      const sy = top - unit * 1.2;

      // glitter drifting down from the star, over the tree
      if (!reduce) {
        glitterClock += dt;
        while (glitterClock > 0.07) {
          glitterClock -= 0.07;
          glitter.push({
            x: cx + (Math.random() - 0.5) * unit * 2,
            y: sy,
            vx: (Math.random() - 0.5) * unit * 9,
            vy: unit * (1 + Math.random() * 4),
            life: 2.2 + Math.random() * 1.6,
            max: 3.8,
            size: unit * (0.9 + Math.random() * 1.4),
            sprite: glitterSprites[Math.floor(Math.random() * glitterSprites.length)],
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
      for (let i = glitter.length - 1; i >= 0; i--) {
        const g = glitter[i];
        g.life -= dt;
        if (g.life <= 0) {
          glitter.splice(i, 1);
          continue;
        }
        g.vy += unit * 1.6 * dt;
        g.vx *= Math.exp(-0.8 * dt);
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        const a = Math.min(1, g.life / 1.2) * (0.5 + 0.5 * Math.sin(time * 9 + g.phase));
        ctx.globalAlpha = Math.max(0, a);
        ctx.drawImage(g.sprite, g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
      }

      const gs = unit * 15 * pulse;
      ctx.globalAlpha = 0.95;
      ctx.drawImage(starGlow, cx - gs / 2, sy - gs / 2, gs, gs);

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      drawStar(ctx, cx, sy, unit * 2.5 * pulse, unit * 1.05 * pulse);

      raf = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(box);

    // drag sideways to give the tree a spin
    let dragX: number | null = null;
    const onDown = (e: PointerEvent) => {
      dragX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return;
      spin = Math.max(-6, Math.min(6, spin + (e.clientX - dragX) * 0.012));
      dragX = e.clientX;
    };
    const onUp = () => {
      dragX = null;
    };
    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={boxRef} className="tree" title="Kéo sang ngang để xoay cây thông">
      <canvas ref={canvasRef} role="img" aria-label="Cây thông Noel kết bằng những dây đèn lấp lánh" />
    </div>
  );
}
