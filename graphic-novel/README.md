# Tokyo 2000 — Graphic Novel

An anime-style visual novel demo built with `if-lang`, set in Y2K Tokyo
(Inokashira Park, Shibuya 109, Club Sega, Akihabara Radio Center and a retro
kissaten). You follow Rei through a short slice-of-life story made entirely of
illustrated scenes and choices.

## Features

- **Zero text input:** all interaction uses engine choice prompts (`>`), drawn
  as clickable browser buttons.
- **Custom visual-novel presentation:** aqua glass dialogue box, day HUD,
  custom typography and procedural canvas graphics for characters, expressions
  and locations.
- **On-the-fly scene composition:** backgrounds and character sprites are
  layered on canvas; large art is stored as compressed JPEG XL (`.jxl`) and
  capped at full-HD dimensions (backgrounds 1376×768, sprites 1080×1080).
- **Two browser delivery targets:** a dedicated Go web server and a packaged
  WASM build.

## Run: custom server (primary)

From this demo folder:

```bash
./server.sh          # default port 8080
./server.sh 9090     # custom port
# open http://localhost:8080
```

`server.sh` builds `server.go` against the engine module in
[`../../if-lang`](../../if-lang) (creating this folder’s `if-server` binary)
and starts the dedicated server with `data/` and session/restart support.

## Build: standalone WASM bundle

From this demo folder:

```bash
./wasm.sh
python3 -m http.server -d wasm-dist 8080
# open http://localhost:8080
```

`./wasm.sh` calls the shared [`../../wasm.sh`](../../wasm.sh) packager for
`data/` and adds a base64-embedded WASM fallback plus the custom player flags;
the result is written to `wasm-dist/` (generated and ignored by git; a local
build may already be present).

## Target note

This demo is **not intended as a terminal/CLI game**. The story is driven by
choice buttons, and its entire presentation depends on the custom HTML/Canvas
frontend (`data/server/index.html`, `data/server/game.js`); a raw terminal has
no visual-novel rendering.

## Files

- `data/` — `.if` story, rooms, variables and config
- `data/server/index.html`, `data/server/game.js` — custom browser frontend
  and scene renderer
- `data/server/images/*.jxl` — compressed JPEG XL backgrounds (1376×768) and
  character sprites (1080×1080), replacing multi-megabyte PNGs
- `server.go` — dedicated Go server with session/restart support
- `server.sh` — build + run the custom server
- `wasm.sh` — build the standalone WASM bundle into `wasm-dist/`
- `tools/` — optional asset-generation experiments (not needed at runtime)
