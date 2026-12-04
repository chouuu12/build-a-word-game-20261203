// Letterforge — the game itself: state, rules, scoring, the clock.
// One job: decide what happens when the player acts. Rendering lives in
// render.js, input in input.js, words in words.js, sound in audio.js.
import { CONFIG, INGOTS } from './config.js';
import { wordSet, fitsIngot } from './words.js';
import { makeRng, shuffled } from './random.js';
import { sound } from './audio.js';
import { collectElements, renderPlay, renderRoundEnd, renderGameEnd, showScreen, showHelp } from './render.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);

function freshState() {
  return {
    screen: 'start',
    roundIndex: 0,
    tiles: [],
    current: [],
    found: [],
    allFound: [],
    score: 0,
    totalScore: 0,
    combo: 0,
    bestCombo: 0,
    heat: 1,
    timeLeft: CONFIG.secondsPerRound,
    message: { text: 'The ingot glows. Forge your first word!', kind: 'info' },
    banner: null,
    muted: false,
    helpOpen: false,
    roundScores: [0, 0, 0],
    bestWord: null,
    timerId: null,
    endAt: 0,
    lastTickSecond: -1,
  };
}

export function createGame() {
  const els = collectElements();
  const s = freshState();
  const rng = makeRng(seed);
  let set = wordSet(INGOTS[0].word);

  function render() {
    if (s.screen === 'play') renderPlay(els, s);
    else if (s.screen === 'roundEnd') renderRoundEnd(els, s);
    else if (s.screen === 'gameEnd') renderGameEnd(els, s);
    showScreen(els, s.screen);
    showHelp(els, s.helpOpen);
  }

  function startTimer() {
    stopTimer();
    s.endAt = Date.now() + CONFIG.secondsPerRound * 1000;
    s.timerId = setInterval(() => {
      s.timeLeft = Math.max(0, (s.endAt - Date.now()) / 1000);
      const whole = Math.ceil(s.timeLeft);
      if (s.timeLeft <= 10 && whole !== s.lastTickSecond) {
        s.lastTickSecond = whole;
        sound.tick();
      }
      if (s.timeLeft <= 0) endRound();
      else if (s.screen === 'play') renderPlay(els, s);
    }, 100);
  }

  function stopTimer() {
    if (s.timerId !== null) clearInterval(s.timerId);
    s.timerId = null;
  }

  function startRound() {
    const ingot = INGOTS[s.roundIndex];
    set = wordSet(ingot.word);
    s.tiles = shuffled(
      ingot.word.split('').map((letter, i) => ({ letter, used: false, id: i })),
      rng,
    );
    s.current = [];
    s.found = [];
    s.score = 0;
    s.combo = 0;
    s.heat = 1;
    s.timeLeft = CONFIG.secondsPerRound;
    s.message = { text: `Ingot ${s.roundIndex + 1}: ${ingot.word} — forge words from its letters!`, kind: 'info' };
    s.banner = null;
    s.screen = 'play';
    render();
    startTimer();
  }

  function flashBanner(text) {
    s.banner = text;
    renderPlay(els, s);
    setTimeout(() => {
      s.banner = null;
      if (s.screen === 'play') renderPlay(els, s);
    }, 2600);
  }

  const game = {
    state: s,
    get screen() {
      return s.screen;
    },

    startGame() {
      const keep = freshState();
      Object.assign(s, keep);
      s.totalScore = 0;
      s.allFound = [];
      startRound();
    },

    addLetter(ch) {
      if (s.screen !== 'play') return;
      const tile = s.tiles.find((t) => !t.used && t.letter === ch);
      if (!tile) return;
      tile.used = true;
      s.current.push(tile);
      renderPlay(els, s);
    },

    toggleTile(id) {
      if (s.screen !== 'play') return;
      const tile = s.tiles.find((t) => t.id === id);
      if (!tile) return;
      if (tile.used) {
        const at = s.current.indexOf(tile);
        if (at !== -1) s.current.splice(at, 1);
        tile.used = false;
      } else {
        tile.used = true;
        s.current.push(tile);
      }
      renderPlay(els, s);
    },

    removeCurrentLetter(pos) {
      if (s.screen !== 'play') return;
      const tile = s.current[pos];
      if (!tile) return;
      tile.used = false;
      s.current.splice(pos, 1);
      renderPlay(els, s);
    },

    eraseLetter() {
      if (s.screen !== 'play') return;
      const tile = s.current.pop();
      if (tile) tile.used = false;
      renderPlay(els, s);
    },

    clearWord() {
      if (s.screen !== 'play') return;
      for (const tile of s.current) tile.used = false;
      s.current = [];
      renderPlay(els, s);
    },

    shuffleTiles() {
      if (s.screen !== 'play') return;
      s.tiles = shuffled(s.tiles, rng);
      renderPlay(els, s);
    },

    forgeWord() {
      if (s.screen !== 'play' || s.current.length === 0) return;
      const word = s.current.map((t) => t.letter).join('');
      const ingot = INGOTS[s.roundIndex];
      const fail = (text) => {
        s.combo = 0;
        s.heat = 1;
        s.message = { text, kind: 'bad' };
        sound.reject();
        for (const tile of s.current) tile.used = false;
        s.current = [];
        renderPlay(els, s);
      };
      if (word.length < CONFIG.minWordLength) return fail(`"${word}" is too short — a word needs at least ${CONFIG.minWordLength} letters.`);
      if (!fitsIngot(word, ingot.word)) return fail(`"${word}" uses letters the ${ingot.word} ingot does not have.`);
      if (s.found.some((f) => f.word === word)) return fail(`"${word}" is already forged — find another.`);
      if (!set.has(word.toLowerCase())) return fail(`"${word}" is not a word the forge knows — try another.`);
      // Forged! Length squared, times ten, times the heat combo.
      s.combo += 1;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.heat = Math.min(CONFIG.comboCap, 1 + CONFIG.comboStep * (s.combo - 1));
      let points = Math.round(word.length * word.length * CONFIG.pointsPerLetterSquared * s.heat);
      const masterwork = word.length === ingot.word.length;
      if (masterwork) points += CONFIG.masterworkBonus;
      s.score += points;
      const entry = { word, points, masterwork, hint: false };
      s.found.push(entry);
      if (!s.bestWord || points > s.bestWord.points) s.bestWord = entry;
      for (const tile of s.current) tile.used = false;
      s.current = [];
      if (masterwork) {
        s.message = { text: `MASTERWORK! ${word} uses every letter — +${CONFIG.masterworkBonus} bonus!`, kind: 'masterwork' };
        sound.masterwork();
        flashBanner(`🔥 MASTERWORK — ${word} +${points} 🔥`);
      } else {
        s.message = {
          text: `+${points} — ${word} (${word.length} letters${s.combo > 1 ? `, heat x${s.heat.toFixed(1)}` : ''})`,
          kind: 'good',
        };
        if (s.combo >= 3) sound.combo();
        else sound.forge();
      }
      renderPlay(els, s);
    },

    useHint() {
      if (s.screen !== 'play') return;
      const foundWords = new Set(s.found.map((f) => f.word));
      const hidden = [...set].filter((w) => !foundWords.has(w.toUpperCase())).sort((a, b) => a.length - b.length);
      if (hidden.length === 0) {
        s.message = { text: 'Every word in this ingot is already forged!', kind: 'info' };
        renderPlay(els, s);
        return;
      }
      if (s.score + s.totalScore < CONFIG.hintCost) {
        s.message = { text: `A quench costs ${CONFIG.hintCost} points — forge a word first.`, kind: 'bad' };
        renderPlay(els, s);
        return;
      }
      let cost = CONFIG.hintCost;
      const fromRound = Math.min(s.score, cost);
      s.score -= fromRound;
      cost -= fromRound;
      s.totalScore -= cost;
      const word = hidden[0].toUpperCase();
      s.found.push({ word, points: 0, masterwork: false, hint: true });
      s.message = { text: `Quench — the forge whispers: ${word} (−${CONFIG.hintCost})`, kind: 'info' };
      sound.forge();
      renderPlay(els, s);
    },

    toggleSound() {
      s.muted = sound.toggleMute();
      renderPlay(els, s);
    },

    showHelp() {
      s.helpOpen = true;
      showHelp(els, true);
    },

    hideHelp() {
      s.helpOpen = false;
      showHelp(els, false);
    },

    nextRound() {
      if (s.roundIndex < CONFIG.roundsPerGame - 1) {
        s.roundIndex += 1;
        startRound();
      } else {
        s.screen = 'gameEnd';
        render();
      }
    },
  };

  function endRound() {
    stopTimer();
    s.roundScores[s.roundIndex] = s.score;
    s.totalScore += s.score;
    s.allFound.push(...s.found);
    sound.bell();
    s.screen = 'roundEnd';
    render();
  }

  bindInput(game, els);
  render();
  applyShot(game, els, params);
  // A handle for the end-to-end self test (and for curious players).
  window.__letterforge = { state: s, game, CONFIG };
  return game;
}

createGame();
