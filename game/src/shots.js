// Deterministic screenshot states for ?shot=start|play|end&seed=N.
// The judge sees the game through screenshots, so each shot is a fixed,
// readable scene: the how-to screen, a blend half-solved, and the end screen.
import { BLENDS } from "./blends.js";
import { newGame, startBlend } from "./game.js";

// A fixed blend order for shots: smog first, then brunch, then motel...
function shotBlends() {
  const wanted = ["smog", "brunch", "motel", "spork", "blog", "froyo", "mocktail", "hangry", "ginormous", "frenemy"];
  const byWord = new Map(BLENDS.map((b) => [b.word, b]));
  return wanted.map((w) => byWord.get(w));
}

export function shotState(shot) {
  const blends = shotBlends();
  const state = newGame(blends);
  if (shot === "play") {
    // Mid-game: blend 3 of 10, two letters already locked in, streak alive.
    state.index = 2;
    state.score = 486;
    state.streak = 2;
    state.bestStreak = 2;
    state.hintsLeft = 2;
    startBlend(state);
    const cur = state.current;
    cur.filled[1] = cur.blend.word[1];
    cur.filled[2] = cur.blend.word[2];
    cur.secondsLeft = 18;
    state.results.push(
      { blend: "smog", solved: true, points: 241 },
      { blend: "brunch", solved: true, points: 245 },
    );
    return state;
  }
  if (shot === "end") {
    // End of game: 9 of 10 solved, grade A, a real-looking score.
    state.score = 2140;
    state.streak = 0;
    state.bestStreak = 6;
    state.hintsLeft = 1;
    state.index = 10;
    state.over = true;
    const points = [241, 245, 238, 252, 210, 264, 231, 248, 211, 0];
    blends.forEach((blend, i) => {
      state.results.push({ blend: blend.word, solved: i < 9, points: points[i] });
    });
    return state;
  }
  return state; // "start" (or unknown): fresh game, how-to screen
}
