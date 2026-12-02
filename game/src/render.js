// Wordmeld rendering: every screen the player sees, built as plain DOM.
// Screens: how-to-play, the blend in progress, the per-blend feedback, the end of game.
import { gradeFor, solvedCount, SECONDS_PER_BLEND } from "./game.js";

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clear(screen) {
  while (screen.firstChild) screen.removeChild(screen.firstChild);
}

export function renderHowTo(screen, onStart) {
  clear(screen);
  const panel = el("div", "panel");
  const title = el("h1", null, "Blend two words into one.");
  const tag = el("p", "tagline");
  tag.innerHTML =
    "Every answer is a <b>portmanteau</b> — two words melted together. " +
    "Your job: melt them back.";
  const rules = el("ol", "rule-list");
  const steps = [
    "Read the two parent words and the clue for what their blend means.",
    "Type the blend, letter by letter. A right letter locks in green; a wrong one just shakes — no penalty.",
    "Beat the 30-second timer. Streaks and fast solves pay bonus points. 10 blends per game.",
  ];
  steps.forEach((text, i) => {
    const li = el("li");
    const num = el("span", "num", String(i + 1));
    li.append(num, document.createTextNode(text));
    rules.append(li);
  });
  const example = el("div", "example");
  example.append(el("div", "ex-title", "WORKED EXAMPLE"));
  const words = el("div", "ex-words");
  const a = el("span", "a", "BREAKFAST");
  const plus = document.createTextNode(" + ");
  const b = el("span", "b", "LUNCH");
  const eq = el("span", "eq", " = BRUNCH");
  words.append(a, plus, b, eq);
  example.append(words);
  example.append(
    el("div", "ex-note", "“A late-morning meal.” BR takes the start, UNCH takes the end."),
  );
  const btn = el("button", "big-btn", "Start blending");
  btn.type = "button";
  btn.addEventListener("click", onStart);
  const note = el("p", "small-note", "Keyboard or mouse — type letters, or tap them below the tiles.");
  panel.append(title, tag, rules, example, btn, note);
  screen.append(panel);
  btn.focus();
}

function buildTiles(cur) {
  const wrap = el("div", "tiles");
  cur.filled.forEach((letter, i) => {
    const tile = el("div", "tile" + (i === 0 ? " given" : "") + (letter ? " filled" : ""));
    tile.textContent = letter ? letter.toUpperCase() : "";
    tile.dataset.pos = String(i);
    wrap.append(tile);
  });
  return wrap;
}

export function renderPlay(screen, state, handlers) {
  clear(screen);
  const cur = state.current;
  const blend = cur.blend;
  const panel = el("div", "panel");

  const parents = el("div", "parents");
  const cardA = el("div", "parent-card a");
  cardA.append(el("div", "label", "WORD 1"), el("div", "word", blend.a.toUpperCase()), el("div", "gloss", blend.aGloss));
  const cardB = el("div", "parent-card b");
  cardB.append(el("div", "label", "WORD 2"), el("div", "word", blend.b.toUpperCase()), el("div", "gloss", blend.bGloss));
  parents.append(cardA, el("div", "plus", "+"), cardB);

  const clue = el("p", "clue");
  clue.innerHTML = `Their blend means: <span class="def">“${blend.def}”</span>`;
  const tiles = buildTiles(cur);
  const hint = el("div", "tile-hint", `First letter given · ${blend.word.length} letters · type or tap`);

  const letters = el("div", "letters");
  LETTERS.forEach((letter) => {
    const key = el("button", "key", letter);
    key.type = "button";
    key.dataset.letter = letter;
    key.addEventListener("click", () => handlers.onLetter(letter));
    letters.append(key);
  });

  const actions = el("div", "actions");
  const eraseBtn = el("button", "action-btn", "⌫ Erase");
  eraseBtn.type = "button";
  eraseBtn.addEventListener("click", handlers.onErase);
  const hintBtn = el("button", "action-btn", `💡 Hint (${state.hintsLeft} left, −20 pts)`);
  hintBtn.type = "button";
  hintBtn.disabled = state.hintsLeft <= 0;
  hintBtn.addEventListener("click", handlers.onHint);
  actions.append(eraseBtn, hintBtn);

  panel.append(parents, clue, tiles, hint, letters, actions);
  screen.append(panel);
  screen._tiles = tiles;
  screen._hintBtn = hintBtn;
}

// Refresh just the tiles after a keystroke (cheap, keeps the buttons alive).
export function refreshTiles(screen, state) {
  const tiles = screen._tiles;
  if (!tiles) return;
  const cur = state.current;
  Array.from(tiles.children).forEach((tile, i) => {
    const letter = cur.filled[i];
    tile.textContent = letter ? letter.toUpperCase() : "";
    tile.classList.toggle("filled", Boolean(letter) && i !== 0);
    tile.classList.toggle("given", i === 0);
  });
  const hintBtn = screen._hintBtn;
  if (hintBtn) {
    hintBtn.disabled = state.hintsLeft <= 0;
    hintBtn.textContent = `💡 Hint (${state.hintsLeft} left, −20 pts)`;
  }
}

export function shakeTile(screen, state) {
  const tiles = screen._tiles;
  if (!tiles) return;
  const pos = state.current.filled.findIndex((c) => c === null);
  if (pos === -1) return;
  const tile = tiles.children[pos];
  tile.classList.remove("shake");
  void tile.offsetWidth; // restart the animation
  tile.classList.add("shake");
}

export function renderFeedback(screen, state, onNext) {
  clear(screen);
  const cur = state.current;
  const blend = cur.blend;
  const panel = el("div", "panel feedback");
  if (cur.status === "solved") {
    panel.append(el("h2", null, "Melded!"));
    const word = el("div", "meld-word");
    const aPart = el("span", "pa", blend.word.slice(0, blend.cut).toUpperCase());
    const bPart = el("span", "pb", blend.word.slice(blend.cut).toUpperCase());
    word.append(aPart, bPart);
    const eq = el("div", "equation");
    eq.innerHTML = `<b>${blend.a.toUpperCase()}</b> + <b>${blend.b.toUpperCase()}</b> = “${blend.def}”`;
    const points = el("div", "points", `+${cur.points} points`);
    const bd = cur.breakdown;
    const breakdown = el("div", "breakdown");
    breakdown.textContent =
      `Base ${bd.base} · letters +${bd.letters} · time +${bd.time} · streak +${bd.streak}`;
    panel.append(word, eq, points, breakdown);
  } else {
    panel.append(el("h2", null, "Time's up!"));
    const missed = el("div", "missed", `The blend was ${blend.word.toUpperCase()}`);
    const eq = el("div", "equation");
    eq.innerHTML = `<b>${blend.a.toUpperCase()}</b> + <b>${blend.b.toUpperCase()}</b> = “${blend.def}”`;
    panel.append(missed, eq);
  }
  const nextLabel = state.index + 1 >= state.blends.length ? "See my score" : "Next blend →";
  const btn = el("button", "big-btn", nextLabel);
  btn.type = "button";
  btn.addEventListener("click", onNext);
  panel.append(btn);
  screen.append(panel);
  btn.focus();
}

export function renderEnd(screen, state, onRestart) {
  clear(screen);
  const solved = solvedCount(state);
  const grade = gradeFor(solved);
  const panel = el("div", "panel");
  const title = el("h2", "end-title", solved >= 8 ? "Wordsmith!" : solved >= 5 ? "Nice melding!" : "Good effort!");
  const gradeEl = el("div", "end-grade center", grade);
  const scoreEl = el("div", "end-score", `${state.score} points · ${solved} of ${state.blends.length} blends solved`);
  const stats = el("div", "stats");
  const avg = solved > 0 ? Math.round(state.score / solved) : 0;
  const statData = [
    [String(solved), "blends solved"],
    [String(state.bestStreak), "best streak"],
    [String(state.hintsLeft), "hints left"],
    [String(avg), "avg pts / solve"],
  ];
  statData.forEach(([v, k]) => {
    const s = el("div", "stat");
    s.append(el("div", "v", v), el("div", "k", k));
    stats.append(s);
  });
  const list = el("div", "solved-list");
  list.append(el("h3", null, "Your blends"));
  const ul = el("ul");
  state.blends.forEach((blend, i) => {
    const res = state.results[i];
    const li = el("li", res && res.solved ? "" : "missed");
    const mark = res && res.solved ? "✓" : "✗";
    li.innerHTML = `${mark} <span class="w">${blend.word.toUpperCase()}</span> = ${blend.a} + ${blend.b}`;
    ul.append(li);
  });
  list.append(ul);
  const btn = el("button", "big-btn", "Play again");
  btn.type = "button";
  btn.addEventListener("click", onRestart);
  const wrap = el("div", "center");
  wrap.append(btn);
  panel.append(title, gradeEl, scoreEl, stats, list, wrap);
  screen.append(panel);
  btn.focus();
}

export function updateHud(state) {
  const hud = document.getElementById("hud");
  if (!hud) return;
  document.getElementById("hud-score").textContent = String(state.score);
  document.getElementById("hud-streak").textContent = String(state.streak);
  document.getElementById("hud-round").textContent = `${Math.min(state.index + 1, state.blends.length)}/${state.blends.length}`;
  document.getElementById("hud-hints").textContent = String(state.hintsLeft);
}

export function updateTimer(state) {
  const wrap = document.getElementById("timer-wrap");
  const bar = document.getElementById("timer-bar");
  const text = document.getElementById("timer-text");
  if (!wrap || !state.current) return;
  const left = Math.max(0, state.current.secondsLeft);
  const pct = (left / SECONDS_PER_BLEND) * 100;
  bar.style.width = `${pct}%`;
  bar.classList.toggle("low", left <= 10);
  text.textContent = state.current.status === "playing" ? `${Math.ceil(left)}s` : "—";
}

export function showHud(show) {
  document.getElementById("hud").hidden = !show;
  document.getElementById("timer-wrap").hidden = !show;
}

export function showTimer(show) {
  document.getElementById("timer-wrap").hidden = !show;
}
