# The Vowel Thief

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zavonlame/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zavonlame/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A complete, original word game built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100).

## The game

Last night a masked thief tiptoed through Lettertown and stole every vowel
from every sign: `B_N_N_` at the fruit stall, `P_R_T_` at the harbour. You
are the sign-restorer. Each sign shows its consonant skeleton and a one-line
clue; fill the stolen **A E I O U** back in before the town clock runs out.

- **12 signs in 100 seconds**, dealt from a 48-sign bank with a length ramp
- Click a blank tile then a vowel coin — or just type **A E I O U**
- **Enter** checks the sign: right vowels lock green, wrong ones flash red
  and cost **3 seconds**, so feedback is instant and readable
- **Streaks** multiply the score; a **hint (H)** reveals a vowel for 40
  points but breaks the streak — speed and accuracy beat guessing
- Lettertown's twelve houses light up as signs return; the thief taunts you
  from the side panel; the run ends with a graded town report (S/A/B/C/D)
- Synthesized chiptune cues (no audio files), letter-burst celebrations,
  full keyboard play (arrows move, Backspace clears, M mutes)

## Run it

No install, no build step, no network. Serve the static game folder:

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot scenes
are staged with `?shot=cover|play|combo|end&seed=7`, each driving the real
rules forward so every frame is a genuine moment of play.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, unchanged from the kit).

## Layout

- `game/index.html` + `game/style.css` — the moonlit signboard
- `game/src/words.js` — the 48-sign bank, clues and skeletons
- `game/src/game.js` — rules: deck, clock, checks, streaks, hints, grades
- `game/src/main.js` — rendering, mouse/keyboard input, town clock
- `game/src/audio.js` — synthesized sound effects, no files
- `game/src/shots.js` — deterministic screenshot staging
- `screenshots/` — four real renders of the game (cover first)

MIT licensed; original idea, words, art and sounds.
