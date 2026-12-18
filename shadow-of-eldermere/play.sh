#!/bin/bash
set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
WORKSPACE_DIR="$( cd "$SCRIPT_DIR/../.." && pwd )"

# Compile CLI interpreter binary if missing
if [ ! -f "$SCRIPT_DIR/if-cli" ]; then
    echo "Compiling CLI interpreter..."
    (cd "$WORKSPACE_DIR/if-lang" && go build -o "$SCRIPT_DIR/if-cli" ./cmd/if-cli)
fi

echo "Launching Shadow of Eldermere..."
"$SCRIPT_DIR/if-cli" -game "$SCRIPT_DIR/data"

