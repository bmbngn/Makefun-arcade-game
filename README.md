# MOTHFLAME

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/bmbngn/Makefun-arcade-game/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/bmbngn/Makefun-arcade-game/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An arcade game built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000).

You are a moth. Eat the lantern motes, grow your glow — and the brighter you
burn, the hungrier the bats get. Three lives, endless nights, one rule learned
in ten seconds and spent a hundred rounds mastering.

## How to play

- **Steer** with the mouse, a touch drag, or arrow keys / WASD.
- **Eat motes** to score. Each mote feeds your glow, and glow multiplies your
  score up to x5 — but faster, more numerous bats come with it.
- **Grab a golden flare** (they spawn near the spider webs) for a big payout
  that scares every bat away.
- **Spider webs snare you**: you slow down and your glow drains while caught.
- **A bat hit** costs a life and half your glow. Lose all three lives and the
  light fades.
- Clear a night's mote quota to advance: each night brings faster bats and
  more webs.
- **P** pauses, **M** mutes, **R** restarts instantly after game over.

## Run it

Static files, no build step, no network: serve `game/` with any static HTTP
server and open `game/index.html` in desktop Chrome.

## Files

- `game/` — the game: `index.html` plus one-job modules under `game/src/`
  (moth, bats, motes, nights, render, input, audio, state, config, random).
- `screenshots/` — four real renders of the game (title, play, night 3, game over).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes the
  dossier with `buildDossier` from `vendor/makefun-game.ts`.
