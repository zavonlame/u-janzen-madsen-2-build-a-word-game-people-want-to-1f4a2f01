// Tiny synthesized sound effects: no audio files, no network. Each cue is a
// short oscillator blip shaped by an envelope, in the spirit of a chiptune
// toy piano. Sound only starts after a player gesture, as browsers require.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, seconds, type = 'triangle', gainValue = 0.12, delay = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainValue, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

/** A soft tick when a vowel lands in a slot. */
export function playPlace() {
  tone(620, 0.09, 'triangle', 0.08);
}

/** A low buzz when a checked vowel is wrong. */
export function playWrong() {
  tone(150, 0.22, 'sawtooth', 0.07);
  tone(113, 0.26, 'sawtooth', 0.06, 0.05);
}

/** A rising arpeggio when a whole sign is restored; pitch climbs with streak. */
export function playRestored(streak) {
  const base = 523 + Math.min(streak, 8) * 40;
  [1, 1.25, 1.5, 2].forEach((ratio, i) => tone(base * ratio, 0.22, 'triangle', 0.11, i * 0.07));
}

/** A little fanfare for the end of a run. */
export function playFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.3, 'square', 0.05, i * 0.13));
}

/** Flip mute and report the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
