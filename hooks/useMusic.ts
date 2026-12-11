"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MusicBox } from "@/lib/musicBox";

export function useMusic() {
  const box = useRef<MusicBox | null>(null);
  const [playing, setPlaying] = useState(false);

  // Must be called from a user gesture (click/tap) so browsers allow audio.
  const play = useCallback(() => {
    box.current ??= new MusicBox();
    box.current.start();
    setPlaying(true);
  }, []);

  const pause = useCallback(() => {
    box.current?.stop();
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);

  useEffect(() => {
    const onVisibility = () => box.current?.setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      box.current?.stop();
    };
  }, []);

  return { playing, play, pause, toggle };
}
