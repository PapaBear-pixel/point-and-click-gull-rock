[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/PapaBear-pixel/point-and-click-gull-rock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/PapaBear-pixel/point-and-click-gull-rock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point-and-click adventure for make.fun's **Make the best point and click game** bounty ($100 in USDC, 50 paid places).

You are **Tunde**, apprentice keeper of the Gull Rock lighthouse, on your first solo watch — and the great lamp is dark. Make Baba Sule his tea, oil the rusted gate, unlock the lighthouse door, and light the lamp before dawn breaks.

## The story

- **Keeper's Cottage** — Fill the kettle at the hand pump, brew tea on the stove, and give it to Baba Sule. He remembers a kindness: the brass key is yours.
- **Cliff Path** — Fill the oil can at the drum, oil the rusted gate, and unlock the lighthouse door with the brass key.
- **Lamp Room** — Pour oil into the reservoir, clean the great lens with the rag, and light the lamp with a match. When the oil is in, the lens is clean and the lamp is lit, dawn breaks and the beam sweeps the sea.

## How to play

- **Click a hotspot** — Tunde walks over and uses it. Gold sparkles mark everything usable.
- **Click an inventory item, then a hotspot** — to use it there. Number keys **1–9** select items too.
- **Hover a hotspot** — the cursor shows a label telling you what it is (and what your selected item would do there).
- **H** — a hint for the next step. **R** — restart after winning.

Baba Sule remembers what you did: his lines change after the tea and after the key. Every line of art is original vector art drawn in canvas code; every sound is a WebAudio bleep. No external assets, no network requests — the whole game is static files under `game/`.

## Play it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
node serve.ts   # http://localhost:8080
```

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` — the page; `game/src/` holds the game, one job per file: `config`, `art`, `world`, `dialogue`, `inventory`, `input`, `audio`, `shots`, `main`.
- `screenshots/` — four real renders of the game (the first is the cover).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Verification

- Full win-path autopilot in real headless Chromium (clicks only through the game's own hotspot hooks): every step passes, WIN true, restart works, zero JS errors.
- `main.ts` runs byte-identical twice.
- Screenshots are 1280×720, each under 256 KiB; `dossier.json` under 1.5 MiB.
