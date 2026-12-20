/**
 * Lightweight Web Audio API Synthesizer for LogicQuest SFX.
 * Zero external audio downloads; gracefully handles locked/unavailable AudioContext.
 */

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}

function getContext() {
  if (muted) return null;
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Non-fatal audio safeguard
  }
}

export const sfx = {
  click() {
    tone(520, 0.06, 'triangle', 0.05);
  },
  step() {
    tone(320, 0.07, 'sine', 0.045);
  },
  collect() {
    tone(660, 0.1, 'triangle', 0.08, 0);
    tone(880, 0.14, 'triangle', 0.08, 0.06);
  },
  door() {
    tone(260, 0.12, 'triangle', 0.07, 0);
    tone(392, 0.16, 'triangle', 0.07, 0.08);
  },
  io() {
    tone(540, 0.08, 'sine', 0.06, 0);
    tone(720, 0.09, 'sine', 0.06, 0.05);
  },
  bump() {
    tone(140, 0.18, 'sawtooth', 0.06, 0);
    tone(100, 0.16, 'square', 0.04, 0.06);
  },
  victory() {
    tone(523.25, 0.16, 'triangle', 0.09, 0);
    tone(659.25, 0.16, 'triangle', 0.09, 0.1);
    tone(783.99, 0.22, 'triangle', 0.09, 0.2);
    tone(1046.5, 0.36, 'triangle', 0.1, 0.32);
  }
};
