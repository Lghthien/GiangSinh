"use client";

import { Fragment, type CSSProperties } from "react";
import { useContent } from "./ContentContext";
import { HeartIcon } from "./Icons";
import Reveal from "./Reveal";
import Sparkles from "./Sparkles";
import { useInView } from "@/hooks/useInView";

/** A paragraph whose words drift in one after another when it scrolls into view. */
function Line({ text, className }: { text: string; className?: string }) {
  const [ref, inView] = useInView<HTMLParagraphElement>(0.2);
  const words = text.normalize("NFC").split(" ");
  return (
    <p ref={ref} className={`words${inView ? " is-in" : ""}${className ? ` ${className}` : ""}`}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span style={{ "--i": i } as CSSProperties}>{word}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </p>
  );
}

export default function Letter() {
  const { letter } = useContent();
  const [endRef, endIn] = useInView<HTMLDivElement>(0.4);

  return (
    <section className="section" id="thu">
      <Reveal>
        <p className="eyebrow">{letter.eyebrow}</p>
        <h2 className="section-title">{letter.title}</h2>
      </Reveal>

      <Reveal variant="zoom" delay={0.1}>
        <div className="letter">
          <Sparkles count={18} seed={7} className="sparkles--letter" min={10} max={24} layout="edge" />
          <span className="letter__seal" aria-hidden>
            <HeartIcon size={24} />
          </span>

          <Line text={letter.salutation} className="letter__salutation" />
          {letter.paragraphs.map((p, i) => (
            <Line key={i} text={p} />
          ))}
          <Line text={letter.wish} className="letter__wish" />

          <div ref={endRef} className={`letter__closing${endIn ? " is-in" : ""}`}>
            <p>{letter.closing}</p>
            <p className="letter__signature">{letter.signature}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
