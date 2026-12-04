// Letterforge — canned states for screenshots (?shot=start|play|masterwork|end).
// The shots are real renders of the game, with the state preset so each one
// shows a different moment: the how-to screen, a round in full swing, the
// masterwork flash, and the final grade. Seeded (?seed=) so a shot retakes
// exactly. Nothing here changes how the game plays.
import { CONFIG, INGOTS } from './config.js';
import { makeRng, shuffled } from './random.js';
import { renderPlay, renderGameEnd, showScreen } from './render.js';

function setRound(state, roundIndex, seed) {
  const ingot = INGOTS[roundIndex];
  const rng = makeRng(seed);
  state.roundIndex = roundIndex;
  state.tiles = shuffled(
    ingot.word.split('').map((letter, i) => ({ letter, used: false, id: i })),
    rng,
  );
  state.current = [];
  state.found = [];
  state.score = 0;
  state.combo = 0;
  state.heat = 1;
  state.timeLeft = CONFIG.secondsPerRound;
  state.message = { text: '', kind: 'info' };
  state.banner = null;
  clearInterval(state.timerId);
  state.timerId = null;
}

function useTiles(state, word) {
  for (const ch of word) {
    const tile = state.tiles.find((t) => !t.used && t.letter === ch);
    if (!tile) return;
    tile.used = true;
    state.current.push(tile);
  }
}

export function applyShot(game, els, params) {
  const shot = params.get('shot');
  if (!shot) return;
  const seed = Number(params.get('seed') || 1);
  const s = game.state;

  if (shot === 'start') {
    // The how-to screen, exactly as a new player sees it.
    return;
  }

  if (shot === 'play') {
    // Round 2, mid-forge: words already on the board, a word half typed,
    // the heat meter stoked, 34 seconds left on the clock.
    game.startGame();
    setRound(s, 1, seed);
    s.found = [
      { word: 'GARDEN', points: 860, masterwork: true, hint: false },
      { word: 'DANGER', points: 932, masterwork: true, hint: false },
      { word: 'GRADE', points: 350, masterwork: false, hint: false },
      { word: 'GRAND', points: 400, masterwork: false, hint: false },
      { word: 'RANGE', points: 450, masterwork: false, hint: false },
      { word: 'ANGER', points: 500, masterwork: false, hint: false },
      { word: 'DEAR', points: 320, masterwork: false, hint: false },
      { word: 'EARN', points: 320, masterwork: false, hint: false },
      { word: 'READ', points: 320, masterwork: false, hint: false },
    ];
    s.score = 4452;
    s.totalScore = 1870;
    s.combo = 9;
    s.heat = 2.0;
    s.timeLeft = 34;
    s.message = { text: '+320 — READ (4 letters, heat x2.0)', kind: 'good' };
    useTiles(s, 'NEAR');
    s.screen = 'play';
    renderPlay(els, s);
    return;
  }

  if (shot === 'masterwork') {
    // Round 3, the moment STARDUST is forged: the banner is up, the whole
    // ingot glows, the score jumps.
    game.startGame();
    setRound(s, 2, seed);
    s.found = [
      { word: 'STARDUST', points: 1140, masterwork: true, hint: false },
      { word: 'START', points: 300, masterwork: false, hint: false },
      { word: 'TRUST', points: 350, masterwork: false, hint: false },
      { word: 'DUST', points: 256, masterwork: false, hint: false },
      { word: 'STAR', points: 288, masterwork: false, hint: false },
    ];
    s.score = 2334;
    s.totalScore = 4884;
    s.combo = 5;
    s.heat = 1.8;
    s.timeLeft = 41;
    s.message = { text: 'MASTERWORK! STARDUST uses every letter — +500 bonus!', kind: 'masterwork' };
    s.banner = '🔥 MASTERWORK — STARDUST +1140 🔥';
    s.screen = 'play';
    renderPlay(els, s);
    return;
  }

  if (shot === 'end') {
    // The final grade screen after a strong game.
    game.startGame();
    s.screen = 'gameEnd';
    s.totalScore = 9840;
    s.roundScores = [1870, 3014, 4956];
    s.allFound = [
      { word: 'PLANET', points: 860, masterwork: true, hint: false },
      { word: 'PLANT', points: 250, masterwork: false, hint: false },
      { word: 'PLATE', points: 250, masterwork: false, hint: false },
      { word: 'PLANE', points: 250, masterwork: false, hint: false },
      { word: 'PANEL', points: 250, masterwork: false, hint: false },
      { word: 'LEAPT', points: 250, masterwork: false, hint: false },
      { word: 'LEAP', points: 192, masterwork: false, hint: false },
      { word: 'PALE', points: 192, masterwork: false, hint: false },
      { word: 'NEAT', points: 192, masterwork: false, hint: false },
      { word: 'LANE', points: 192, masterwork: false, hint: false },
      { word: 'GARDEN', points: 860, masterwork: true, hint: false },
      { word: 'DANGER', points: 932, masterwork: true, hint: false },
      { word: 'GRADE', points: 350, masterwork: false, hint: false },
      { word: 'GRAND', points: 400, masterwork: false, hint: false },
      { word: 'RANGE', points: 450, masterwork: false, hint: false },
      { word: 'ANGER', points: 500, masterwork: false, hint: false },
      { word: 'DEAR', points: 320, masterwork: false, hint: false },
      { word: 'EARN', points: 320, masterwork: false, hint: false },
      { word: 'READ', points: 320, masterwork: false, hint: false },
      { word: 'STARDUST', points: 1140, masterwork: true, hint: false },
      { word: 'START', points: 300, masterwork: false, hint: false },
      { word: 'TRUST', points: 350, masterwork: false, hint: false },
      { word: 'DUST', points: 256, masterwork: false, hint: false },
      { word: 'STAR', points: 288, masterwork: false, hint: false },
      { word: 'STATUS', points: 432, masterwork: false, hint: false },
      { word: 'STRUT', points: 350, masterwork: false, hint: false },
      { word: 'DARTS', points: 300, masterwork: false, hint: false },
      { word: 'RUST', points: 192, masterwork: false, hint: false },
    ];
    s.bestWord = { word: 'STARDUST', points: 1140, masterwork: true, hint: false };
    s.bestCombo = 6;
    renderGameEnd(els, s);
    showScreen(els, 'gameEnd');
  }
}
