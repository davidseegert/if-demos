# Batavia

A pirate adventure in simple English. Sail to islands. Talk to people.
Find the lost city of Batavia and its gold vault.

Built with the `if-lang` engine (`.if` files in `data/`).

## How to play

Type simple commands and press Enter. Examples:

- `look` — look again
- `look at boat` — study a thing (same as `examine boat`)
- `north`, `south`, `east`, `west` — walk (also `go north`, `n`, `s`, `e`, `w`)
- `take bread`, `inventory`, `drop all` — items
- `touch boat`, `smell water`, `listen gulls` — every noun answers common verbs
- `talk to mara`, `hi mara` — talk to a person
- `ask mara about batavia` — ask about a thing (people know many things!)
- `ask treasure` — after asking someone, you can leave out their name;
  the last person you talked to is used until you change rooms
- `buy oil`, `sell pearl` — in shops
- `sail turtle` — sail from a dock to Turtle Cay
- `fish`, `job` — earn gold
- `status` (or `score`) — day, gold, heart, score
- `chart` — islands you have seen
- `hint` (or `journal`, `quests`) — what to do next
- `help` — all commands

The opening screen explains your goal. Type `status` (or `score`) any time
to see your gold, day, heart and score.

Every person can be asked about many topics: islands, people, treasure,
boats, storms, ghosts, and their own problems. Try `ask <name> about <word>`.

## The world

Eight islands, 47 rooms, about 25 people to talk to:

- **Port Hazel** — docks, market, tavern, cliffs, beach, hill watch, Mara's house, Bram's garden (home)
- **Turtle Cay** — beach, pond, hill, village, turtle nests, big old turtle
- **Brinehook** — smuggler dock, market, alley, warehouse, beach, a locked hut
- **Widow's Rock** — lighthouse, keeper's cottage, memorial peak
- **Parrot Island** — jungle, deep jungle, village, waterfall, shrine, Monkey King
- **Bone Island** — wreck beach, the Petrel's cabin, cliff, hermit cave and garden
- **Ember Cay** — volcanic dock, hot springs, ash beach, crater rim
- **Batavia** — the lost pirate city: docks, square, ruined market, ghost houses, garden, tower, vault (hidden)

## Special systems

- **Live status header (`^ _status`)**: The JavaScript build shows a pinned
  parchment status bar with the current room, gold, day, heart and score.
  Z-code and Glulx builds draw it in their native status window. The callback
  lives in `data/words/_status.if`; the demo's custom player wires the JS host
  `onStatus` callback into `#status-line`.
- **Presentation tags (`<# ... #>`):** Room headings, the intro banner, status
  output, help/hint headings and weather lines use native style/colour tags.
  The Batavia JS player renders those tags as styled spans instead of stripping
  them. It also implements custom Batavia tags so the story stays free of ASCII
  decoration: `<# room-title #>…<# /room-title #>` (ornamented room heading),
  `<# heading #>…<# /heading #>` (section heading), `<# banner #>…<# /banner #>`
  (intro title) and `<# hr #>` (parchment divider between entries). Other
  targets cleanly strip the custom tags and keep the plain text.
- **Sail & chart**: ferries cost gold. Buy your own boat (the Little Gull,
  30 gold from Tomas) and sail free. Weather is calm, rough, or storm.
  Batavia needs a full chart (3 pieces), your own boat, and a lantern.
- **Gold economy**: buy tools and food; sell pearls, shells, coins,
  jewels and a bone flute.
- **Heart**: help people to raise your heart. It changes the ending.
- **Side quests**: a lost ring, a lost pipe, a mango, a ship's bell,
  a locked hut, buried coins, a ghost captain's hat, a widow's locket,
  memorial flowers, counting baby turtles...
- **Two ways past the vault guard**: fight him with a cutlass,
  or help the ghost captain.

### Long-term things to do (open world)

- **Jobs board**: Tomas at the docks always has a delivery job
  (`job`): bread to Ada, rum to Crabbe, banana to Polly — it rotates
  and pays every time.
- **Fishing**: type `fish` at any dock (one try per day). Pia buys fish.
- **Shell collection**: 7 seashells hide in 7 spots (sandcastles, boats,
  nests, pools, ash...). Elder Saba on Turtle Cay pays 3 gold each,
  plus a bonus purse for 5.
- **Jon's log pages**: 3 pages hide in Mara's house, the Petrel cabin,
  and the Batavia tower. Give them to Mara.
- **Garden loop**: Bram sells seeds. Plant them in Crabbe's garden on
  Bone Island, sail away a day, harvest hot peppers, sell to Pia.
- **Treasure hunting**: dig coins, and sell rare finds — jewels, a gold
  idol, obsidian, an ember gem, a golden feather, a ghost orchid.
- **Exploring Batavia after the vault**: ghost traders, a widow's
  locket, tower views, and old loot in the ruins.

No death and no fail timer. Storms only make you wet (and turn you
back from Batavia if you lack a lantern).

## Run and check

```sh
# check the story files
if --check data

# play in the terminal
if -game data

# play in a web browser
if --server -game data -port 8080
```

## Compiled exports

`dist/` is a generated output directory for Z-code, Glulx, C, JavaScript and
WASM players (not tracked by git). Refresh the non-WASM targets after changing
`data/`:

```sh
if --zcode -game data -version 5 -out dist/zcode/batavia.z5
if --zcode -game data -version 8 -out dist/zcode/batavia.z8
if --glulx -game data -out dist/glulx/batavia.ulx
if --c -game data -out dist/c/batavia.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 \
   dist/c/batavia.c -lm -o dist/c/batavia
if --js -game data -out dist/js/batavia.js -html dist/js/index.html
if --js -game data -out dist/js/batavia.js -html dist/js/standalone.html -bundle
```

For the custom Batavia browser UI (sand-and-parchment scroll journal with
readable fixed-width prose), run `./build-js.sh` instead. It compiles
`dist/js/batavia.js` from `data/`, generates the custom `dist/js/index.html`
and `dist/js/standalone.html`, and needs no external shell or WASM bundle.

WASM is rebuilt from the `interactive-fiction/` workspace root with
`./wasm.sh if-demos/batavia` and the resulting `wasm-dist/` copied to
`dist/wasm`.

## Tests

Automated smoke tests live in the `test/` folder next to `data/`:

```sh
if --test -game data   # run all .iftest files (recursively)
```

They cover buying, asking Mara (including follow-up `ask` focus), the
Batavia sail gate, conditional arrange blocks, the opening intro,
`look at`, `go`, `drop all`, `put`, `hint`, and dock fishing.
Exit code is non-zero if any test fails. `drop all` is driven by the
engine's `player_inventory` collection word, so new items need no upkeep.

Notes:

- The bundled `if` binary is built from the current engine workspace and
  includes `$_focus` support for follow-up questions.
- Follow-up `ask` focus, `_message_*` diagnostics, and collection words
  work in the Go engine and the compiled Z-code, Glulx, C and JS exports.
- Shop/gift handlers reference item objects with `@name`; one command
  covers every stacked object alias (for example `@petrel_bell` handles
  both `bell` and `petrel_bell`).
- `save` / `load` use slot `slot1`.

## Files

- `data/config.if`, `data/variables.if`, `data/aliases.if` — settings and words
- `data/commands.if` — help, sail, buy, sell, eat, status, chart, hint
- `data/words/sail_weather.if` — shared ferry weather narration
- `data/objects/*.if` — shared noun templates: `scenery`, `item`, `person`,
  `animal`, `plant`, `container`, `furniture`, `vessel`, `waterbody`
- `data/rooms/*.if` — 47 rooms, people, items, quests
- `test/*.iftest` — smoke, noun, job, focus and UX tests
