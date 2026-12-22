# Tutorial

The tiny escape-room adventure built step by step in the official
[IF tutorial](https://if-lang.org/docs/tutorial/). It demonstrates how to set
up an IF project from scratch and use rooms, objects, commands, object-scoped
variables, conditionals, inventory, and room transitions in a short puzzle.

You wake up in a locked house. The front door is in the hallway; a small
study to the east holds a desk with a drawer. Find the brass key in the
drawer, take it back to the hallway, and unlock the door to escape.

## Walkthrough

```text
east
open drawer
examine drawer
take key
west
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

- `data/rooms/_main.if` — intro text that sends the player to the hallway.
- `data/rooms/hallway.if` — locked front door and the way east to the study.
- `data/rooms/study.if` — desk (part of it: the drawer), drawer, conditional key.
- `data/rooms/end.if` — victory room and `: quit`.
- `data/commands.if` — global `look` and `inventory` commands.
- `data/aliases.if` — shortcuts such as `l` for `look` and `i`/`inv` for `inventory`.
- `data/config.if` — title, prompt, start room, and engine messages.
- `test/tutorial.iftest` — automated walkthrough and puzzle checks.
