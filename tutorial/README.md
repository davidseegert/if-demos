# Tutorial

The tiny escape-room adventure built step by step in the official
[IF tutorial](https://if-lang.org/docs/tutorial/). It demonstrates how to set
up an IF project from scratch and use rooms, objects, commands, object-scoped
variables, conditionals, inventory, and room transitions in a short puzzle.

You wake in a small locked room with a wooden desk and a locked door to the
north. Open the drawer, take the brass key, and unlock the door to escape.

## Walkthrough

```text
open drawer
examine drawer
take key
open door
```

## Running

From the workspace root (`interactive-fiction/`):

```bash
./if-lang/if -game if-demos/tutorial/data          # play in the terminal
./if-lang/if --check if-demos/tutorial/data        # static lint
./if-lang/if --test -game if-demos/tutorial/data   # story tests
```

## Files

- `data/rooms/_main.if` — starting room, desk, drawer, conditional key, locked door.
- `data/rooms/end.if` — victory room and `: quit`.
- `data/commands.if` — global `look` and `inventory` commands.
- `data/aliases.if` — shortcuts such as `l` for `look` and `i`/`inv` for `inventory`.
- `data/config.if` — title, prompt, start room, and engine messages.
- `test/tutorial.iftest` — automated walkthrough and puzzle checks.
