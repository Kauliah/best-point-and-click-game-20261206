# Lamplight at Low Tide

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Kauliah/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Kauliah/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game, built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

Dusk is falling, the storm is an hour off, and the great lamp has gone out. Keeper Bram cannot climb the tower tonight — so it falls to you, Wren, his apprentice. Win over Marlow the cat, find the brass key behind the old painting, open the sea-chest, and light the lamp before the tide turns. Bram remembers everything you do, and so does the cat.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is plain static files under `game/` with no build step and no network request: every script, style and sound is a file under `game/` or drawn in code.

## How to play

- Click the room to walk, look, talk and take. Click an item in your satchel, then click the room, to use it.
- Keyboard: Space advances a conversation, 1–5 pick up items, Esc puts an item away.
- Puzzles chain through the story: the fish wins the cat, the cat guards the chest, the key hides behind the painting, and the lamp needs oil, a fresh wick and a flame.

## Layout

- `game/index.html` — the page, dialogue box, inventory strip and title screen
- `game/src/main.js` — bootstrap and wiring
- `game/src/state.js` — what the game remembers (flags, inventory, objective)
- `game/src/scene.js` — the cottage, painted in code
- `game/src/render.js` — the animation loop, walking, characters, hotspot sparkles
- `game/src/dialogue.js` — the words, including Bram's memory
- `game/src/puzzles.js` — every hotspot and the puzzle chain
- `game/src/inventory.js` — the satchel strip and its painted icons
- `game/src/audio.js` — small WebAudio sounds, no audio files
- `game/src/shots.js` — screenshot presets (`?shot=cover|chest|lamp|win`)
- `main.ts` — hands the game in (copies `game/` and `screenshots/` to `/output`, writes `dossier.json`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=1807xzra&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
