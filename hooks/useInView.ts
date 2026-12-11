"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element has scrolled into view (then stays true).
 * Anything above the viewport counts as seen too, so nothing stays hidden after a fast jump.
 */
export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      // The root reaches far above the screen, so even a jump straight past an element reveals it.
      { threshold, rootMargin: "100000px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, inView] as const;
}
