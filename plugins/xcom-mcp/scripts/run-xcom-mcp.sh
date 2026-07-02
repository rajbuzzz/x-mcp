#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${XCOM_MCP_ENV_FILE:-$HOME/.xcom-mcp.env}"
SERVER_PATH="${XCOM_MCP_SERVER_PATH:-$PLUGIN_ROOT/dist/index.js}"

if [ ! -f "$SERVER_PATH" ]; then
  if command -v npm >/dev/null 2>&1 && [ -f "$PLUGIN_ROOT/package.json" ]; then
    npm install --silent --prefix "$PLUGIN_ROOT" >&2
    npm run --silent --prefix "$PLUGIN_ROOT" build >&2
  fi
fi

if [ ! -f "$SERVER_PATH" ]; then
  echo "Missing X.com MCP server build at $SERVER_PATH." >&2
  echo "Run npm install and npm run build in $PLUGIN_ROOT." >&2
  exit 1
fi

if [ -f "$ENV_FILE" ]; then
  export DOTENV_CONFIG_PATH="$ENV_FILE"
fi

exec node "$SERVER_PATH"
