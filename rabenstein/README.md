# The Curse of Castle Rabenstein

A classic medieval parser adventure built with `if-lang`, set in the year
1348. For three days Baron Konrad has lain in a death-like sleep while Grand
Inquisitor Malachar rules the sealed castle and prepares to seize the ancient
Raven Seal in the ancestral crypt at midnight.

You are Lukas, once apprentice to the exiled court alchemist Master Berthold.
With five silver thalers you arrive at the village of Rabental at nightfall.
Infiltrate Castle Rabenstein, heal the Baron, free the castellan, expose
Malachar and stop the midnight ritual.

This folder contains the **English edition**. The German edition of the same
game lives in [`../rabenstein-de/`](../rabenstein-de/).

## Features

- **20 rooms and a dense parser:** village square, tavern, smithy, mill, herb
  hut, Darkwood, abbey ruins, graveyard, castle gate and courtyard, kitchens,
  library, dungeon, great hall, alchemy laboratory, battlements, crypt and
  more.
- **Deep object and NPC interactions:** `LOOK`, `EXAMINE`, `SEARCH`,
  `TAKE`, `USE ... WITH ...`, `GIVE`, `OPEN` / `CLOSE`, `LIGHT` / `EXTINGUISH`,
  `RING`, `FILL`, `HEAL`, `FORGE`, `BREW`, `FREE`, `EXPOSE`, and staged `ASK`
  conversations.
- **Multiple puzzle solutions:** for example, the crypt’s blood ward can be
  broken in several ways and Malachar has multiple defeat routes, including a
  sword-forging route and evidence-gathering routes.
- **Orientation aids:** `JOURNAL`, `MAP`, `STATUS`, `HINT` (staged hints),
  `INVENTORY` / `I`, `SAVE`, `LOAD`, `RESTART`, `QUIT`.
- **Synonym, alias and inflection support:** natural variations such as
  `INSPECT`, `PEER`, `RUMMAGE`, `GRAB`, `PICK_UP`, `PRY`, `WRENCH`, `QUAFF`,
  `SIP` and inflected/filled forms are handled by the story’s alias tables.
- **Test suite:** 13 `.iftest` files (296 story tests) carried over from the
  German edition. The German suite passes in full; the English edition’s tests
  are still being localized (see [`test/README.md`](test/README.md)).

## Targets

This is a standard parser game, so **all engine targets are supported** and
suitable:

| Target | Runner / output | Notes |
| :--- | :--- | :--- |
| Terminal / CLI | `if -game data` | Primary parser experience |
| Web server | `if --server -game data -port 8080` | Browser client with the generic `if` shell |
| Z-machine | `.z5` / `.z8` | Frotz, dfrotz, Gargoyle and other Z-machine interpreters |
| Glulx | `.ulx` | Glulx 3.1.2 interpreters with full Unicode support |
| ANSI C89 | `game.c` → native binary | Portable C source, standard C89 |
| ES5 JavaScript | `game.js` + optional HTML | Browser, `file://`, or Node.js UMD bundle |
| WASM | `wasm-dist/` | Static browser hosting with encrypted assets |
| Multiplayer MUD | `if --mud-server -game data -port 8080` | Engine server target; some single-player helpers are disabled in MUD mode |

All but the raw CLI are convenient ways to share the game; the terminal is the
primary way to play it. A local build leaves artifacts such as
`rabenstein.z8`, `rabenstein.ulx`, `game.c`, `game.js`, `rabenstein.blob`,
`wasm-dist/` and local `if*` binaries in this folder; these are generated and
ignored by git, so rebuild them as needed.

## Validate and test

Run from this demo folder. `../../if-lang/if` is the current engine dev build;
a local build may also contain a copy named `./if`.

```bash
../../if-lang/if --check data
../../if-lang/if --test -game data
# single file:
../../if-lang/if --test -game data test/09_krypta_und_sieg.iftest
```

The test runner uses fresh in-memory state and never modifies `save/`. See
[`test/README.md`](test/README.md) for the test format and coverage notes.

> **Translation status:** the 296-test suite passes for the German edition
> (`../rabenstein-de/`). In this English edition the story text and commands are
> localized, but the test files still expect German text/room names and must be
> localized before `--test` is green. `--check` passes on the English data.

## Build targets

Run these from this demo folder. The examples write into `out/` so the
prebuilt files in the root are not overwritten.

```bash
IF=../../if-lang/if
mkdir -p out

# Static check
"$IF" --check data

# Terminal / CLI (use the prebuilt parser runner or current engine)
"$IF" -game data

# Web server
"$IF" --server -game data -port 8080

# Z-machine v5 and v8
"$IF" --zcode -game data -version 5 -out out/rabenstein.z5
"$IF" --zcode -game data -version 8 -out out/rabenstein.z8

# Glulx
"$IF" --glulx -game data -out out/rabenstein.ulx

# ANSI C89
"$IF" --c -game data -out out/rabenstein.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 \
   out/rabenstein.c -lm -o out/rabenstein-c

# ES5 JavaScript (separate JS, separate HTML player, and single-file bundle)
"$IF" --js -game data -out out/game.js -html out/index.html
"$IF" --js -game data -out out/game.js -html out/standalone.html -bundle
```

### WASM build

Run from the `interactive-fiction/` workspace root (the shared packager writes
into `if-demos/rabenstein/wasm-dist/`):

```bash
./wasm.sh if-demos/rabenstein
python3 -m http.server -d if-demos/rabenstein/wasm-dist 8080
# open http://localhost:8080
```

`wasm.sh` encrypts `data/` into the embedded assets blob, builds the WASM
engine, and copies `data/server/` images plus the HTML player into
`wasm-dist/`. The default engine blob is restored afterwards. The demo’s
`image_prompts.json` is only generation input for scene art, not a runtime
asset.

## Files

- `data/` — story source:
  - `data/rooms/*.if` — 20 locations, objects, NPCs and local commands
  - `data/commands*.if`, `data/words/*.if` — global parser commands, staged
    hints, journal/map/status, `ASK` handlers and item use logic
  - `data/objects/tpl_*.if` — inherited object templates (containers,
    documents, doors, items, light sources, people, potions)
  - `data/aliases.if`, `data/aliases/inflections.if` — verb/noun synonyms and
    inflection handling
  - `data/server/index.html` — generic/ WASM player template override assets
- `test/*.iftest`, `test/README.md` — 296 story tests and their documentation
- `rabenstein.z8`, `rabenstein.ulx`, `game.c`, `game.js` — example compiled
  story outputs (generated)
- `wasm-dist/` — packaged WASM browser build (generated)
