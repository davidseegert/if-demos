#!/bin/bash
set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
ENGINE_DIR="$SCRIPT_DIR/../../if-lang"
PORT="${1:-8080}"

# Compile dedicated graphic novel server with session & restart support
(cd "$ENGINE_DIR" && go build -o "$SCRIPT_DIR/if-server" "$SCRIPT_DIR/server.go")

echo "Starting Tokyo 2000 Graphic Novel Server on http://localhost:$PORT..."
exec "$SCRIPT_DIR/if-server" -game "$SCRIPT_DIR/data" -port "$PORT"
