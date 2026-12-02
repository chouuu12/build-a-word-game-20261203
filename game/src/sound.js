// Tiny synthesized sounds: no audio files, no network — plain WebAudio oscillators.
// The context is created lazily on the first user gesture so headless runs stay silent.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq, seconds, type = "sine", volume = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

export function playKey() {
  blip(660, 0.06, "sine", 0.05);
}

export function playBad() {
  blip(160, 0.16, "square", 0.05);
}

export function playHint() {
  blip(520, 0.09, "triangle", 0.06);
  setTimeout(() => blip(780, 0.1, "triangle", 0.06), 90);
}

export function playSolve() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.14, "triangle", 0.07), i * 80));
}

export function playTimeout() {
  [392, 311, 233].forEach((f, i) => setTimeout(() => blip(f, 0.16, "sawtooth", 0.04), i * 110));
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => blip(f, 0.2, "triangle", 0.08), i * 110));
}
