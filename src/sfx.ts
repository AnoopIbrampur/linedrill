// Tiny synthesized sounds (no audio files).
import { data } from "./store";

let ctx: AudioContext | null = null;

function tone(freq: number, dur: number, type: OscillatorType, gain = 0.06) {
  if (!data.settings.sound) return;
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  } catch {
    /* audio unavailable */
  }
}

export const sfx = {
  move: () => tone(520, 0.06, "triangle", 0.05),
  wrong: () => tone(150, 0.22, "sawtooth", 0.04),
  win: () => {
    tone(660, 0.12, "triangle");
    setTimeout(() => tone(880, 0.18, "triangle"), 110);
  },
};
