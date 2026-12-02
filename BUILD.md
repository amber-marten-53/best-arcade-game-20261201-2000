# Arcade deliverables

- Game: IONWAKE, a six-wave vertical shooter with three boss phases, near-miss scoring and a charged screen-clearing pulse.
- Runtime: static browser files in `game/`; entry/export program in `main.ts`; official, unchanged dossier helper in `vendor/makefun-game.ts`.
- Source map: `game/world.js` owns deterministic rules and progression; `game/patterns.js` owns boss lanes; `game/render.js` draws the board; `game/input.js` maps mouse/keyboard; `game/audio.js` creates optional sound; `game/boot.js` runs the frame loop.
- Export: `MAKEFUN_OUTPUT_DIR=../arcade-output node main.ts`.
- Verification: record individual simulation, Chromium and repeat-export results in `HANDOFF.md` after running the documented checks.
