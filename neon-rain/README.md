# Neon Rain

A cyberpunk noir mystery built with `if-lang`, presented through a custom
browser interface that combines a live scene feed with a retro secure-terminal
pane.

Neo-Veridia, Sector 4, year 2142. The rain has not stopped in three weeks. You
are a cheap private investigator; your client Chrome is dead, murdered, and
someone is making sure you take the fall. Find the evidence hidden on Chrome's
body, decrypt it, and broadcast the truth from the city relay in the Transit
Hub before the Enforcers close in.

## Features

- Parser-driven investigation in a browser shell: clickable choices appear
  where offered, and free-form commands work in the terminal input.
- Eight locations: Ryu's Noodle Bar, the Back Alley, Neon Market, the Afterglow
  Club, the Cyber Clinic, your PI Office, the Transit Hub and the Victory
  epilogue.
- Custom neon-cyberpunk terminal UI, compressed JPEG XL scene illustrations
  (`data/server/*.jxl`), sound effects and looping music
  (`data/server/music.mp3`).
- `HINT` / `THINK` gives state-aware nudges; `SAVE` / `LOAD` are supported.
- Canvas overlays and music are driven by `if-lang` control codes
  (`<# show_canvas #>`, `<# play_music #>`) while browser output is handled by the
  shared web shell.

## Controls

Use the terminal input at the bottom of the browser pane. The common commands:

- `LOOK` / `L` — describe the current scene
- `EXAMINE <thing>` — inspect an object or person
- `TAKE <thing>` — pick something up
- `USE <item> ON <target>` — apply an item
- `TALK TO <person>` — start a conversation
- `GO <direction>` — move to another room
- `INVENTORY` / `I` — check what you are carrying
- `HINT` / `THINK` — get a nudge toward the next step
- `SAVE [name]` / `LOAD <name>` — save or restore progress
- `HELP` — full command summary

## Target and build

**Primary target:** browser WASM bundle (`wasm-dist/`). This is a custom web UI
demo; running the raw engine CLI is only useful for script debugging and does
not show the scene art, neon terminal chrome or music.

Requirements: Go ≥ 1.23 (for `wasm.sh`) and Python 3 (for the base64 fallback
and local static server).

From this demo folder:

```bash
./wasm.sh
python3 -m http.server -d wasm-dist 8080
# open http://localhost:8080
```

`./wasm.sh` calls the shared [`../../wasm.sh`](../../wasm.sh) packager for
`data/`, then adds a base64-embedded WASM fallback (`if-wasm.b64.js`) and
customises the player title/scripts. The `wasm-dist/` output is generated and
ignored by git; a local build may already be present.

For live development, the generic engine web server can serve the same custom
`data/server/` frontend from source:

```bash
../../if-lang/if --server -game data -port 8080
# open http://localhost:8080
```

Static check:

```bash
../../if-lang/if --check data
```

## Files

- `data/` — `.if` story, rooms, commands, variables and aliases
- `data/server/index.html` — custom Neon Rain shell (layout, terminal, audio)
- `data/server/*.jxl`, `music.mp3` — local JPEG XL scene art (max 1024×1024) and music
- `wasm.sh` — builds and post-processes the WASM browser bundle
- `wasm-dist/` — packaged browser build (generated)
