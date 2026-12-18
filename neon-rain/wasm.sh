#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."

# Build the encrypted, self-contained WASM bundle into ./wasm-dist
"$ENGINE_DIR/wasm.sh" "$SCRIPT_DIR"

# Generate base64 fallback so wasm-dist/index.html also works from file://
DIST_DIR="$SCRIPT_DIR/wasm-dist"
python3 - "$DIST_DIR/if-wasm.wasm" "$DIST_DIR/if-wasm.b64.js" <<'PY'
import base64, sys
src, dst = sys.argv[1], sys.argv[2]
data = base64.b64encode(open(src, 'rb').read()).decode('ascii')
with open(dst, 'w') as f:
    f.write('window.IF_WASM_B64="' + data + '";\n')
PY

# Customize the standalone player page for the WASM runtime
# (data/server/index.html is copied into wasm-dist by wasm.sh because it
# overrides the generic player template; add wasm_exec.js for WASM boot.)
python3 - "$DIST_DIR/index.html" <<'PY'
import sys
p = sys.argv[1]
s = open(p).read()
s = s.replace('<title>Interactive Fiction</title>', '<title>NEON RAIN</title>')
if 'wasm_exec.js' not in s:
    s = s.replace('<script src="if.js"></script>',
                  '<script src="wasm_exec.js"></script>\n    <script src="if.js"></script>', 1)
open(p, 'w').write(s)
PY

echo "Neon Rain WASM build ready in $DIST_DIR"
