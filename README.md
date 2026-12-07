[![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramadansyahp36-cell/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramadansyahp36-cell/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lantern Keeper's Last Light

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Wren, apprentice to the lighthouse keeper, must light the great lamp before a
ship sails into the fog. The oil is in the sea chest, the key is under the
doormat, and old Bram by the fireplace remembers everything you do — ask him,
and his advice changes after every step you take.

## How to play

- **Click** anywhere to walk Wren there; click a hotspot to use it. She walks
  over first, then uses it.
- **Hover** a hotspot to see its name and what it does; the cursor answers back.
- **Click an inventory item** to select it, then click a hotspot to use it on.
- **Keyboard:** arrows/WASD to walk, E/Enter to use the nearest hotspot,
  I to cycle the inventory, Esc to close dialogue, M to mute, R to restart.
- **The chain:** talk to Bram → lift the doormat for the Brass Key → open the
  Sea Chest for the Oil Flask → pour the oil into the Lighthouse Lantern →
  strike the light and bring the ship home.

## The scene

One painted dusk scene, drawn procedurally on a 2D canvas — no image or audio
files: a cottage with a fireplace and kettle, the sea chest, Bram the old
sailor, a brass telescope, the doormat, and the lighthouse itself, with a ship
waiting in the fog. Sounds are synthesised with the Web Audio API (fire
crackle, footsteps, the key's click, the lamp catching) and start only after
your first click. Everything is deterministic: `?seed=` fixes the stars,
fireflies and waves, and `?shot=start|play|end&seed=1` stages the three
screenshots in `screenshots/`.

## Run it

Static files only — no build step, no network requests:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `main.ts` — hands `game/` and `screenshots/` in via `vendor/makefun-game.ts`
- `game/index.html`, `game/src/` — the game (canvas 2D, ES modules)
  - `config.js` — constants, palette, hotspot geometry
  - `world.js` — items, hotspot verbs, Bram's memory, story flags
  - `input.js` — mouse, keyboard, cursor, click-to-walk
  - `render.js` — the procedural painting
  - `main.js` — fixed-timestep loop, state machine, the puzzle chain
  - `sound.js` — procedural Web Audio sounds
  - `random.js` — seeded random
  - `shots.js` — staged screenshot states
- `screenshots/` — 1-start, 2-play, 3-end (JPEG, each ≤ 256 KiB)

Original work: all names, art, sounds and code were created for this entry.
