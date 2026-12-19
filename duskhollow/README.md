# Duskhollow — The Barrow Below

A compact retro first-person dungeon crawler built with the `if-lang` engine
and compiled to direct ES5 JavaScript. The presentation is a pure **320×200
pixel canvas** (raycast pseudo-3D, integer-upscaled), while the `.if` backend
owns the map, movement, combat, monsters, items, gate and win/death rules.

**Target:** custom browser interface built as standalone direct ES5 JS
(`dist/js/`). This is not a terminal game: the HUD, 3D viewport, inventory,
map and controls exist only in the canvas frontend, and the hidden backend
commands have no player-facing terminal help.

## Build

```bash
./build-js.sh
```

This compiles `data/` to `dist/js/game.js`, copies the canvas frontend, and
copies the PNG sprites/textures into `dist/js/assets/`.

Serve `dist/js/` with any static server or open `dist/js/index.html` directly.

## Play

You wake in the ruined barrow beneath Duskhollow. Find the **Ember Sigil** in
the Hollow Warden's crypt, then return to the stair in the Entry Hall.

- **Move:** Arrow keys / WASD turn and step, `Q` / `E` strafe, or use the
  six-button pad in the lower-left of the canvas.
- **Attack:** `Space` or the red **ATTACK** button. You hit the creature in
  the cell directly ahead.
- **Use:** `F` or **USE** to unlock the iron gate with the rusty key.
- **Drink:** `R` or **DRINK** to spend a healing draught (+7 vigour).
- **Map / Help:** `M` / `H` or the **MAP** / **HELP** buttons.
- Every step, turn, swing, draught or unlock lets living monsters take their
  turn too.

The dungeon holds two giant rats in the Great Hall, a bone thrall in the cold
chapel, and the Hollow Warden guarding the Ember Sigil. Draughts are hidden in
the chapel, Great Hall and crypt. Dying or escaping shows a summary overlay;
press Enter or click to start a fresh run.

## How the demo works

- `data/` — `.if` engine logic:
  - `variables.if` — player, monster, item and discovery state
  - `words/map.if` — map rows, tile codes, collision, line-of-sight helpers
  - `words/combat.if` — movement, attacks, monster turns, pickups, gate, win
  - `words/state.if` — `<# map ... #>`, `<# state ... #>`, `<# log #>` protocol output
  - `commands.if` — hidden commands sent by canvas controls
- `web/app.js` — vanilla ES5 Canvas 2D frontend: raycaster, procedural
  floor/ceiling, textured walls, billboard sprites, bitmap font, HUD, overlays,
  pointer/touch handling and keyboard shortcuts.
- `web/assets/*.png` — local pixel-art textures and sprites. The engine never
  sees these; the canvas only draws them. You can replace any PNG with a
  higher-quality one of the same name (keeping roughly the same aspect ratio)
  and rebuild with `./build-js.sh`, or replace it directly in a served build.
- `tools/gen-assets.js` — optional generator that produced the starting PNGs.
  Do not rerun it after replacing assets by hand, as it overwrites them.

### Protocol tags

The `.if` scripts emit lines that the canvas interprets; no terminal or
command prompt is shown to the player.

| Tag | Meaning |
| :--- | :--- |
| `<# map <15 digits> #>` | one row of the 15×13 tile map (sent on load) |
| `<# state <32 tokens> #>` | full player, monster, item and discovery snapshot |
| `<# log #> <text>` | a line for the top-of-view message band |
| `<# event <kind> #>` | visual/audio cue: `hit`, `kill`, `hurt`, `pickup`, `drink`, `door`, `miss`, `win`, `dead` |

Payload tags (`map`, `state`, `event`) keep their arguments inside the tag via
embedded variable expansion (`<# state $px $py ... #>`), so text-only targets
(CLI, Z-code, Glulx, C, JS) strip them cleanly. `<# log #>` keeps its prose
outside the tag so it remains visible in text output.

## Notes

- Canvas is rendered at 320×200 and scaled by integer factors when the window
  allows it (`image-rendering: pixelated`), with a small fractional fallback on
  very small screens.
- No external runtime links or libraries are used.
