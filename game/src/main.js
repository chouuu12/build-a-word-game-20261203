// Wordmeld boot: screen state machine, timer loop, sounds and screenshot modes.
// Screens: "howto" -> "play" -> "feedback" -> ... -> "end". ?shot=start|play|end
// jumps straight to a fixed scene so screenshots are reproducible.
import { BLENDS, pickBlends } from "./blends.js";
import { mulberry32, seedFromUrl } from "./random.js";
import {
  newGame,
  startBlend,
  typeLetter,
  eraseLetter,
  useHint,
  nextBlend,
  tick,
  SECONDS_PER_BLEND,
} from "./game.js";
import {
  renderHowTo,
  renderPlay,
  refreshTiles,
  shakeTile,
  renderFeedback,
  renderEnd,
  updateHud,
  updateTimer,
  showHud,
  showTimer,
} from "./render.js";
import { attachKeyboard } from "./input.js";
import {
  setMuted,
  isMuted,
  playKey,
  playBad,
  playHint,
  playSolve,
  playTimeout,
  playWin,
} from "./sound.js";
import { shotState } from "./shots.js";

const screen = document.getElementById("screen");
const muteBtn = document.getElementById("mute-btn");
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

let state;
let mode = "howto"; // howto | play | feedback | end
let timerId = null;
let lastTick = 0;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  lastTick = performance.now();
  timerId = setInterval(() => {
    const now = performance.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    if (mode !== "play") return;
    if (tick(state, dt) === "timeout") {
      playTimeout();
      showFeedback();
    }
    updateTimer(state);
  }, 100);
}

function showHowTo() {
  mode = "howto";
  stopTimer();
  showHud(false);
  renderHowTo(screen, () => {
    startGame();
  });
}

function startGame() {
  const rng = mulberry32(seedFromUrl());
  state = newGame(pickBlends(rng));
  startBlend(state);
  showPlay();
}

function showPlay() {
  mode = "play";
  showHud(true);
  updateHud(state);
  updateTimer(state);
  renderPlay(screen, state, {
    onLetter: handleLetter,
    onErase: handleErase,
    onHint: handleHint,
  });
  startTimer();
}

function handleLetter(letter) {
  if (mode !== "play") return;
  const result = typeLetter(state, letter);
  if (result === "wrong") {
    playBad();
    shakeTile(screen, state);
  } else if (result === "ok") {
    playKey();
    refreshTiles(screen, state);
  } else if (result === "solved") {
    playSolve();
    refreshTiles(screen, state);
    updateHud(state);
    showFeedback();
  }
  updateHud(state);
}

function handleErase() {
  if (mode !== "play") return;
  if (eraseLetter(state)) {
    playKey();
    refreshTiles(screen, state);
  }
}

function handleHint() {
  if (mode !== "play") return;
  if (useHint(state)) {
    playHint();
    refreshTiles(screen, state);
    updateHud(state);
    if (state.current.status === "solved") {
      playSolve();
      showFeedback();
    }
  }
}

function showFeedback() {
  mode = "feedback";
  stopTimer();
  updateHud(state);
  updateTimer(state);
  renderFeedback(screen, state, () => {
    if (nextBlend(state)) {
      showPlay();
    } else {
      showEnd();
    }
  });
}

function showEnd() {
  mode = "end";
  stopTimer();
  showHud(true);
  showTimer(false);
  updateHud(state);
  playWin();
  renderEnd(screen, state, () => {
    startGame();
  });
}

// Keyboard: letters/erase act in play; Enter/Space advances from feedback.
attachKeyboard({
  onLetter: handleLetter,
  onErase: handleErase,
  onAdvance: () => {
    if (mode === "feedback") {
      const btn = screen.querySelector(".big-btn");
      if (btn) btn.click();
      return true;
    }
    if (mode === "howto") {
      const btn = screen.querySelector(".big-btn");
      if (btn) btn.click();
      return true;
    }
    return false;
  },
});

muteBtn.addEventListener("click", () => {
  setMuted(!isMuted());
  muteBtn.textContent = isMuted() ? "Sound: off" : "Sound: on";
});

// Screenshot modes: fixed scenes, no timer running, no sound.
if (shot === "play" || shot === "end") {
  state = shotState(shot);
  showHud(true);
  updateHud(state);
  if (shot === "play") {
    mode = "play";
    updateTimer(state);
    renderPlay(screen, state, {
      onLetter: handleLetter,
      onErase: handleErase,
      onHint: handleHint,
    });
  } else {
    mode = "end";
    showTimer(false);
    renderEnd(screen, state, () => startGame());
  }
} else {
  showHowTo();
}
