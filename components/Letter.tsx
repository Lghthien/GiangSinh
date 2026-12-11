"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "./ContentContext";
import { SnowflakeIcon } from "./Icons";
import { prefersReducedMotion } from "@/lib/glow";

export default function Letter() {
  const { letter } = useContent();

  // Each part is typed one after another; `start` is its offset in the whole letter.
  const parts = useMemo(() => {
    const list = [
      { text: letter.salutation.normalize("NFC"), cls: "letter__salutation" },
      ...letter.paragraphs.map((t) => ({ text: t.normalize("NFC"), cls: "" })),
    ];
    let start = 0;
    return list.map((p) => {
      const withStart = { ...p, start };
      start += p.text.length;
      return withStart;
    });
  }, [letter]);
  const flat = useMemo(() => parts.map((p) => p.text).join(""), [parts]);
  const breaks = useMemo(() => new Set(parts.map((p) => p.start)), [parts]);
  const total = flat.length;

  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const countRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const done = count >= total;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (prefersReducedMotion()) {
      countRef.current = total;
      setCount(total);
      return;
    }
    let timer = 0;
    const step = () => {
      if (countRef.current >= total) return;
      const i = ++countRef.current;
      setCount(i);
      if (i >= total) return;
      const ch = flat[i - 1];
      const delay = breaks.has(i) ? 520 : /[.,!?…:]/.test(ch) ? 260 : 18 + Math.random() * 24;
      timer = window.setTimeout(step, delay);
    };
    timer = window.setTimeout(step, 500);
    return () => window.clearTimeout(timer);
  }, [started, total, flat, breaks]);

  const showAll = () => {
    countRef.current = total;
    setCount(total);
  };

  return (
    <section className="section" id="thu">
      <p className="eyebrow">{letter.eyebrow}</p>
      <h2 className="section-title">{letter.title}</h2>

      <div ref={cardRef} className={`letter${done ? " is-done" : ""}`} onClick={showAll}>
        <span className="letter__seal" aria-hidden>
          <SnowflakeIcon size={26} />
        </span>

        {parts.map((p, idx) => {
          const shown = Math.max(0, Math.min(p.text.length, count - p.start));
          const caretHere = !done && count >= p.start && count < p.start + p.text.length;
          return (
            <p key={idx} className={p.cls || undefined}>
              {p.text.slice(0, shown)}
              {caretHere && <span className="caret" aria-hidden />}
              <span className="ghost">{p.text.slice(shown)}</span>
            </p>
          );
        })}

        <div className="letter__closing">
          <p>{letter.closing}</p>
          <p className="letter__signature">{letter.signature}</p>
        </div>

        {!done && (
          <button type="button" className="letter__skip" onClick={showAll}>
            {letter.skip}
          </button>
        )}
      </div>
    </section>
  );
}
