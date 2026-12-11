"use client";

import { useRef, useState } from "react";
import { useContent } from "./ContentContext";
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
    if (r) emitEffect({ kind: "burst", x: r.left + r.width / 2, y: r.top + r.height * 0.3, shape: "ring" });
    window.setTimeout(onDone, prefersReducedMotion() ? 300 : 1600);
  };

  return (
    <section className={`intro${opening ? " is-opening" : ""}`}>
      <p className="eyebrow intro__fade">{intro.eyebrow}</p>
      <h1 className="intro__title intro__fade">{intro.title}</h1>
      <p className="intro__subtitle intro__fade">{intro.subtitle}</p>

      <div className="gift-wrap">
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

      <p className="intro__hint intro__fade">{intro.hint}</p>
    </section>
  );
}
