// Word Ascent — everything the player sees: the mountain trail, the HUD,
// feedback lines and the summit screen. One job: turn climb state into DOM.

import { START_WORD, RUNG_COUNT, SECONDS_PER_RUNG } from './words.js';
import { rungLength } from './chain.js';

// Eight ledges up the mountain's left face, rising to just below the peak.
// Spacing is wider than a chip is tall, so no two ledges ever collide.
const LEDGES = [
  { x: 6, y: 90 }, { x: 12.5, y: 79.5 }, { x: 19, y: 69 }, { x: 25.5, y: 58.5 },
  { x: 32, y: 48 }, { x: 38.5, y: 37.5 }, { x: 45, y: 27 }, { x: 51, y: 17 },
];

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ['screen-title', 'screen-play', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== `screen-${name}`);
  }
}

/** Draw the trail: placed words on their ledges, dashed outlines above. */
export function renderTrail(trail) {
  const list = $('trail');
  list.innerHTML = '';
  for (let rung = 0; rung < RUNG_COUNT; rung++) {
    const li = document.createElement('li');
    const pos = LEDGES[rung];
    li.style.left = `${pos.x}%`;
    li.style.top = `${pos.y}%`;
    const word = trail[rung];
    if (word) {
      li.innerHTML = `<span class="step-no">STEP ${rung + 1}</span>${word}`;
      if (rung === trail.length - 1 && trail.length < RUNG_COUNT) li.classList.add('current');
    } else {
      li.classList.add('empty');
      li.innerHTML = `<span class="step-no">STEP ${rung + 1}</span>${rungLength(rung)} letters`;
    }
    list.appendChild(li);
  }
  $('summit-flag').classList.toggle('hidden', trail.length < RUNG_COUNT);
}

/** Score, step, streak, hints and the rope timer. */
export function renderHud(state) {
  $('hud-score').textContent = state.score;
  $('hud-step').textContent = Math.min(state.trail.length, RUNG_COUNT);
  $('hud-streak').textContent = `×${state.streak}`;
  $('hud-hints').textContent = state.hintsLeft;
  const bar = $('timer-bar');
  const pct = Math.max(0, (state.secondsLeft / SECONDS_PER_RUNG) * 100);
  bar.style.width = `${pct}%`;
  bar.classList.toggle('low', state.secondsLeft <= 5);
  $('timer-text').textContent =
    state.over ? '—' : `${Math.ceil(state.secondsLeft)}s left on this rope`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.over;
}

/** The line under the trail that tells the player what the next step needs. */
export function renderTarget(state) {
  const rung = state.trail.length;
  if (state.over) {
    $('target-info').textContent = '—';
    return;
  }
  const last = state.trail[state.trail.length - 1];
  const letter = last[last.length - 1];
  const len = rungLength(rung);
  $('target-info').textContent = `a ${len}-letter word starting with “${letter}”`;
  $('last-word').textContent = last;
}

/** A feedback line under the mountain: kind is '', 'good', 'bad' or 'hint'. */
export function setFeedback(text, kind = '') {
  const el = $('feedback');
  el.textContent = text;
  el.className = `feedback${kind ? ` ${kind}` : ''}`;
}

/** Fill the summit / game-over screen from the finished climb. */
export function renderEnd(state) {
  const summit = state.reachedSummit;
  $('end-title').textContent = summit ? 'SUMMIT! 🏔' : 'THE MOUNTAIN WINS';
  $('end-sub').textContent = summit
    ? `You climbed from ${START_WORD} to a ${rungLength(RUNG_COUNT - 1)}-letter word.`
    : `You reached step ${state.trail.length} of ${RUNG_COUNT} — the rope ran out.`;
  $('end-score').textContent = state.score;
  $('end-grade').textContent = state.grade;
  $('end-streak').textContent = state.bestStreak;
  $('end-hints').textContent = state.hintsUsed;
  $('end-time').textContent = `${Math.round(state.timeBanked)}s`;
  const trail = $('end-trail');
  trail.innerHTML = '';
  for (const word of state.trail) {
    const li = document.createElement('li');
    li.textContent = word;
    trail.appendChild(li);
  }
  $('end-note').textContent = summit
    ? 'Every word grew from the letter before it — and grew one letter longer. That is the whole game, and you played it to the top.'
    : 'Tip: the next word must start with the last letter of the one below it, and be exactly one letter longer. A hint (H) shows a word that fits.';
}
