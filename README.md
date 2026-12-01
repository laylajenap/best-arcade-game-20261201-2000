# GLOWTIDE — a lantern-squid arcade dive

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/laylajenap/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/laylajenap/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Entry for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) ($100 pot, 50 paid places).

## The game

You are Pip, a little lantern squid diving a dark reef trench. Eat the
glowing plankton, dodge the spiky urchins and the blinking ink mines, and
survive wave after wave as the current gets faster.

- **One rule, ten seconds to learn:** eat the glow, dodge the spikes.
- **Depth:** chained pickups build a combo multiplier (up to x3), near
  misses pay RISK bonuses, and the dash (SPACE or click) smashes straight
  through one hazard — but it has a cooldown, so spend it wisely.
- **Waves:** each wave is 26 seconds, then a short break and a faster
  wave with more urchins, more mines, and golden pearls worth +50.
- **Feel:** instant restart (R or click), same-frame controls, and every
  death names its cause on the game-over screen.
- **Look:** all art is drawn in code — no borrowed sprites, no copied
  game. Original idea, names, art and synthesized sound (WebAudio, no
  audio files).

## How to play

| Input | Action |
| --- | --- |
| Arrows / WASD or mouse | Swim |
| SPACE or click | Dash (smashes through hazards) |
| ENTER | Start |
| R | Restart after game over |
| P | Pause |
| M | Mute |

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/index.html` plus its own files under
`game/` is the whole game. Screenshots live in `screenshots/` (cover
first); the deterministic states behind them are in `shots.json`
(`?shot=title|play|risk|over`).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT — see [LICENSE](LICENSE).
