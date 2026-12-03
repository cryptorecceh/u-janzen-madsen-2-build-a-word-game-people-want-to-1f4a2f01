# SPLICE! — the word-splice game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cryptorecceh/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cryptorecceh/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Two words share letters. Find the seam — type the ONE word they splice into. A small, original word game that runs in desktop Chrome with no install and no network.

## The twist

Not Wordle, not an anagram: the puzzle is the overlap itself. The suffix of word A **is** the prefix of word B, and those shared letters are written once:

- TEA + EACH = **TEACH** (the “EA” is shared)
- PLAN + ANT = **PLANT** (the “AN” is shared)
- STAR + TART = **START** (the “TAR” is shared)
- MATH + ATHLETE = **MATHLETE**

10 rounds, 30 seconds each, 3 hearts. A correct splice scores 100 points plus a speed bonus and a streak bonus. A wrong guess shows per-letter feedback (green = right letter, right place; amber = in the word, wrong place; grey = not in the word). Hints reveal a letter for 15 points; skipping costs a heart.

## Run it

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static server and open `index.html`. Keyboard: type letters, Enter to submit, Backspace to erase, Alt+H for a hint, Alt+S to skip, Alt+M to mute. (Plain H, S and M type those letters — the shortcuts need Alt so they never eat a letter of your answer.) Mouse: the Hint / Skip / Start / Play again buttons.

## Layout

- `game/index.html` — page shell: how-to screen, play screen, end screen.
- `game/styles.css` — all styling (no images, no web fonts).
- `game/src/words.js` — the 30 hand-verified splice pairs + seeded dealing.
- `game/src/splice.js` — pure rules: per-letter guess scoring, points, hints.
- `game/src/state.js` — the game state machine (menu → play → end).
- `game/src/render.js` — DOM rendering for all three screens.
- `game/src/input.js` — keyboard + mouse input, the round clock.
- `game/src/sound.js` — WebAudio beeps (no audio files).
- `game/src/shots.js` — `?shot=howto|play|end` staging: plays the real rules forward so screenshots are true renders.
- `game/src/main.js` — bootstrap.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` (Node 22 stdlib only).

---

<sub>Entered on [make.fun](https://make.fun/?ref=cryptorecceh&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
