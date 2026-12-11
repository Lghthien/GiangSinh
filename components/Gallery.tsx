"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { PHOTOS } from "@/content/photos";
import { useInView } from "@/hooks/useInView";
import { useContent } from "./ContentContext";
import { ChevronIcon, CloseIcon, HeartIcon } from "./Icons";
import Reveal from "./Reveal";
import Sparkles from "./Sparkles";

const TILT = [-4, 3, -2, 5, -3, 2, -5, 4];

function Polaroid({ index, onOpen }: { index: number; onOpen: () => void }) {
  const [ref, inView] = useInView<HTMLLIElement>(0.2);
  const style = { "--r": `${TILT[index % TILT.length]}deg`, "--d": `${(index % 3) * 0.14}s` } as CSSProperties;
  return (
    <li ref={ref} className={`polaroid-item${inView ? " is-in" : ""}`} style={style}>
      <button type="button" className="polaroid" onClick={onOpen} aria-label={`Xem ảnh ${index + 1}`}>
        <span className="polaroid__tape" aria-hidden />
        <span className="polaroid__photo">
          <Image
            src={PHOTOS[index]}
            alt={`Kỷ niệm ${index + 1}`}
            fill
            sizes="(max-width: 640px) 45vw, 280px"
            placeholder="blur"
            className="polaroid__img"
          />
        </span>
        <span className="polaroid__caption" aria-hidden>
          <HeartIcon size={14} />
        </span>
      </button>
    </li>
  );
}

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const startX = useRef<number | null>(null);
  const total = PHOTOS.length;

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [onClose, onStep]);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Ảnh ${index + 1} trên ${total}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => {
        startX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div key={index} className="lightbox__frame">
        <Image src={PHOTOS[index]} alt={`Kỷ niệm ${index + 1}`} fill sizes="92vw" placeholder="blur" priority className="lightbox__img" />
      </div>

      <button ref={closeRef} type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label="Đóng">
        <CloseIcon />
      </button>
      {total > 1 && (
        <>
          <button type="button" className="lightbox__btn lightbox__prev" onClick={() => onStep(-1)} aria-label="Ảnh trước">
            <ChevronIcon dir="left" />
          </button>
          <button type="button" className="lightbox__btn lightbox__next" onClick={() => onStep(1)} aria-label="Ảnh sau">
            <ChevronIcon dir="right" />
          </button>
        </>
      )}
      <p className="lightbox__count">
        {index + 1} / {total}
      </p>
    </div>
  );
}

/** Every photo in image/ as pink polaroids, with a full-screen viewer. */
export default function Gallery() {
  const { photos } = useContent();
  const [open, setOpen] = useState<number | null>(null);
  const total = PHOTOS.length;

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + total) % total)), [total]);

  if (!total) return null;

  return (
    <section className="section gallery" id="ky-niem">
      <Reveal>
        <p className="eyebrow">{photos.eyebrow}</p>
        <h2 className="section-title">{photos.title}</h2>
        <p className="gallery__hint">{photos.hint}</p>
      </Reveal>

      <div className="gallery__board">
        <Sparkles count={16} seed={31} className="sparkles--gallery" min={10} max={24} />
        <ul className="polaroids">
          {PHOTOS.map((p, i) => (
            <Polaroid key={p.src} index={i} onOpen={() => setOpen(i)} />
          ))}
        </ul>
      </div>

      {open !== null && createPortal(<Lightbox index={open} onClose={close} onStep={step} />, document.body)}
    </section>
  );
}
