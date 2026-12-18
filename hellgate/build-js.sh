#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."
ENGINE_IF="$ENGINE_DIR/if-lang/if"
DIST_DIR="$SCRIPT_DIR/dist/js"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"

# 1. Compile the .if game logic to a direct ES5 JavaScript bundle (no WASM)
"$ENGINE_IF" --js -game "$SCRIPT_DIR/data" -out "$DIST_DIR/game.js"

# 2. Copy the pure-canvas frontend (all art is generated procedurally in app.js)
cp "$SCRIPT_DIR/web/index.html" "$DIST_DIR/index.html"
cp "$SCRIPT_DIR/web/app.js" "$DIST_DIR/app.js"

echo "Hellgate JS build ready in $DIST_DIR"
ls -la "$DIST_DIR"
