# Emberfall Tactics

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/vickyair1/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/vickyair1/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game for the [make.fun bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600):
six heroes cross the Ashen Vale over three maps to defeat Warlord Vex and his Cinderborn.

![Cover screenshot](screenshots/1-cover.jpg)

## How it plays

- **Grid + initiative turn order** — units activate one at a time in speed order, both armies
  interleaved in the strip at the top. The active unit is ringed in gold.
- **Moves and ranges** — blue tiles are where the active hero can move (numbers are terrain
  cost), the red dashed ring is attack range. Archers cannot shoot point-blank; hills extend
  ranged reach by one tile.
- **Damage forecast** — hovering a foe shows damage, crit, hit chance, cover, flanking and
  the counterattack before you commit. The forecast is the exact maths that resolves.
- **Six hero classes**, each with a signature ability: Knight (Shieldwall), Archer (Arrow
  Volley), Pyromancer (Fireball splash + Burning), Cleric (Mend), Rogue (Venom Strike),
  Ember Golem (Ember Quake). Flanking grants +3 damage, +15 hit and +15 crit.
- **Terrain that changes the plan** — Ashwood Forest cover, Cinder Hills, the Glass River
  and its bridge, healing Watch Forts, Sunken Ruins, Ember Vents and Basalt Walls.
- **Enemy force with a brain** — Cinderborn score every reachable tile by expected damage,
  kills, focus on the wounded and the healer, minus the danger of standing there. Warlord
  Vex quakes crowded heroes; hexers fireball clustered ones.
- **Maps that end** — three-map campaign (Glass Crossing → Sunken Ruins → Throne of
  Cinders), victory/defeat screens, rank and score, heroes level up between maps, and a
  30-round limit so every battle resolves.
- **Keyboard + mouse** — click to move/attack, arrows/WASD cursor, Enter confirm, Tab
  inspect heroes, 1 attack, 2 ability, U undo move, Space wait, M mute, R restart.
- Synthesized WebAudio sound effects, move/attack animation, damage numbers and particles.
  No network requests, no external assets, no build step.

## Run it

Serve `game/` with any static server, or from this repository:

```sh
node serve.ts   # http://localhost:8080
```

Hand in / verify the dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
(the kit's copy, unchanged). Deterministic: two runs write the same bytes.

## Source layout

| File | Job |
|---|---|
| `game/index.html`, `game/style.css` | Page shell and parchment-and-ember UI |
| `game/src/main.js` | Controller: selection, modes, animation, enemy activations, campaign |
| `game/src/state.js` | Battle state, initiative order, rounds, win/lose, score |
| `game/src/campaign.js` | The three maps and their armies |
| `game/src/units.js` | Hero and Cinderborn classes |
| `game/src/terrain.js` | Terrain costs, cover and bonuses |
| `game/src/pathfinding.js` | Dijkstra movement, attack rings |
| `game/src/combat.js` | Damage forecast, flanking, crits, counters |
| `game/src/abilities.js` | Signature abilities and splash shapes |
| `game/src/ai.js` | Enemy tile scoring and targeting |
| `game/src/render-board.js` | Terrain painting and range overlays |
| `game/src/render-units.js` | Class silhouettes, HP bars, effects |
| `game/src/render-ui.js` | Turn-order strip, unit card, forecast, log |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/audio.js` | Synthesized sound effects |
| `game/src/shots.js` | Deterministic screenshot setups (`?shot=cover` etc.) |

Screenshots in `screenshots/` are real renders of the game's own code in headless Chrome
at 1280×800, taken from the `?shot=` setups listed in `shots.json`.

## License

MIT — see [LICENSE](LICENSE).
