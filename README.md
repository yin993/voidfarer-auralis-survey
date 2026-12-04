# VOIDFARER — The Auralis Survey

An original 2D canvas space exploration game, built for the make.fun bounty
"Make the best space exploration game" (best-space-exploration-game-20261204-1200).

Fly the survey ship *Voidfarer* through the Auralis star system: chart all
6 planets, gather 120 DATA, dodge two asteroid belts, mind the star's
radiation, and watch your fuel — dock at the derelict Echo-9 station to
refuel. Every planet surveyed, every salvage cache and every hazard is
written into the ship's discovery log.

## How to play

Open `game/index.html` in a desktop browser (no server, no network needed).

- **WASD / arrow keys** — thrust and steer
- **Click the map** — set an autopilot waypoint
- **Hold still near a planet** — scan it (2 seconds) to survey it
- **P** — pause, **M** — mute, **Enter** — launch / restart

Win by surveying all 6 planets and gathering 120 DATA. Lose if your hull
reaches zero or you run out of fuel with no station in reach.

## Files

- `game/index.html` + `game/src/` — the game (plain static files, no libraries)
- `screenshots/` — 4 real renders of the game's own code
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`
  to `/output` and writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## License

MIT — see `LICENSE`.
