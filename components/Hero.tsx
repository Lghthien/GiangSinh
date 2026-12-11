"use client";

import { useContent } from "./ContentContext";
import Countdown from "./Countdown";
import LightTree from "./LightTree";
import Sparkles from "./Sparkles";
import { ChevronDownIcon } from "./Icons";

export default function Hero() {
  const { hero } = useContent();
  return (
    <section className="hero">
      <Countdown />
      <LightTree />
      <div className="hero__text">
        <p className="hero__script">
          <Sparkles count={12} seed={11} className="sparkles--hero" min={10} max={24} />
          <span className="shimmer">{hero.script}</span>
        </p>
        <h1 className="hero__line">{hero.line}</h1>
      </div>
      <a className="scroll-hint" href="#thu">
        {hero.scrollHint}
        <ChevronDownIcon />
      </a>
    </section>
  );
}
