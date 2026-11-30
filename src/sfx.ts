// Synthesized sounds (no audio files): wooden clicks for moves, a sharper knock for captures,
// a ping for check, a double click for castling and a rising chime for promotion.
import { data } from "./store";

export type MoveSound = "move" | "capture" | "check" | "mate" | "castle" | "promote";

/** Pick the sound for a move from its SAN. Check beats capture, like most chess sites. */
export function moveSound(san: string): MoveSound {
  if (san.includes("#")) return "mate";
  if (san.includes("+")) return "check";
  if (san.includes("=")) return "promote";
  if (san.startsWith("O-O")) return "castle";
  if (san.includes("x")) return "capture";
  return "move";
}

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (!data.settings.sound) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    if (!noise) {
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  } catch {
    return null; // audio unavailable
  }
}

/** A short filtered noise burst: the "wood" of a piece landing. */
function knock(at: number, freq: number, dur: number, gain: number, q = 1.4) {
  const a = audio();
  if (!a || !noise) return;
  const t = a.currentTime + at;
  const src = a.createBufferSource();
  src.buffer = noise;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(a.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

/** A pitched tone with a fast attack and exponential decay. */
function tone(at: number, freq: number, dur: number, type: OscillatorType, gain: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const click = (at = 0) => {
  knock(at, 1700, 0.045, 0.5);
  tone(at, 190, 0.05, "sine", 0.12); // body thump
};

const ping = (at = 0) => {
  tone(at, 1046, 0.22, "sine", 0.07);
  tone(at + 0.07, 1568, 0.26, "sine", 0.05);
};

export const sfx = {
  move: () => click(),
  capture: () => {
    knock(0, 1100, 0.07, 0.8, 1.1);
    knock(0.012, 2600, 0.05, 0.45);
    tone(0, 150, 0.08, "sine", 0.16);
  },
  check: () => {
    click();
    ping(0.05);
  },
  mate: () => {
    click();
    ping(0.05);
    tone(0.3, 784, 0.35, "triangle", 0.06);
  },
  castle: () => {
    click();
    click(0.09);
  },
  promote: () => {
    click();
    [659, 880, 1175].forEach((f, i) => tone(0.06 + i * 0.07, f, 0.18, "triangle", 0.05));
  },
  /** Play the right sound for a move given its SAN. */
  forMove: (san: string) => sfx[moveSound(san)](),
  wrong: () => tone(0, 150, 0.22, "sawtooth", 0.04),
  win: () => {
    tone(0, 660, 0.12, "triangle", 0.06);
    tone(0.11, 880, 0.18, "triangle", 0.06);
  },
};
