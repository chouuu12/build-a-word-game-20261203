// Word Ascent — the climb itself: state, the rope timer, keyboard input,
// hints, and the ?shot= hook that stages deterministic screenshots.
// One small word game, start to finish: title -> 8 steps -> summit.

import { START_WORD, RUNG_COUNT, SECONDS_PER_RUNG, MAX_HINTS, HINT_COST, hintWord } from './words.js';
import { newClimb, rejectionReason, stepPoints, gradeFor, rungLength } from './chain.js';
import { playStep, playReject, playSummit, playTick } from './audio.js';
import { showScreen, renderTrail, renderHud, renderTarget, setFeedback, renderEnd } from './render.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // start | play | end — stages a still for screenshots

let state = newClimb();
let timerId = null;
let lastTickSecond = -1;

/** (Re)draw everything from the current climb state. */
function draw() {
  renderTrail(state.trail);
  renderHud(state);
  renderTarget(state);
}

/** Stop the rope timer. */
function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

/** Start the 20-second rope for the current step. */
function startTimer() {
  stopTimer();
  state.secondsLeft = SECONDS_PER_RUNG;
  lastTickSecond = -1;
  timerId = window.setInterval(() => {
    state.secondsLeft = Math.max(0, state.secondsLeft - 0.25);
    const whole = Math.ceil(state.secondsLeft);
    if (state.secondsLeft <= 5 && whole !== lastTickSecond) {
      lastTickSecond = whole;
      playTick();
    }
    if (state.secondsLeft <= 0) {
      stopTimer();
      endClimb(false, 'The rope ran out — the mountain keeps this step.');
      return;
    }
    renderHud(state);
  }, 250);
}

/** Plant the word in the input box as the next step, if it is legal. */
function plantWord() {
  if (state.over) return;
  const input = $('word-input');
  const word = input.value.trim().toUpperCase();
  const reason = rejectionReason(word, state.trail);
  if (reason) {
    playReject();
    setFeedback(reason, 'bad');
    input.select();
    return;
  }
  const points = stepPoints(word, state.secondsLeft, state.streak);
  state.score += points.total;
  state.timeBanked += state.secondsLeft;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.trail.push(word);
  playStep();
  input.value = '';
  if (state.trail.length >= RUNG_COUNT) {
    state.reachedSummit = true;
    stopTimer();
    endClimb(true, `Summit! “${word}” plants the flag. +${points.total} pts`);
    return;
  }
  setFeedback(
    `“${word}” climbs! +${points.total} pts (${points.base} word + ${points.timeBonus} speed + ${points.streakBonus} streak)`,
    'good',
  );
  draw();
  startTimer();
  input.focus();
}

/** Spend a hint: reveal one book word that fits the next step. */
function useHint() {
  if (state.over || state.hintsLeft <= 0) return;
  const last = state.trail[state.trail.length - 1];
  const letter = last[last.length - 1];
  const word = hintWord(letter, rungLength(state.trail.length));
  if (!word) {
    setFeedback('No hint in the wordbook for this step — the trail is yours.', 'hint');
    return;
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  playStep();
  $('word-input').value = word;
  setFeedback(`Hint: “${word}” fits this step (−${HINT_COST} pts). Press Enter to plant it.`, 'hint');
  draw();
  $('word-input').focus();
  $('word-input').select();
}

/** Finish the climb, summit or not, and show the end screen. */
function endClimb(summit, line) {
  state.over = true;
  state.reachedSummit = summit;
  state.grade = gradeFor(state.score, summit);
  stopTimer();
  if (summit) playSummit();
  setFeedback(line, summit ? 'good' : 'bad');
  draw();
  renderEnd(state);
  window.setTimeout(() => showScreen('end'), summit ? 900 : 400);
}

/** Begin a fresh climb from base camp. */
function startClimb() {
  state = newClimb();
  $('word-input').value = '';
  showScreen('play');
  setFeedback('Type a word to take the next step.');
  draw();
  startTimer();
  $('word-input').focus();
}

// ---- wiring ----
$('btn-start').addEventListener('click', startClimb);
$('btn-again').addEventListener('click', startClimb);
$('btn-plant').addEventListener('click', plantWord);
$('btn-hint').addEventListener('click', useHint);
$('word-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') plantWord();
  if (event.key.toLowerCase() === 'h' && event.ctrlKey) {
    event.preventDefault();
    useHint();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'h' && !event.ctrlKey && !event.metaKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && !state.over && !$('screen-play').classList.contains('hidden')) useHint();
  }
});

// ---- screenshot staging: deterministic stills, no timer running ----
function stageShot() {
  if (SHOT === 'start') {
    showScreen('title');
    return;
  }
  if (SHOT === 'play') {
    // Mid-climb: four words on the trail, the fifth typed and ready.
    state = newClimb();
    state.trail = ['SUN', 'NEST', 'TIGER', 'ROCKET'];
    state.score = 1085;
    state.streak = 3;
    state.bestStreak = 3;
    state.secondsLeft = 14;
    state.hintsLeft = 3;
    showScreen('play');
    draw();
    $('word-input').value = 'TORNADO';
    setFeedback('“ROCKET” climbs! +480 pts (360 word + 70 speed + 50 streak)', 'good');
    return;
  }
  if (SHOT === 'end') {
    // Summit: the full trail, a strong score, grade S.
    state = newClimb();
    state.trail = ['SUN', 'NEST', 'TIGER', 'ROCKET', 'TORNADO', 'OVERCOAT', 'TELESCOPE', 'EVERYTHING'];
    state.score = 4655;
    state.streak = 7;
    state.bestStreak = 7;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeBanked = 84;
    state.over = true;
    state.reachedSummit = true;
    state.grade = 'S';
    showScreen('end');
    renderEnd(state);
    return;
  }
  showScreen('title');
}

stageShot();
