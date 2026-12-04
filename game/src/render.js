// Letterforge — everything the player sees. One job: turn the game state
// into DOM. It never scores, never ticks the clock, never validates a word.
// Screens: start (how to play), play (the forge), roundEnd, gameEnd.
import { CONFIG, INGOTS } from './config.js';
import { hiddenCount } from './words.js';

// Every element the renderer touches, collected once at boot.
export function collectElements() {
  const byId = (id) => document.getElementById(id);
  return {
    app: byId('app'),
    start: byId('screen-start'),
    play: byId('screen-play'),
    roundEnd: byId('screen-roundend'),
    gameEnd: byId('screen-gameend'),
    help: byId('help-overlay'),
    roundBadge: byId('round-badge'),
    scoreNow: byId('score-now'),
    scoreTotal: byId('score-total'),
    timerBar: byId('timer-bar'),
    timerText: byId('timer-text'),
    heatFill: byId('heat-fill'),
    heatText: byId('heat-text'),
    ingotWord: byId('ingot-word'),
    ingotBlurb: byId('ingot-blurb'),
    tiles: byId('tiles'),
    current: byId('current-word'),
    currentHint: byId('current-hint'),
    feedback: byId('feedback'),
    forgeBtn: byId('btn-forge'),
    clearBtn: byId('btn-clear'),
    shuffleBtn: byId('btn-shuffle'),
    hintBtn: byId('btn-hint'),
    soundBtn: byId('btn-sound'),
    helpBtn: byId('btn-help'),
    startBtn: byId('btn-start'),
    nextBtn: byId('btn-next'),
    againBtn: byId('btn-again'),
    closeHelpBtn: byId('btn-close-help'),
    foundList: byId('found-list'),
    foundCount: byId('found-count'),
    roundTitle: byId('roundend-title'),
    roundScore: byId('roundend-score'),
    roundWords: byId('roundend-words'),
    roundBest: byId('roundend-best'),
    finalGrade: byId('final-grade'),
    finalTitle: byId('final-title'),
    finalScore: byId('final-score'),
    finalStats: byId('final-stats'),
    banner: byId('banner'),
  };
}

function tileHtml(letter, used, index) {
  return `<button class="tile${used ? ' used' : ''}" data-tile="${index}" aria-label="letter ${letter}">${letter}</button>`;
}

function currentHtml(letter, index) {
  return `<span class="current-letter" data-current="${index}">${letter}</span>`;
}

// The play screen, rebuilt from state on every change: the metal cools, the
// word grows, the found list fills — all of it is cheap to redraw whole.
export function renderPlay(els, s) {
  const ingot = INGOTS[s.roundIndex];
  els.roundBadge.textContent = `INGOT ${s.roundIndex + 1} / ${CONFIG.roundsPerGame}`;
  els.scoreNow.textContent = s.score;
  els.scoreTotal.textContent = s.totalScore + s.score;
  els.ingotWord.textContent = ingot.word;
  els.ingotBlurb.textContent = ingot.blurb;

  const frac = Math.max(0, s.timeLeft / CONFIG.secondsPerRound);
  els.timerBar.style.width = `${frac * 100}%`;
  els.timerBar.classList.toggle('low', s.timeLeft <= 10);
  els.timerText.textContent = `${Math.ceil(s.timeLeft)}s — the metal cools`;

  const heat = s.heat;
  els.heatFill.style.width = `${Math.min(100, ((heat - 1) / (CONFIG.comboCap - 1)) * 100)}%`;
  els.heatText.textContent = s.combo > 1 ? `HEAT x${heat.toFixed(1)} — ${s.combo} in a row!` : 'HEAT x1.0 — forge a word to stoke it';

  els.tiles.innerHTML = s.tiles.map((t, i) => tileHtml(t.letter, t.used, i)).join('');
  els.current.innerHTML =
    s.current.length > 0
      ? s.current.map((c, i) => currentHtml(c.letter, i)).join('')
      : '<span class="current-empty">type or tap letters, then ENTER to forge</span>';
  els.currentHint.textContent =
    s.current.length >= CONFIG.minWordLength
      ? `${s.current.length} letters — press ENTER to forge`
      : s.current.length > 0
        ? 'a word needs at least 3 letters'
        : '';

  els.feedback.textContent = s.message.text;
  els.feedback.className = `feedback ${s.message.kind}`;

  els.hintBtn.disabled = s.score + s.totalScore < CONFIG.hintCost;
  els.hintBtn.textContent = `💡 Quench — reveal a word (−${CONFIG.hintCost})`;

  els.foundCount.textContent = `${s.found.length} / ${hiddenCount(ingot.word)} words forged`;
  els.foundList.innerHTML =
    s.found.length === 0
      ? '<li class="found-empty">Nothing forged yet — the ingot is waiting.</li>'
      : s.found
          .map(
            (f) =>
              `<li class="found-word${f.masterwork ? ' masterwork' : ''}"><span>${f.word}</span><b>+${f.points}</b></li>`,
          )
          .join('');

  els.soundBtn.textContent = s.muted ? '🔇 Sound off' : '🔊 Sound on';
  if (s.banner) {
    els.banner.textContent = s.banner;
    els.banner.classList.add('show');
  } else {
    els.banner.classList.remove('show');
  }
}

export function renderRoundEnd(els, s) {
  const ingot = INGOTS[s.roundIndex];
  const roundScore = s.roundScores[s.roundIndex];
  const best = s.bestWord;
  els.roundTitle.textContent =
    s.roundIndex === CONFIG.roundsPerGame - 1 ? 'The last ingot cools' : `Ingot ${s.roundIndex + 1} — ${ingot.word} — done`;
  els.roundScore.textContent = `+${roundScore} this round · ${s.totalScore} total`;
  els.roundWords.textContent = `You forged ${s.found.length} of ${hiddenCount(ingot.word)} hidden words.`;
  els.roundBest.textContent = best ? `Best word: ${best.word} (+${best.points})` : 'No words forged this round.';
  els.nextBtn.textContent =
    s.roundIndex === CONFIG.roundsPerGame - 1 ? 'See your grade →' : `Next ingot: ${INGOTS[s.roundIndex + 1].word} →`;
}

export function renderGameEnd(els, s) {
  const grade = CONFIG.grades.find((g) => s.totalScore >= g.min);
  els.roundBadge.textContent = 'GAME OVER';
  els.finalGrade.textContent = grade.grade;
  els.finalTitle.textContent = grade.title;
  els.finalScore.textContent = `${s.totalScore} points`;
  const masterworks = s.allFound.filter((f) => f.masterwork).length;
  els.finalStats.innerHTML = [
    `<li><span>Words forged</span><b>${s.allFound.length} / 140</b></li>`,
    `<li><span>Best word</span><b>${s.bestWord ? `${s.bestWord.word} (+${s.bestWord.points})` : '—'}</b></li>`,
    `<li><span>Masterworks</span><b>${masterworks} / 3 ingots</b></li>`,
    `<li><span>Longest heat streak</span><b>${s.bestCombo} in a row</b></li>`,
  ].join('');
}

// Show exactly one screen; the help overlay floats above whichever is open.
export function showScreen(els, screen) {
  els.start.hidden = screen !== 'start';
  els.play.hidden = screen !== 'play';
  els.roundEnd.hidden = screen !== 'roundEnd';
  els.gameEnd.hidden = screen !== 'gameEnd';
}

export function showHelp(els, open) {
  els.help.hidden = !open;
}
