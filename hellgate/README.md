# Hellgate — E1M1: The Sluice

A compact, Doom-like retro first-person shooter built with the `if-lang`
engine and compiled to direct ES5 JavaScript. The presentation is a pure
**320×200 pixel canvas** (raycast pseudo-3D, integer-upscaled, all textures,
sprites, weapon viewmodels and audio generated at runtime). The `.if` backend
owns the map, movement, health/armor/ammo, hitscan weapons, demons, imp
fireballs, pickups, doors, the Red Keycard gate and the win/death rules.

**Target:** custom browser interface built as standalone direct ES5 JS
(`dist/js/`). This is not a terminal game: the HUD, 3D viewport, procedural
art and controls exist only in the canvas frontend. Original Doom is not
running here — this is a Doom-like game reimplemented in `.if`.

## Build

```bash
./build-js.sh
```

This compiles `data/` to `dist/js/game.js` and copies the canvas frontend.
Serve `dist/js/` with any static server or open `dist/js/index.html` directly.
No external libraries, images or audio files are used.

Run the backend logic checks:

```bash
../../if-lang/if --check data
../../if-lang/if --test -game data
```

## Play

Sluice Station has gone dark. Cross the entrance hatch into the Foundry, find
the **Red Keycard** in the Reactor, open the red gate to the west, and step on
the green **Extraction Pad** in the north-west room.

- **Move / turn:** `W` `A` `S` `D` or arrow keys, or the on-screen pad.
- **Strafe:** `Q` / `E`.
- **Fire:** `Space`, left-click in the viewport, or **FIRE**. Hold to keep firing.
- **Use:** `F` / right-click or **USE** — opens the entrance hatch and the Red
  Keycard gate.
- **Weapons:** `1` pistol, `2` shotgun, `X` / mouse wheel / **SWAP** to toggle.
  The shotgun is found in the Foundry and uses shells.
- **Map / help:** `M` / `Tab`, `H`, or the **MAP** / **HELP** buttons.
- **Drag the viewport** horizontally to turn. On touch screens, tap the
  viewport to fire and use the HUD buttons.

The engine ticks every 150 ms while playing. Imps chase and throw fireballs
when they have a clear line of sight; the Hell Brute is a heavier melee
threat. Each 450 ms the living demons take a movement/attack step. The map
and help overlays pause the simulation.

## How the demo works

- `data/` — `.if` game logic:
  - `variables.if` — player state, five demons, pickups, three fireball slots
  - `words/map.if` — 16×12 ASCII tile map, collision, line of sight, monster
    accessors and geometry helpers
  - `words/gameplay.if` — movement, hitscan ray scan, pistol/shotgun fire,
    damage and armor, pickups, doors/keycard, imp projectiles, demon AI
  - `words/state.if` — emits `<# map ... #>`, `<# state ... #>`, `<# log #>` and `<# event ... #>`
  - `commands.if` — hidden actions sent by the canvas frontend (`forward`,
    `back`, `turnleft`, `turnright`, `strafeleft`, `straferight`, `fire`,
    `use`, `weapon1`, `weapon2`, `swapweapon`, `tick`)
- `test/smoke.iftest` — backend tests for hatch movement, supplies, both
  weapons, demon kills, keycard gate, extraction win, fireball hits, toxic
  sludge, pickups and the reactor corridor.
- `web/index.html` — canvas shell and boot styling
- `web/app.js` — vanilla ES5 frontend: raycaster with textured walls, floor
  and ceiling casting, procedural pixel-art sprites, weapon viewmodels,
  bitmap font, HUD, status/map/help/intro/end overlays, pointer drag look,
  held-key repeat and WebAudio sound synthesis.

### Protocol tags

The `.if` scripts emit these lines for the canvas frontend:

| Tag | Meaning |
| :--- | :--- |
| `<# map <16 digits> #>` | one row of the 16×12 tile map (sent on load) |
| `<# state <55 tokens> #>` | player, monsters, pickups, projectiles and stats snapshot |
| `<# log #> <text>` | message band line |
| `<# event <kind> #>` | cue: `fire_p`, `fire_sg`, `dry`, `hit`, `kill`, `hurt`, `pickup`, `door`, `fireball`, `fizzle`, `burn`, `win`, `dead` |

Payload tags (`map`, `state`, `event`) keep their arguments inside the tag via
embedded variable expansion (`<# state $px $py ... #>`), so text-only targets
strip them cleanly. `<# log #>` keeps its prose outside the tag so it remains
visible in text output.

Tile codes: `0` wall, `1` floor, `2` entrance hatch, `3` red keycard gate,
`4` extraction pad, `5` pillar, `6` toxic sludge.

## Notes

- Canvas is rendered at 320×200 and scaled by integer factors where possible
  (`image-rendering: pixelated`).
- All art is generated in `web/app.js`: no PNG/JXL/audio assets are required,
  and there are no CDN or npm dependencies.
- Balance: armor absorbs half of incoming damage (rounded down). Medkits heal
  25 up to 100; bullet clips/boxes add ammo up to 200; shells cap at 50.
