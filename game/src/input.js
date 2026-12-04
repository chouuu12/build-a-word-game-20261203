// Letterforge — keyboard and tile input. One job: turn key presses and
// tile clicks into calls on the game (add a letter, erase one, forge the
// word, shuffle the tiles). It never touches scoring or the timer.
export function bindInput(game, els) {
  // Typing letters: each key appends that letter if the ingot still has one
  // spare; Enter forges, Backspace erases, Escape clears the whole word.
  document.addEventListener('keydown', (event) => {
    if (game.screen !== 'play') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      game.addLetter(key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Enter') {
      game.forgeWord();
      event.preventDefault();
    } else if (key === 'Backspace') {
      game.eraseLetter();
      event.preventDefault();
    } else if (key === 'Escape') {
      game.clearWord();
      event.preventDefault();
    }
  });

  // Clicking a letter tile adds it; clicking a letter already in the word
  // takes that one back out.
  els.tiles.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (!tile || game.screen !== 'play') return;
    game.toggleTile(Number(tile.dataset.tile));
  });

  els.current.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-current]');
    if (!tile || game.screen !== 'play') return;
    game.removeCurrentLetter(Number(tile.dataset.current));
  });

  els.forgeBtn.addEventListener('click', () => game.forgeWord());
  els.clearBtn.addEventListener('click', () => game.clearWord());
  els.shuffleBtn.addEventListener('click', () => game.shuffleTiles());
  els.hintBtn.addEventListener('click', () => game.useHint());
  els.soundBtn.addEventListener('click', () => game.toggleSound());
  els.helpBtn.addEventListener('click', () => game.showHelp());
  els.startBtn.addEventListener('click', () => game.startGame());
  els.nextBtn.addEventListener('click', () => game.nextRound());
  els.againBtn.addEventListener('click', () => game.startGame());
  els.closeHelpBtn.addEventListener('click', () => game.hideHelp());
}
