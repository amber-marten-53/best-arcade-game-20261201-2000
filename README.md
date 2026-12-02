# IONWAKE — Strike the signal

An original vertical arcade shooter for **best-arcade-game-20261201-2000**. Move through six increasingly dense signal sectors, learn THE CHOIR's three boss phases, and earn score by skimming hostile fire rather than simply hiding from it. A close graze charges your screen-clearing ion pulse; three lives, charge management, weapon pickups and up to a ×16 chain turn every safe lane into a risky scoring choice.

[![Competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/amber-marten-53/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/amber-marten-53/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

## Run it

Use Node.js 22.18 or newer and a desktop Chromium-based browser. From the repository root:

```sh
node serve.ts
```

Open <http://localhost:18173>. No build, package installation, network access or runtime dependencies are needed. To export the submission files locally:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **Enter**, **Space** or click to launch or restart; your ship fires automatically.
- **WASD** or the arrow keys moves. Move the mouse to steer; **Shift** slows your ship and shows its tiny collision core.
- Graze hostile shots to earn charge and bonus points. Press **X** or right-click when the pulse gauge is full to clear enemy fire and damage the boss.
- **P** or **Escape** pauses, **M** toggles synthesized Web Audio, and leaving the tab pauses the flight.
- Accessible start, pause/resume and sound buttons are available beneath the game.

The whole game is original canvas vector art and a synthesized oscillator soundtrack, contained in static files under `game/`.
