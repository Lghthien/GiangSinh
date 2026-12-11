export type BurstShape = "heart" | "ring" | "pop";

export type EffectEvent =
  | { kind: "burst"; x: number; y: number; shape: BurstShape }
  | { kind: "rocket"; x: number; y: number; shape: BurstShape }
  | { kind: "heartRise"; count: number };

type Listener = (e: EffectEvent) => void;
const listeners = new Set<Listener>();

export function emitEffect(e: EffectEvent) {
  listeners.forEach((l) => l(e));
}

export function onEffect(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** A volley of rockets bursting mostly into hearts, plus hearts floating up from the bottom. */
export function celebrate() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const shots: { x: number; y: number; shape: BurstShape }[] = [
    { x: 0.5, y: 0.3, shape: "heart" },
    { x: 0.24, y: 0.26, shape: "ring" },
    { x: 0.76, y: 0.28, shape: "heart" },
    { x: 0.36, y: 0.2, shape: "heart" },
    { x: 0.66, y: 0.38, shape: "ring" },
    { x: 0.18, y: 0.4, shape: "heart" },
    { x: 0.82, y: 0.18, shape: "ring" },
    { x: 0.5, y: 0.22, shape: "heart" },
  ];
  emitEffect({ kind: "heartRise", count: 46 });
  shots.forEach((s, i) =>
    window.setTimeout(() => emitEffect({ kind: "rocket", x: s.x * w, y: s.y * h, shape: s.shape }), i * 420),
  );
}
