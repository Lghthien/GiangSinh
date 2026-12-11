"use client";

import { useRef, useState } from "react";
import { useContent } from "./ContentContext";
import Sparkles from "./Sparkles";
import { emitEffect } from "@/lib/effects";
import { prefersReducedMotion } from "@/lib/glow";

type Props = {
  /** Fired on the tap itself — the moment browsers allow audio to start. */
  onOpen: () => void;
  /** Fired once the opening animation has finished. */
  onDone: () => void;
};

export default function GiftIntro({ onOpen, onDone }: Props) {
  const { intro } = useContent();
  const [opening, setOpening] = useState(false);
  const giftRef = useRef<HTMLButtonElement>(null);

  const open = () => {
    if (opening) return;
    setOpening(true);
    onOpen();
    const r = giftRef.current?.getBoundingClientRect();
    if (r) {
      const x = r.left + r.width / 2;
      const y = r.top + r.height * 0.3;
      emitEffect({ kind: "burst", x, y, shape: "heart" });
      window.setTimeout(() => emitEffect({ kind: "burst", x, y: y - 20, shape: "ring" }), 220);
    }
    window.setTimeout(onDone, prefersReducedMotion() ? 300 : 1600);
  };

  return (
    <section className={`intro${opening ? " is-opening" : ""}`}>
      <p className="eyebrow intro__fade intro__in" style={{ animationDelay: "0.1s" }}>
        {intro.eyebrow}
      </p>
      <h1 className="intro__title intro__fade intro__in" style={{ animationDelay: "0.25s" }}>
        <span className="shimmer">{intro.title}</span>
      </h1>
      <p className="intro__subtitle intro__fade intro__in" style={{ animationDelay: "0.45s" }}>
        {intro.subtitle}
      </p>

      <div className="gift-wrap">
        <Sparkles count={16} seed={3} className="sparkles--gift" min={10} max={26} />
        <span className="gift__orbit" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <button ref={giftRef} type="button" className="gift" onClick={open} aria-label="Mở hộp quà">
          <span className="gift__glow" />
          <span className="gift__box" />
          <span className="gift__lid">
            <span className="gift__bow gift__bow--l" />
            <span className="gift__bow gift__bow--r" />
            <span className="gift__knot" />
          </span>
          <span className="gift__burst" />
        </button>
      </div>

      <p className="intro__hint intro__fade intro__in" style={{ animationDelay: "0.9s" }}>
        {intro.hint}
      </p>
    </section>
  );
}
