"use client";

import { useState } from "react";
import { useContent } from "./ContentContext";
import { HeartIcon } from "./Icons";
import Reveal from "./Reveal";
import Sparkles from "./Sparkles";
import { celebrate } from "@/lib/effects";

export default function Finale() {
  const { finale } = useContent();
  const [shown, setShown] = useState(false);

  const fire = () => {
    setShown(true);
    celebrate();
  };

  return (
    <section className="section finale">
      {shown ? (
        <div className="finale__reveal">
          <Sparkles count={18} seed={23} className="sparkles--finale" min={10} max={28} layout="edge" />
          <HeartIcon size={38} className="finale__heart" />
          <h2 className="finale__title">
            <span className="shimmer">{finale.title}</span>
          </h2>
          <p className="finale__message">{finale.message}</p>
          <button type="button" className="btn-ghost" onClick={celebrate}>
            {finale.again}
          </button>
        </div>
      ) : (
        <Reveal variant="zoom">
          <p className="finale__prompt">{finale.prompt}</p>
          <button type="button" className="btn-glow" onClick={fire}>
            {finale.button}
          </button>
        </Reveal>
      )}
    </section>
  );
}
