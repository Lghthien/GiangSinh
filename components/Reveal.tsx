"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/hooks/useInView";

type Props = {
  children: ReactNode;
  className?: string;
  /** seconds */
  delay?: number;
  variant?: "up" | "zoom";
};

/** Fades and lifts its children in the first time they scroll into view. */
export default function Reveal({ children, className, delay = 0, variant = "up" }: Props) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal reveal--${variant}${inView ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={{ transitionDelay: `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}
