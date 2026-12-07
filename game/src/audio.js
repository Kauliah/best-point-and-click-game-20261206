// Lamplight at Low Tide — sound.
// One job: tiny WebAudio blips (click, pickup, unlock, success). No audio files,
// no network; every sound is an oscillator shaped in code. Silent until the
// player's first click creates the AudioContext (browsers require a gesture).

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.08); }
export function playStep() { tone(180, 0.05, 'sine', 0.03); }
export function playPickup() {
  tone(523, 0.1, 'triangle', 0.1);
  tone(784, 0.14, 'triangle', 0.1, 0.08);
}
export function playUnlock() {
  tone(392, 0.09, 'square', 0.05);
  tone(587, 0.12, 'square', 0.05, 0.09);
}
export function playPurr() {
  tone(90, 0.35, 'sine', 0.07, 0, 120);
  tone(90, 0.35, 'sine', 0.05, 0.4, 120);
}
export function playLampLit() {
  // A warm rising chord: the lamp catching.
  tone(262, 0.5, 'triangle', 0.09);
  tone(330, 0.5, 'triangle', 0.09, 0.1);
  tone(392, 0.7, 'triangle', 0.1, 0.2);
  tone(523, 0.9, 'triangle', 0.1, 0.3);
}
export function playDeny() { tone(220, 0.12, 'sawtooth', 0.04, 0, 180); }
