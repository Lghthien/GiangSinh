import type { CSSProperties } from "react";
import { seeded } from "@/lib/glow";

type Props = {
  count?: number;
  /** Different seeds give different layouts; same seed = same layout on server and client. */
  seed?: number;
  className?: string;
  /** Size range in px */
  min?: number;
  max?: number;
  /** "fill": anywhere in the box · "edge": only along its border, to keep text clear */
  layout?: "fill" | "edge";
};

const COLORS = ["var(--pink-soft)", "#ffffff", "var(--pink)", "var(--peach)"];
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Four-pointed stars that pop in and out around their parent (which needs position: relative). */
export default function Sparkles({ count = 10, seed = 1, className, min = 8, max = 22, layout = "fill" }: Props) {
  const rnd = seeded(seed);
  const items = Array.from({ length: count }, () => {
    let left = rnd() * 100;
    let top = rnd() * 100;
    if (layout === "edge") {
      const side = Math.floor(rnd() * 4);
      const jitter = rnd() * 6 - 3;
      if (side === 0) top = jitter;
      else if (side === 1) left = 100 + jitter;
      else if (side === 2) top = 100 + jitter;
      else left = jitter;
    }
    return {
      left: r2(left),
      top: r2(top),
      size: r2(min + rnd() * (max - min)),
      delay: r2(-rnd() * 4),
      dur: r2(1.8 + rnd() * 2.4),
      color: COLORS[Math.floor(rnd() * COLORS.length)],
    };
  });

  return (
    <span className={`sparkles${className ? ` ${className}` : ""}`} aria-hidden>
      {items.map((s, i) => (
        <svg
          key={i}
          className="sparkle"
          viewBox="0 0 24 24"
          width={s.size}
          height={s.size}
          style={
            {
              left: `${s.left}%`,
              top: `${s.top}%`,
              color: s.color,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.dur}s`,
            } as CSSProperties
          }
        >
          <path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}
