#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."
ENGINE_IF="$ENGINE_DIR/if-lang/if"
TEMPLATE="$SCRIPT_DIR/data/server/index.html"
DIST_DIR="$SCRIPT_DIR/dist/js"

mkdir -p "$DIST_DIR"
rm -f "$DIST_DIR/if.js"
rm -rf "$DIST_DIR/images"

# 1. Compile the story to a direct ES5 JavaScript bundle (no WASM)
"$ENGINE_IF" --js -game "$SCRIPT_DIR/data" -out "$DIST_DIR/batavia.js"

# 2. Generate the custom Batavia player page (index.html)
python3 - "$TEMPLATE" "$DIST_DIR/index.html" <<'PY'
import sys
src, dst = sys.argv[1], sys.argv[2]
html = open(src, encoding='utf-8').read()
html = html.replace(
    '    <!-- BATAVIA_GAME_SCRIPT -->',
    '    <script src="batavia.js"></script>',
    1,
)
open(dst, 'w', encoding='utf-8').write(html)
PY

# 3. Generate a single-file standalone.html with the compiled story inlined
python3 - "$TEMPLATE" "$DIST_DIR/batavia.js" "$DIST_DIR/standalone.html" <<'PY'
import sys
tpl, game_path, out_path = sys.argv[1:4]
html = open(tpl, encoding='utf-8').read()
game = open(game_path, encoding='utf-8').read()
html = html.replace(
    '    <!-- BATAVIA_GAME_SCRIPT -->',
    '    <script>\n' + game + '\n    </script>',
    1,
)
open(out_path, 'w', encoding='utf-8').write(html)
PY

echo "Batavia JS build ready in $DIST_DIR"
ls -la "$DIST_DIR"
