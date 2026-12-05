# Word Ascent ⛰

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chouuu12/build-a-word-game-20261203/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chouuu12/build-a-word-game-20261203/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[![Bounty](https://img.shields.io/badge/make.fun-bounty-8a5cf6)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Game](https://img.shields.io/badge/game-HTML5%20%2B%20TypeScript-ffb347)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Entry 3 for [Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)** — a make.fun bounty. Pot $100, top 10 paid.

## The twist

Climb a mountain one word at a time — and every word must **grow**:

1. Base camp gives you **SUN**.
2. Each step up, type a word that starts with the **last letter** of the word below it — and is **exactly one letter longer**.
3. `SUN → NEST → TIGER → ROCKET → TORNADO → OVERCOAT → TELESCOPE → EVERYTHING`
4. Reach the summit: 8 steps, from 3 letters to 10, beating a 20-second rope timer on every step.

Longer words score more (`length² × 10`), fast answers earn a time bonus, and every unbroken step builds your streak. Stuck? A hint (H) shows a word that fits — for 50 points.

## Play

Serve `game/` with any static server — no build, no network:

```sh
node serve.ts
# open http://localhost:8080
```

**Controls:** type letters, `Enter` to plant the word, `H` for a hint. Mouse works too (click Plant it / Hint).

## Files

- `game/index.html` — the page: title, mountain, input panel, summit screen
- `game/styles.css` — the dusk-mountain look
- `game/src/game.js` — the climb: state, rope timer, input, screenshot staging
- `game/src/chain.js` — climb rules and scoring
- `game/src/words.js` — the wordbook (~1,000 common words, 3–10 letters)
- `game/src/render.js` — trail, HUD, feedback and end screen
- `game/src/audio.js` — WebAudio bleeps (synthesized, no sound files)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` and writes `dossier.json`
- `screenshots/` — the three stills the judge sees (title, mid-climb, summit)

License: MIT.
