#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${XCOM_MCP_ENV_FILE:-$HOME/.xcom-mcp.env}"

npm install --prefix "$PLUGIN_ROOT"
npm run --prefix "$PLUGIN_ROOT" build

if [ ! -f "$ENV_FILE" ]; then
  cp "$PLUGIN_ROOT/.env.example" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "Created private credential template: $ENV_FILE"
else
  echo "Credential file already exists: $ENV_FILE"
fi

echo "Fill $ENV_FILE with your own X API credentials, then restart Codex."
