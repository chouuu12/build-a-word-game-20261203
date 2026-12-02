// Wordmeld game state: blends, scoring, streaks, hints and the per-blend timer.
// Pure logic — no DOM here — so the rules can be tested on their own.
export const BLENDS_PER_GAME = 10;
export const SECONDS_PER_BLEND = 30;
export const HINTS_PER_GAME = 3;
export const HINT_COST = 20;
export const BASE_POINTS = 100;
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_SECOND_LEFT = 3;
export const STREAK_STEP = 25;
export const STREAK_CAP = 100;

export function newGame(blends) {
  return {
    blends,
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINTS_PER_GAME,
    results: [],
    current: null,
    over: false,
  };
}

export function currentBlend(state) {
  return state.blends[state.index];
}

export function startBlend(state) {
  const blend = currentBlend(state);
  const filled = new Array(blend.word.length).fill(null);
  filled[0] = blend.word[0]; // the first letter is given away
  state.current = { blend, filled, secondsLeft: SECONDS_PER_BLEND, status: "playing" };
  return state.current;
}

// Type one letter into the next empty tile. Returns "ok", "wrong" or "solved".
export function typeLetter(state, letter) {
  const cur = state.current;
  if (!cur || cur.status !== "playing") return "idle";
  const answer = cur.blend.word;
  const pos = cur.filled.findIndex((c) => c === null);
  if (pos === -1) return "idle";
  if (letter.toLowerCase() !== answer[pos]) return "wrong";
  cur.filled[pos] = letter.toLowerCase();
  if (cur.filled.every((c) => c !== null)) {
    solveBlend(state);
    return "solved";
  }
  return "ok";
}

export function eraseLetter(state) {
  const cur = state.current;
  if (!cur || cur.status !== "playing") return false;
  for (let i = cur.filled.length - 1; i > 0; i--) {
    if (cur.filled[i] !== null) {
      cur.filled[i] = null;
      return true;
    }
  }
  return false;
}

// Reveal the next hidden letter. Costs points, limited per game.
export function useHint(state) {
  const cur = state.current;
  if (!cur || cur.status !== "playing" || state.hintsLeft <= 0) return false;
  const pos = cur.filled.findIndex((c) => c === null);
  if (pos === -1) return false;
  cur.filled[pos] = cur.blend.word[pos];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  if (cur.filled.every((c) => c !== null)) solveBlend(state);
  return true;
}

function solveBlend(state) {
  const cur = state.current;
  const word = cur.blend.word;
  const timeBonus = Math.round(cur.secondsLeft) * POINTS_PER_SECOND_LEFT;
  const streakBonus = Math.min(state.streak * STREAK_STEP, STREAK_CAP);
  const points =
    BASE_POINTS + word.length * POINTS_PER_LETTER + timeBonus + streakBonus;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.score += points;
  cur.status = "solved";
  cur.points = points;
  cur.breakdown = {
    base: BASE_POINTS,
    letters: word.length * POINTS_PER_LETTER,
    time: timeBonus,
    streak: streakBonus,
  };
  state.results.push({ blend: word, solved: true, points });
  return cur;
}

export function timeOutBlend(state) {
  const cur = state.current;
  if (!cur || cur.status !== "playing") return null;
  cur.status = "missed";
  state.streak = 0;
  state.results.push({ blend: cur.blend.word, solved: false, points: 0 });
  return cur;
}

// Advance to the next blend; returns false when the game is over.
export function nextBlend(state) {
  state.index += 1;
  if (state.index >= state.blends.length) {
    state.over = true;
    return false;
  }
  startBlend(state);
  return true;
}

// One timer tick (dt in seconds). Returns "timeout" when time runs out.
export function tick(state, dt) {
  const cur = state.current;
  if (!cur || cur.status !== "playing") return null;
  cur.secondsLeft = Math.max(0, cur.secondsLeft - dt);
  if (cur.secondsLeft <= 0) {
    timeOutBlend(state);
    return "timeout";
  }
  return null;
}

export function gradeFor(solvedCount) {
  if (solvedCount >= 10) return "S";
  if (solvedCount >= 8) return "A";
  if (solvedCount >= 6) return "B";
  if (solvedCount >= 4) return "C";
  return "D";
}

export function solvedCount(state) {
  return state.results.filter((r) => r.solved).length;
}
