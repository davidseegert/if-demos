# IF Demos

Playable demo games built with the [`if-lang`](../if-lang/) engine. Each demo
folder is self-contained (`data/` holds the `.if` story and scripts; any custom
frontend, tests, build scripts and prebuilt artifacts sit beside it).

The engine dev binary lives at `../if-lang/if` (from this folder). Build scripts
inside the demos resolve the umbrella root with `../..` and the engine module
with `../../if-lang`.

## Demos

| Folder | Demo | Language | Intended interface / targets | Build entry |
| :--- | :--- | :---: | :--- | :--- |
| [`kontor/`](kontor/) | Kontor — A Baltic Merchant's Ledger | EN | Custom 3D browser interface. Direct ES5 JS only; raw terminal is not intended. | `./build-js.sh` |
| [`duskhollow/`](duskhollow/) | Duskhollow — The Barrow Below | EN | Custom 320×200 pixel-canvas dungeon crawler. Direct ES5 JS only; raw terminal is not intended. | `./build-js.sh` |
| [`batavia/`](batavia/) | Batavia | EN | Parser adventure with a custom browser shell. Playable in the terminal, generic web server, Z-code, Glulx, C89, ES5 JS and WASM. | `./build-js.sh`, `../wasm.sh batavia`, or `../if-lang/if` |
| [`neon-rain/`](neon-rain/) | Neon Rain | EN | Custom cyberpunk browser UI (scene art + terminal pane + music). WASM / browser primary; raw terminal is not intended. | `./wasm.sh` |
| [`visual-novel/`](visual-novel/) | Tokyo 2000 — Visual Novel | EN | Choice-driven custom browser UI. Dedicated Go web server and WASM; raw terminal is not intended. | `./server.sh`, `./wasm.sh` |
| [`hellgate/`](hellgate/) | Hellgate — E1M1: The Sluice | EN | Custom 320×200 pixel-canvas Doom-like FPS with procedural art and synthesized audio. Direct ES5 JS only; raw terminal is not intended. | `./build-js.sh` |
| [`rabenstein/`](rabenstein/) | The Curse of Castle Rabenstein | EN | Classic parser adventure. Terminal-first, with all engine targets supported (CLI, web server, Z-code, Glulx, C89, ES5 JS, WASM). | `../if-lang/if`, `../wasm.sh` |
| [`rabenstein-de/`](rabenstein-de/) | Der Fluch von Burg Rabenstein | DE | German edition of the classic parser adventure. All engine targets supported. | `../if-lang/if`, `../wasm.sh` |
| [`cloak-of-darkness/`](cloak-of-darkness/) | Cloak of Darkness | EN | Roger Firth's canonical tiny parser demo (rooms, darkness, hook, win/lose). Terminal-first; all engine targets supported (CLI, web server, Z-code, Glulx, C89, ES5 JS, WASM). | `./play.sh`, `../if-lang/if`, `../wasm.sh` |
| [`tutorial/`](tutorial/) | Tutorial | EN | From-scratch escape-room tutorial adventure (desk, drawer, hidden key, locked door). Terminal-first; all engine targets supported. | `../if-lang/if`, `../wasm.sh` |
| [`shadow-of-eldermere/`](shadow-of-eldermere/) | Shadow of Eldermere | EN | Terminal/CLI reference parser game. All engine targets supported. | `./play.sh`, `../if-lang/if`, `../wasm.sh` |
| [`oregon/`](oregon/) | Oregon | EN | Faithful 1978 magazine-version text simulation with custom CRT terminal web UI. Go interpreter, ANSI C89 and ES5 JS (uses `time_ms`). | `./build-js.sh`, `../if-lang/if`, `../if-lang/if --c` |

“Raw terminal is not intended” means the `.if` backend still exists and can be
inspected for debugging, but the demo’s gameplay, display and controls live in
its custom browser frontend. Those demos should be treated as browser builds.

Large demo illustrations are stored as **JPEG XL** (`.jxl`). Visual Novel and
Neon Rain were converted from multi-megabyte PNGs to JXL; every image is capped
at full-HD limits (width ≤ 1920, height ≤ 1080, scaling proportionally only
when it exceeds either bound).

## Checks and generic builds

From the `interactive-fiction/` workspace root:

```bash
./if-lang/if --check if-demos/<demo>/data
./if-lang/if --test -game if-demos/<demo>/data   # where test/*.iftest exists

# Shared WASM packaging for a demo folder:
./wasm.sh if-demos/<demo>
```

See each demo’s `README.md` for its controls, features, target-specific build
commands and test notes. Packaged browser builds used by the website live under
[`../if-website/static/demos/`](../if-website/static/demos/) and are playable
online at <https://if-lang.org/demos/>.

## License

Licensed under the [MIT License](LICENSE).

## Ecosystem

`if-demos` is one repository in the IF workspace:

| Repository | Description |
| :--- | :--- |
| [**if-lang**](https://github.com/davidseegert/if-lang) | Core Interactive Fiction (`.if`) engine, compilers (C, JS, Z-code, Glulx, WASM), CLI/Web/MUD servers, linter, and LSP |
| [**if-ai**](https://github.com/davidseegert/if-ai) | Optional zero-dependency AI intent-resolution sidecar for native `if-lang` hosts |
| [**if-demos**](https://github.com/davidseegert/if-demos) | Playable demo games built with IF, including Kontor, Duskhollow, Batavia, Neon Rain, Rabenstein, Visual Novel and Shadow of Eldermere |
| [**if-vscode**](https://github.com/davidseegert/if-vscode) | VS Code extension with syntax highlighting and bundled `if-lsp` language server |
| [**if-zed**](https://github.com/davidseegert/if-zed) | Zed editor extension with tree-sitter grammar and syntax highlighting |
| [**if-skills**](https://github.com/davidseegert/if-skills) | Agent / LLM skills for authoring `.if` games and contributing to the engine |
| [**if-website**](https://github.com/davidseegert/if-website) | Documentation website and online demos ([if-lang.org](https://if-lang.org/)) |
