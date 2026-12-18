#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."

# Build WASM bundle via shared workspace script
"$ENGINE_DIR/wasm.sh" "$SCRIPT_DIR"

# Generate base64-embedded WASM fallback so index.html also works from file://
DIST_DIR="$SCRIPT_DIR/wasm-dist"
python3 - "$DIST_DIR/if-wasm.wasm" "$DIST_DIR/if-wasm.b64.js" <<'PY'
import base64, sys
src, dst = sys.argv[1], sys.argv[2]
data = base64.b64encode(open(src, 'rb').read()).decode('ascii')
with open(dst, 'w') as f:
    f.write('window.IF_WASM_B64="' + data + '";\n')
PY

# Mark packaged wasm-dist index as a WASM build for HTTP/HTTPS serving too
python3 - "$DIST_DIR/index.html" <<'PY'
import sys
p = sys.argv[1]
s = open(p).read()
marker = '    <script>window.IF_WASM_BUILD = true;</script>\n'
if 'IF_WASM_BUILD' not in s:
    s = s.replace('<head>', '<head>\n' + marker, 1)
    open(p, 'w').write(s)
PY

echo "Generated base64 WASM fallback: $DIST_DIR/if-wasm.b64.js"
