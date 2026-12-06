// audio.js — one job: every sound, synthesized live with WebAudio.
// No audio files, no network. A short blip for clicks, a two-note chime
// for a solved step, a low buzz for a wrong fit, and a little arpeggio
// when the lamp comes back to life.

let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const audio = ac();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, audio.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, audio.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(audio.currentTime + at);
  osc.stop(audio.currentTime + at + dur + 0.05);
}

export const sfx = {
  // Unlock the audio context on the first real gesture.
  unlock() {
    ac();
  },
  click() {
    tone(660, 0, 0.07, 'triangle', 0.08);
  },
  select() {
    tone(520, 0, 0.06, 'triangle', 0.08);
    tone(780, 0.05, 0.08, 'triangle', 0.08);
  },
  step() {
    tone(880, 0, 0.12, 'sine', 0.1);
    tone(1174, 0.1, 0.18, 'sine', 0.1);
  },
  wrong() {
    tone(160, 0, 0.18, 'sawtooth', 0.05);
  },
  walk() {
    tone(300, 0, 0.05, 'triangle', 0.04);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, 'sine', 0.12));
  },
};
