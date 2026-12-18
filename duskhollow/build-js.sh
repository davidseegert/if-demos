#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENGINE_DIR="$SCRIPT_DIR/../.."
ENGINE_IF="$ENGINE_DIR/if-lang/if"
DIST_DIR="$SCRIPT_DIR/dist/js"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/assets"

# 1. Compile the dungeon logic to a direct ES5 JavaScript bundle (no WASM)
"$ENGINE_IF" --js -game "$SCRIPT_DIR/data" -out "$DIST_DIR/game.js"

# 2. Bundle the pure-canvas frontend and its replaceable pixel-art PNG assets
cp "$SCRIPT_DIR/web/index.html" "$DIST_DIR/index.html"
cp "$SCRIPT_DIR/web/app.js" "$DIST_DIR/app.js"
cp "$SCRIPT_DIR"/web/assets/*.png "$DIST_DIR/assets/"

echo "Duskhollow JS build ready in $DIST_DIR"
ls -la "$DIST_DIR" "$DIST_DIR/assets"
