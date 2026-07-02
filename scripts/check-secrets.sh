#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"

blocked_patterns=(
  'AKIA[0-9A-Z]{16}'
  'gh[pousr]_[A-Za-z0-9_]{20,}'
  'github_pat_[A-Za-z0-9_]{20,}'
  'sk-[A-Za-z0-9]{20,}'
  'xox[baprs]-[A-Za-z0-9-]{20,}'
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
)

for pattern in "${blocked_patterns[@]}"; do
  if rg --hidden --no-ignore -n -g '!.git' -g '!node_modules' -g '!dist' -g '!package-lock.json' -- "$pattern" "$ROOT"; then
    echo "Potential secret matched pattern: $pattern" >&2
    exit 1
  fi
done

if rg --hidden --no-ignore -n \
  -g '!.git' \
  -g '!node_modules' \
  -g '!dist' \
  -g '!*.example' \
  -g '!README.md' \
  -g '!scripts/check-secrets.sh' \
  'X_(CONSUMER_KEY|CONSUMER_SECRET|ACCESS_TOKEN|ACCESS_TOKEN_SECRET|BEARER_TOKEN)=\S+' "$ROOT"; then
  echo "Potential X credential assignment found outside an example file." >&2
  exit 1
fi

echo "No obvious secrets found."
