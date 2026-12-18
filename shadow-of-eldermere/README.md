# 🏰 Shadow of Eldermere

A rich medieval interactive fiction game created as a reference demo for standard single-player terminal/CLI gameplay.

## ⚔️ Game Overview
You are an imprisoned noble in Eldermere Keep falsely accused of treason by Lord Vane. You must scavenge tools, search your surroundings, manage your inventory, uncover forgotten relics, and escape into the stormy castle courtyard.

## 🗝️ Features Demonstrated
- **Inventory System**: Take, drop, examine, and consume items (`INVENTORY`, `I`, `TAKE <item>`, `DROP <item>`, `USE <item>`).
- **Deep Object Interactions**: Scavenge beds (`SEARCH MATTRESS`), pry loose stones (`USE SPOON ON WALL`), light lanterns from wall torches (`LIGHT LANTERN`), solve heraldic lock dials (`SOLVE CHEST`), offer blood at gargoyle fountains (`USE DAGGER ON FOUNTAIN`), drink from puddles/basins (`DRINK WATER`), and bribe sleeping turnkey guards (`BRIBE GUARD` / `GIVE COIN`).
- **Comprehensive Synonym & Aliases Engine**: Over 60 verb forms and item aliases covering natural text variations (`inspect`, `peer`, `rummage`, `grab`, `pick_up`, `pry`, `wrench`, `quaff`, `sip`, etc.).
- **Dynamic In-Game Hint System**: Type `HINT` or `CLUE` at any time for state-aware contextual guidance.

## 🎮 How to Play
From the `interactive-fiction/` workspace root:
```bash
./if-demos/shadow-of-eldermere/play.sh
```
`play.sh` uses this folder’s local `if-cli` if present and otherwise compiles
one from `../if-lang`. You can also run the current engine directly:
```bash
./if-lang/if -game ./if-demos/shadow-of-eldermere/data
```

## Targets and building

This is a standard parser game, so all engine targets are supported. From
this demo folder, using the current engine binary:

```bash
IF=../../if-lang/if
mkdir -p out

# Validate and play in the terminal (the primary target)
"$IF" --check data
"$IF" -game data

# Generic browser server
"$IF" --server -game data -port 8080

# Z-machine v5 / v8
"$IF" --zcode -game data -version 5 -out out/shadow.z5
"$IF" --zcode -game data -version 8 -out out/shadow.z8

# Glulx
"$IF" --glulx -game data -out out/shadow.ulx

# ANSI C89
"$IF" --c -game data -out out/shadow.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 \
   out/shadow.c -lm -o out/shadow-c

# ES5 JavaScript (external HTML shell or single-file bundle)
"$IF" --js -game data -out out/game.js -html out/index.html
"$IF" --js -game data -out out/game.js -html out/standalone.html -bundle
```

WASM (from the `interactive-fiction/` workspace root):

```bash
./wasm.sh if-demos/shadow-of-eldermere
python3 -m http.server -d if-demos/shadow-of-eldermere/wasm-dist 8080
```

There is no `test/` suite in this demo; use `--check data` for static
validation.

