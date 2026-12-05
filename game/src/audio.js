// Word Ascent — tiny WebAudio bleeps. No sound files; everything is synthesized
// in the browser, so the game stays offline and self-contained.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

/** One short tone: frequency in Hz, length in seconds, waveform, volume. */
function tone(freq, seconds, type = 'sine', volume = 0.12) {
  const ac = audioCtx();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume();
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

/** A bright two-note chime when a word lands on the trail. */
export function playStep() {
  tone(523.25, 0.12, 'triangle');
  window.setTimeout(() => tone(783.99, 0.18, 'triangle'), 90);
}

/** A low buzz when a word is rejected. */
export function playReject() {
  tone(160, 0.18, 'sawtooth', 0.07);
}

/** A rising arpeggio when the summit flag is planted. */
export function playSummit() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    window.setTimeout(() => tone(f, 0.22, 'triangle', 0.14), i * 110);
  });
}

/** A soft tick when the rope timer drops under five seconds. */
export function playTick() {
  tone(880, 0.05, 'square', 0.04);
}
