# Detective Duo — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arrafi97/makefun-spot-the-difference-game-dec16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arrafi97/makefun-spot-the-difference-game-dec16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference detective game for the make.fun
bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Five hand-drawn cases — Star Hill Observatory, The Coral Aquarium, The
Clockmaker's Workshop, The Winter Post Office and The Fern House — hide
**50 differences** in all (10 per case). The two near-identical pictures
sit side by side (ORIGINAL vs CHANGED); every find rings both panels with
a green marker and a check, and a big counter shows how many remain.
Wrong clicks cost a heart, 5 seconds and 50 points; combos pay extra,
hints pulse around an unfound difference, each case races its own timer,
and finishing a case earns up to three stars. Hold the mouse to inspect
the picture through a magnifying glass.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in any desktop browser — it plays fully
offline from its own files, with no network request.

- **Mouse / touch:** click a difference in either picture; hold to use
  the magnifying glass
- **Keyboard:** arrow keys move the crosshair, Enter/Space marks,
  Tab switches panel, H hint, 1–5 case, R restart, M sound

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/main.js` — game state, HUD, markers, magnifier, input, timer,
  scoring, stars and overlays
- `game/src/scenes.js` — the five cases and their difference counts
- `game/src/art-*.js` — one original vector-art module per case, each
  owning its difference list
- `game/src/draw-helpers.js` — shared canvas drawing primitives
- `game/src/audio.js` — synthesized WebAudio chimes, no sound files
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game in Chrome

MIT licensed; see `LICENSE`.
