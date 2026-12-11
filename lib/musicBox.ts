/**
 * A tiny music box that plays "We Wish You a Merry Christmas" (traditional,
 * public domain) with the Web Audio API — no audio file needed.
 */

const BEAT = 0.4; // seconds per beat (3/4 waltz)

const F: Record<string, number> = {
  "F#3": 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  "C#4": 277.18,
  D4: 293.66,
  "D#4": 311.13,
  E4: 329.63,
  "F#4": 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
};

type Step = [note: string | null, beats: number];

// Pickup + 8 bars + a breath, so the loop lands back on the pickup.
const MELODY: Step[] = [
  ["D4", 1],
  ["G4", 1], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["F#4", 0.5],
  ["E4", 1], ["E4", 1], ["E4", 1],
  ["A4", 1], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
  ["F#4", 1], ["D4", 1], ["D4", 1],
  ["B4", 1], ["B4", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5],
  ["G4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5],
  ["E4", 1], ["A4", 1], ["F#4", 1],
  ["G4", 3],
  [null, 2],
];

// "Oom-pah-pah": root on beat 1, soft dyad on beats 2 and 3.
const BARS: { root: string; dyad: [string, string] }[] = [
  { root: "G2", dyad: ["B3", "D4"] },
  { root: "C3", dyad: ["E3", "G3"] },
  { root: "A2", dyad: ["C#4", "G3"] },
  { root: "D3", dyad: ["F#3", "A3"] },
  { root: "B2", dyad: ["D#4", "A3"] },
  { root: "E3", dyad: ["G3", "B3"] },
  { root: "C3", dyad: ["F#3", "C4"] },
  { root: "G2", dyad: ["B3", "D4"] },
];

const LOOP_BEATS = MELODY.reduce((n, [, b]) => n + b, 0);
const OCTAVE = 2; // shift everything up an octave: music boxes sing high

export class MusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: number | null = null;
  private nextLoop = 0;

  start() {
    if (this.ctx) return;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
    master.connect(ctx.destination);

    // dry bus + a soft echo for a little room
    const bus = ctx.createGain();
    bus.connect(master);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.27;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2600;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    bus.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(tone).connect(wet).connect(master);

    this.master = master;
    this.bus = bus;
    this.nextLoop = ctx.currentTime + 0.15;
    this.scheduleLoop();
    this.timer = window.setInterval(() => {
      if (this.ctx && this.ctx.currentTime + 1.5 > this.nextLoop) this.scheduleLoop();
    }, 300);
  }

  stop() {
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    const master = this.master;
    if (master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
    }
    this.ctx = null;
    this.master = null;
    this.bus = null;
    window.setTimeout(() => void ctx.close(), 450);
  }

  /** Freeze while the tab is hidden; scheduled notes simply wait. */
  setHidden(hidden: boolean) {
    if (!this.ctx) return;
    void (hidden ? this.ctx.suspend() : this.ctx.resume());
  }

  private scheduleLoop() {
    const t0 = this.nextLoop;
    let beat = 0;
    for (const [note, beats] of MELODY) {
      if (note) this.tine(F[note] * OCTAVE, t0 + beat * BEAT, 0.2, 1.8);
      beat += beats;
    }
    BARS.forEach((bar, i) => {
      const barStart = t0 + (1 + i * 3) * BEAT; // bars begin after the 1-beat pickup
      this.tine(F[bar.root] * OCTAVE, barStart, 0.11, 1.4);
      for (const b of [1, 2]) {
        for (const n of bar.dyad) this.tine(F[n] * OCTAVE, barStart + b * BEAT, 0.045, 0.9);
      }
    });
    this.nextLoop = t0 + LOOP_BEATS * BEAT;
  }

  /** One plucked music-box tine: a few sine partials, upper ones fading faster. */
  private tine(freq: number, time: number, vol: number, dur: number) {
    const ctx = this.ctx;
    const bus = this.bus;
    if (!ctx || !bus) return;
    const partials: [ratio: number, amp: number][] = [
      [1, 1],
      [2, 0.3],
      [3.01, 0.1],
      [4.17, 0.05],
    ];
    for (const [ratio, amp] of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq * ratio;
      const env = ctx.createGain();
      const d = dur / (1 + (ratio - 1) * 0.9);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.exponentialRampToValueAtTime(vol * amp, time + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, time + d);
      osc.connect(env).connect(bus);
      osc.start(time);
      osc.stop(time + d + 0.05);
    }
  }
}
