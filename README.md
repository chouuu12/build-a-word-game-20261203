[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chouuu12/build-a-word-game-20261203/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chouuu12/build-a-word-game-20261203/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# 🔥 Letterforge — forge words from molten letters

A word game about blacksmithing, built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Each round melts one word down to glowing letters. **Forge every word you can from those letters before the metal cools** — 60 seconds per ingot, three ingots (PLANET, GARDEN, STARDUST), 140 hidden words in all.

## The twist

- **Forge words** from the ingot's letters — type or tap the tiles, press ENTER.
- **HEAT combo:** forge words in a row without a miss and your multiplier climbs to ×2.0. One bad word and the forge goes cold.
- **Masterwork:** forge a word that uses *every* letter of the ingot (PLANET from PLANET) for a **+500 bonus**.
- **Quench:** stuck? Spend 25 points to reveal a hidden word.
- **Score:** a word is worth its length squared × 10, times the heat. Grades S–D at the end.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No install, no network, no account — just static files under `game/`.

## Controls

- **Keyboard:** type letters · **Enter** forge · **Backspace** erase · **Esc** clear
- **Mouse:** click tiles to build a word, click a letter in your word to take it back

## Files

- `game/index.html` — the page; `game/styles.css` — the forge look
- `game/src/config.js` — rounds, scoring, grades
- `game/src/words.js` — the 140 hand-picked words, per ingot
- `game/src/main.js` — the game: state, rules, scoring, clock
- `game/src/render.js` — everything the player sees
- `game/src/input.js` — keyboard and tile input
- `game/src/audio.js` — synthesized WebAudio sounds (no files)
- `game/src/random.js` — seeded shuffle · `game/src/shots.js` — screenshot states
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 real renders: mid-game (cover), how-to, masterwork, final grade

## License

MIT — see [LICENSE](LICENSE).
