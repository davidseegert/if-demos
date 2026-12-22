# Oregon

A faithful text-mode reimplementation of the 1847 Oregon Trail simulation as
published in the May/June 1978 issue of *Creative Computing* (the revised 1978
CDC Cyber BASIC listing of the 1975 game, with marksmanship levels and timed
shooting).

The rules, formulas, event probabilities, two-week turns, fort trading, hunting
and timing are implemented in `.if`. Prompts and messages follow the published
1978 listing. This is an independent reimplementation, not an official
*Oregon Trail* product; see the licensing caveat from the project discussion.

## Running

From the workspace root (`interactive-fiction/`):

```bash
./if-lang/if -game if-demos/oregon/data          # play in the terminal
./if-lang/if --check if-demos/oregon/data        # static lint
./if-lang/if --test -game if-demos/oregon/data   # story tests
```

The primary targets are the Go interpreter and the ANSI C89 and ES5 JavaScript
transpilers:

```bash
./if-lang/if --c -game if-demos/oregon/data -out /tmp/oregon.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 /tmp/oregon.c -lm -o /tmp/oregon-c
/tmp/oregon-c

./if-lang/if --js -game if-demos/oregon/data -out /tmp/oregon.js -html /tmp/oregon.html
```

For the custom Apple II-style CRT terminal browser UI, run `./build-js.sh`
inside `if-demos/oregon/`. It compiles `dist/js/game.js` from `data/` and
generates `dist/js/index.html` and the single-file `dist/js/standalone.html`.

Targets without a clock return `-1` from `time_ms`; the shooting routine detects
that sentinel and simulates reaction times with random values, so Glulx remains
playable (float-capable). Z-machine lacks floating-point arithmetic and is not a
faithful target. The game is a single `#_main` room and drives a string state
machine (`$stage`) through stage words in `data/words/*.if`; every stage word
sets the next stage and returns to the dispatcher with `goto #_main`.

## Rules implemented

- 900 dollars saved, 200 paid for the wagon, 700 to divide between oxen
  (200-300), food, ammunition (1 dollar = 50 bullets), clothing and
  miscellaneous supplies, with overspend checks and rebuying.
- Sales and re-supply at alternating forts at two-thirds value (ammunition at
  50 bullets per dollar unit).
- Two-week turns with the 2040-mile goal, March 29 1847 start, dated turns and
  the winter deadline after December 20.
- Shooting skill 1-5 (values above 5 become 0), eating levels, doctor bills,
  illness, injuries, food/medical shortages, snakebite and rider/wolf attacks.
- The weighted event table (`DATA 6,11,13,15,17,22,32,35,37,42,44,54,64,69,95`)
  with heavy rains, cold weather, hail, fires, bandits, lost children, roaming
  oxen, swamped wagons, safe/ruined South Pass and Blue Mountains crossings,
  blizzards, helpful Indians and the silent eating-related illness check.
- The timed shooting routine: a random word (`BANG`, `BLAM`, `POW`, `WHAM`) is
  shown; typing it correctly before the Return gives a response time from
  `time_ms`, adjusted by skill, clamped to zero, and wrong words score 9. The
  score feeds the hunting, rider, bandit and wild-animal formulas.

## Files

- `build-js.sh` — builds the custom CRT browser bundle (`dist/js/index.html`, `dist/js/standalone.html`).
- `data/server/index.html` — custom Apple II-style CRT terminal shell for web server and ES5 JS builds.
- `data/rooms/_main.if` — dispatches the current `$stage` to a stage word.
- `data/words/intro.if` — intro prompt, exact instruction text, marksmanship
  prompt and skill handling.
- `data/words/setup.if` — purchases, dates, turn start and the doctor bill.
- `data/words/actions.if` — action menus, forts, eating, timed shooting and
  hunting results.
- `data/words/riders.if` — rider encounter, tactics and shooting outcomes.
- `data/words/events.if` — weighted misfortunes, mountains, blizzards and
  illness.
- `data/words/ending.if` — deaths, formalities, the final arrival and date
  calculation.
- `data/words/helpers.if` — `rnd`, `pick_event` and `say` (literal `$` lines).
- `data/variables.if` — persistent state corresponding to the BASIC variable
  set (`a`, `b`, `c`, `f`, `m1`, `t`, `m`, `m2`, `d3`, `d9`, `e`, `k8`, `s4`,
  `s5`, `x`, `x1`, `m9`, `f1`, `f2`, `l1`, `c1`, `b1`, `t1`, `shot_word`,
  `shot_return`, `stage`).
- `test/setup.iftest`, `test/turns.iftest` — deterministic intro,
  instructions, purchase, overspend, action-menu, timed-shooting and hunt
  outcome tests.
