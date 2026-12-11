"use client";

type Props = { playing: boolean; onToggle: () => void };

export default function MusicToggle({ playing, onToggle }: Props) {
  return (
    <button type="button" className={`music-toggle${playing ? " is-playing" : ""}`} onClick={onToggle}>
      <span className="eq" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>{playing ? "Tắt nhạc" : "Bật nhạc"}</span>
    </button>
  );
}
