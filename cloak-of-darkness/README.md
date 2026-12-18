# Cloak of Darkness

A faithful `.if` implementation of Roger Firth's **Cloak of Darkness**,
the canonical tiny Interactive Fiction demonstration game ("the Hello, world!
of parser-based IF"). It exercises three rooms, three objects, darkness,
inventory, container placement, conditional endings, aliases, and custom words.

## The game

You arrive at the Opera House on a rainy night wearing a black velvet cloak.
The Foyer has doorways south and west (and an unusable exit north). The Bar to
the south is initially dark and dangerous to fumble around in; the Cloakroom to
the west has a small brass hook on the wall. Hang up your cloak (or drop it on
the cloakroom floor), return to the now-lit Bar, and read the message scrawled
in the sawdust — carefully. If you disturb things too much in the dark Bar, the
message will be trampled and you will lose.

Follows the original specification by Roger Firth (1999):
- Three rooms: Foyer of the Opera House, Cloakroom, Foyer Bar.
- A black velvet cloak (worn at the start) that absorbs light.
- A small brass hook in the cloakroom (synonym: peg).
- A message scrawled in the sawdust of the bar (synonyms: floor, sawdust).
- Bar is dark while the cloak is carried; lit once the cloak is dropped in the
  cloakroom or hung on the hook.
- Actions in the dark bar other than returning north disturb the message;
  trying to blunder around in the dark does so twice as badly.
- Reading the message ends the game: "You have won" if neat, "You have lost"
  if trampled.

## How to play

From the workspace root (`interactive-fiction/`):

```bash
./if-demos/cloak-of-darkness/play.sh
# or run the current engine directly:
./if-lang/if -game if-demos/cloak-of-darkness/data
```

Default walkthrough:

```text
s
n
w
hang cloak on hook
e
s
read message
```

## Checks and targets

This is a standard single-player parser game, so all engine targets are
supported. From the workspace root:

```bash
IF=./if-lang/if
mkdir -p /tmp/cloak

# Static lint and story tests
"$IF" --check if-demos/cloak-of-darkness/data
"$IF" --test -game if-demos/cloak-of-darkness/data

# Generic browser / terminal
"$IF" --server -game if-demos/cloak-of-darkness/data -port 8080

# Z-machine v5 / v8
"$IF" --zcode -game if-demos/cloak-of-darkness/data -version 5 -out /tmp/cloak/cloak.z5
"$IF" --zcode -game if-demos/cloak-of-darkness/data -version 8 -out /tmp/cloak/cloak.z8

# Glulx
"$IF" --glulx -game if-demos/cloak-of-darkness/data -out /tmp/cloak/cloak.ulx

# ANSI C89
"$IF" --c -game if-demos/cloak-of-darkness/data -out /tmp/cloak/cloak.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 /tmp/cloak/cloak.c -lm -o /tmp/cloak/cloak-c

# ES5 JavaScript (external HTML shell or single-file bundle)
"$IF" --js -game if-demos/cloak-of-darkness/data -out /tmp/cloak/game.js -html /tmp/cloak/index.html
"$IF" --js -game if-demos/cloak-of-darkness/data -out /tmp/cloak/game.js -html /tmp/cloak/standalone.html -bundle
```

WASM packaging (from the workspace root):

```bash
./wasm.sh if-demos/cloak-of-darkness
python3 -m http.server -d if-demos/cloak-of-darkness/wasm-dist 8080
```

## Files

- `data/rooms/_main.if` — opening narration; moves to `#foyer`.
- `data/rooms/foyer.if` — Foyer of the Opera House; exits south/west and
  blocked north.
- `data/rooms/cloakroom.if` — Cloakroom, the `hook`/`peg` object, and the
  `hang`/`put ... on ...` commands.
- `data/rooms/bar.if` — Foyer Bar, dark/lit description, movement warnings,
  and the `message`/`sawdust`/`floor` object.
- `data/objects/cloak.if` — the black velvet cloak global object.
- `data/commands.if` — global `look`, `inventory`, `examine`, `take`, `drop`,
  `wear`, `remove`, `help`, `save`, `load`, `reset`, `quit`.
- `data/words/helpers.if` — custom words: `in_dark_bar`, `dark_warning`,
  `on_unknown`, `describe_cloak`, `describe_hook`, `read_message`.
- `data/words/_load.if` — `^ _load` gives the player the cloak once at start.
- `data/aliases.if` — verb, direction, and object synonyms (`x`, `look at`,
  `pick up`, `i`, `n/s/e/w`, `q`, `read` → `examine`, etc.).
- `data/config.if`, `data/variables.if` — game id/messages and persistent
  `$disturb`/`$cloak_initialized` variables.
- `test/cloak.iftest` — story tests covering intro, darkness, warnings,
  win/loss paths, dropping/hanging/taking the cloak, aliases, and hooks.
