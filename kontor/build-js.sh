#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."
ENGINE_IF="$ENGINE_DIR/if-lang/if"
DIST_DIR="$SCRIPT_DIR/dist/js"

mkdir -p "$DIST_DIR/vendor"

# 1. Compile the story to a direct ES5 JavaScript bundle (no WASM)
"$ENGINE_IF" --js -game "$SCRIPT_DIR/data" -out "$DIST_DIR/game.js"

# 2. Bundle the custom 3D frontend and the locally vendored Three.js build
cp "$SCRIPT_DIR/web/index.html" "$DIST_DIR/index.html"
cp "$SCRIPT_DIR/web/app.js" "$DIST_DIR/app.js"
cp "$SCRIPT_DIR/web/vendor/three.min.js" "$DIST_DIR/vendor/three.min.js"
cp "$SCRIPT_DIR/web/vendor/THREE-LICENSE.txt" "$DIST_DIR/vendor/THREE-LICENSE.txt"

echo "Kontor JS build ready in $DIST_DIR"
ls -la "$DIST_DIR" "$DIST_DIR/vendor"
