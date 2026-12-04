// Letterforge — all sound is synthesized with WebAudio: no audio files,
// no network, just a few oscillators. A hammer strike, a coin chime, a dull
// clank for a rejected word, and a little fanfare for a masterwork.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, when, dur, type, vol) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.05);
}

export const sound = {
  // A short metallic strike when a word is forged.
  forge() {
    tone(660, 0, 0.12, 'triangle', 0.18);
    tone(990, 0.02, 0.14, 'sine', 0.12);
  },
  // A rising chime when the combo heat climbs.
  combo() {
    tone(523, 0, 0.1, 'sine', 0.12);
    tone(784, 0.07, 0.12, 'sine', 0.12);
  },
  // A dull clank for a rejected word.
  reject() {
    tone(140, 0, 0.16, 'square', 0.08);
    tone(98, 0.03, 0.18, 'square', 0.06);
  },
  // A fanfare for a masterwork: the whole ingot forged at once.
  masterwork() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.16));
    tone(1319, 0.4, 0.4, 'sine', 0.12);
  },
  // A soft tick as the metal cools into the last ten seconds.
  tick() {
    tone(880, 0, 0.05, 'sine', 0.06);
  },
  // The round-end bell.
  bell() {
    tone(392, 0, 0.35, 'triangle', 0.14);
    tone(587, 0.12, 0.4, 'triangle', 0.12);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
};
