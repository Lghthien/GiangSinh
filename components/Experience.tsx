"use client";

import { useEffect, useMemo, useState } from "react";
import { AUTOPLAY_MUSIC, buildContent, shareQuery, type Personal } from "@/content/config";
import { useMusic } from "@/hooks/useMusic";
import { ContentProvider } from "./ContentContext";
import EffectsLayer from "./EffectsLayer";
import Finale from "./Finale";
import Gallery from "./Gallery";
import GiftIntro from "./GiftIntro";
import Hero from "./Hero";
import { HeartIcon } from "./Icons";
import Letter from "./Letter";
import MusicToggle from "./MusicToggle";
import NameForm from "./NameForm";
import AmbientSky from "./AmbientSky";
import Wishes from "./Wishes";

type Stage = "form" | "intro" | "main";

/**
 * form  → no name in the link yet: ask for one and build a share link
 * intro → the gift box, waiting to be tapped
 * main  → the card itself
 */
export default function Experience({ initial }: { initial: Personal | null }) {
  const [personal, setPersonal] = useState<Personal | null>(initial);
  const [stage, setStage] = useState<Stage>(initial ? "intro" : "form");
  const music = useMusic();
  const content = useMemo(() => (personal ? buildContent(personal) : null), [personal]);

  useEffect(() => {
    if (content) document.title = content.meta.title;
  }, [content]);

  const startCard = (p: Personal) => {
    setPersonal(p);
    window.history.replaceState(null, "", shareQuery(p)); // refresh keeps the name; the URL is the share link
    setStage("intro");
  };

  return (
    <>
      <div className="sky" aria-hidden />
      <AmbientSky />

      {stage === "form" && <NameForm onSubmit={startCard} />}

      {content && stage !== "form" && (
        <ContentProvider value={content}>
          {stage === "intro" && (
            <GiftIntro
              onOpen={() => {
                if (AUTOPLAY_MUSIC) music.play();
              }}
              onDone={() => {
                window.scrollTo(0, 0);
                setStage("main");
              }}
            />
          )}

          {stage === "main" && (
            <>
              <main className="main">
                <Hero />
                <Letter />
                <Gallery />
                <Wishes />
                <Finale />
              </main>
              <footer className="footer">
                <p>
                  <HeartIcon size={13} className="footer__heart" /> {content.footer}
                </p>
                <a className="footer__link" href="/">
                  Tạo một tấm thiệp khác
                </a>
              </footer>
              <MusicToggle playing={music.playing} onToggle={music.toggle} />
            </>
          )}
        </ContentProvider>
      )}

      <EffectsLayer />
    </>
  );
}
