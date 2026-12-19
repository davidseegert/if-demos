# Kontor — A Baltic Merchant's Ledger

A compact Hanseatic trading simulation built with the `if-lang` engine as a
direct ES5 JavaScript output, presented as a living 3D Baltic seascape with
miniature port islands, a sailing cog, and weather that changes with the season.

**Target:** custom 3D browser interface built as standalone direct ES5 JS
(`dist/js/`). This is not a terminal game: the market panels, map, journal,
contract card and camera controls exist only in the custom frontend.

## How to build

```bash
./build-js.sh
```

This compiles `data/` to `dist/js/game.js`, copies the custom frontend, and
vendors Three.js locally under `dist/js/vendor/`.

Serve `dist/js/` with any static HTTP server, or open `dist/js/index.html`
directly in a browser.

## How to play

You start on Aldenmark with 500 marks, a cog called the Silver Gull, and 30 days
to grow your fortune to 1,500 marks and claim a seat on the Hanseatic council.

Everything is driven through the game interface — there is no visible command
line. The `.if` engine still runs underneath and receives individual actions
from the UI.

- **Market:** pick a trade lot (1, 5, 10 or 25), then click **Buy** or **Sell**
  for any good. Prices drift each day and differ by island.
- **Set Sail:** click a port button or an island label on the 3D map. Voyages
  take 1–3 days and the market shifts while you are at sea.
- **Guild Contract:** sign the current notice, carry the goods to the named
  port, and click **Deliver Cargo** before the deadline.
- **Rest a Day:** spend one day in port while prices drift.
- **Harbor Talk:** listen for market whispers.
- **Claim Seat:** retire once you hold 1,500 marks (or tally the ledger when
  the season ends).
- **Harbor Notes:** each port describes its character and which goods are
  especially prized there.
- **3D World:** drag to orbit, scroll to zoom, and click islands or signposts.

Goods: grain, salt, herring, timber, wool, amber.

## Architecture

- `data/` — `.if` economy, contracts, daily price drift, weather, events
- `data/words/state.if` — emits live `<# state ... #>` protocol lines
- `data/commands.if`, `data/words/economy.if` — emit `<# event ... #>` and
  `<# port ... #>` tags (payloads live inside the tag via embedded variable
  expansion, so text-only targets strip them cleanly)
- `web/app.js` — interprets protocol tags to drive the 3D islands, panels,
  toasts, ship animation, journal, and modals
- Hidden UI actions send normal engine commands (`buy ...`, `sell ...`,
  `sail ...`, `accept`, `deliver`, `wait`, `rumor`, `retire`) into the backend;
  the raw terminal lacks the game interface and is only useful for engine
  debugging.

Three.js is vendored locally in `web/vendor/` under its MIT license
(see `web/vendor/THREE-LICENSE.txt`); no CDN, network asset, or npm pipeline is
used at runtime.
