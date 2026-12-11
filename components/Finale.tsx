"use client";

import { useState } from "react";
import { useContent } from "./ContentContext";
import { HeartIcon } from "./Icons";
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
          <HeartIcon size={34} className="finale__heart" />
          <h2 className="finale__title">{finale.title}</h2>
          <p className="finale__message">{finale.message}</p>
          <button type="button" className="btn-ghost" onClick={celebrate}>
            {finale.again}
          </button>
        </div>
      ) : (
        <>
          <p className="finale__prompt">{finale.prompt}</p>
          <button type="button" className="btn-glow" onClick={fire}>
            {finale.button}
          </button>
        </>
      )}
    </section>
  );
}
