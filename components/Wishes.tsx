"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import { useContent } from "./ContentContext";
import { StarIcon } from "./Icons";
import Reveal from "./Reveal";
import Sparkles from "./Sparkles";
import { emitEffect } from "@/lib/effects";

const BAUBLE_COLORS: [string, string][] = [
  ["#ff8fc0", "#b3185a"], // hồng đậm
  ["#ffe1ee", "#d77aa5"], // hồng phấn
  ["#e7a8ff", "#7a2d9c"], // tím lilac
  ["#ffc0b0", "#d2566e"], // hồng đào
  ["#fff3f8", "#c99ab4"], // ngọc trai
  ["#ff6fa5", "#8a1747"], // mâm xôi
];
const STRING_LENGTHS = [30, 62, 42, 72, 36, 56];
const BULBS = 26;

const ROPE_H = 64;
/** Height of the rope at fraction t of its width — matches the SVG path "M0 6 Q300 70 600 6". */
const ropeY = (t: number) => 6 + 128 * t * (1 - t);

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export default function Wishes() {
  const { wishes } = useContent();
  const n = wishes.items.length;
  const [opened, setOpened] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [jingling, setJingling] = useState<number | null>(null);

  const pick = (i: number, e: MouseEvent<HTMLButtonElement>) => {
    setActive(i);
    setOpened((o) => (o.includes(i) ? o : [...o, i]));
    setJingling(i);
    const ball = e.currentTarget.querySelector(".bauble__ball")?.getBoundingClientRect();
    if (ball) emitEffect({ kind: "burst", x: ball.left + ball.width / 2, y: ball.top + ball.height / 2, shape: "pop" });
  };

  const current = active === null ? null : wishes.items[active];

  return (
    <section className="section wishes">
      <Reveal>
        <p className="eyebrow">{wishes.eyebrow}</p>
        <h2 className="section-title">{wishes.title}</h2>
      </Reveal>

      <Reveal delay={0.15}>
      <div className="garland" style={{ "--n": n, "--rope-h": `${ROPE_H}px` } as Vars}>
        <svg className="garland__rope" viewBox={`0 0 600 ${ROPE_H}`} preserveAspectRatio="none" aria-hidden>
          <path d="M0 6 Q300 70 600 6" />
        </svg>
        {Array.from({ length: BULBS }, (_, k) => {
          const t = (k + 0.5) / BULBS;
          return (
            <span
              key={k}
              className="garland__bulb"
              aria-hidden
              style={{ left: `${t * 100}%`, top: ropeY(t), animationDelay: `${-((k * 0.37) % 2.4)}s` }}
            />
          );
        })}

        <ul className="baubles">
          {wishes.items.map((w, i) => {
            const t = (i + 0.5) / n;
            const [c1, c2] = BAUBLE_COLORS[i % BAUBLE_COLORS.length];
            const isOpen = opened.includes(i);
            const style: Vars = {
              top: ropeY(t) - 1,
              "--len": `${STRING_LENGTHS[i % STRING_LENGTHS.length]}px`,
              "--c1": c1,
              "--c2": c2,
              "--dur": `${2.6 + (i % 3) * 0.5}s`,
              "--delay": `${-i * 0.7}s`,
            };
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`bauble${isOpen ? " is-open" : ""}${active === i ? " is-active" : ""}${jingling === i ? " is-jingle" : ""}`}
                  style={style}
                  onClick={(e) => pick(i, e)}
                  onAnimationEnd={() => setJingling((j) => (j === i ? null : j))}
                  aria-label={isOpen ? `Quả châu ${i + 1}: ${w.title}` : `Quả châu ${i + 1}`}
                >
                  <span className="bauble__string" />
                  <span className="bauble__cap" />
                  <span className="bauble__ball">{isOpen ? <StarIcon size={18} /> : i + 1}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      </Reveal>

      <Reveal delay={0.25}>
      <div className="wish-card" aria-live="polite">
        <Sparkles count={10} seed={active === null ? 5 : 40 + active} className="sparkles--card" min={8} max={18} layout="edge" />
        {current ? (
          <div key={active} className="wish-card__body">
            <p className="wish-card__title">{current.title}</p>
            <p className="wish-card__text">{current.text}</p>
          </div>
        ) : (
          <p className="wish-card__empty">{wishes.empty}</p>
        )}
      </div>
      </Reveal>

      <div className="progress">
        <span className="progress__dots" aria-hidden>
          {wishes.items.map((_, i) => (
            <span key={i} className={opened.includes(i) ? "is-on" : undefined} />
          ))}
        </span>
        <span>
          Đã mở {opened.length}/{n}
        </span>
      </div>
    </section>
  );
}
