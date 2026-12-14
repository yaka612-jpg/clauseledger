#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$ROOT_DIR/.tools/node-v24.24.0-darwin-arm64/bin:$PATH"
FORGE="$ROOT_DIR/node_modules/.bin/forge"

if [[ -z "${FORGE_EMAIL:-}" || -z "${FORGE_API_TOKEN:-}" ]]; then
  echo "ERROR: Export FORGE_EMAIL and FORGE_API_TOKEN first."
  echo "Example:"
  echo "  export FORGE_EMAIL='yaka1.yt1@gmail.com'"
  echo "  export FORGE_API_TOKEN='<your-atlassian-api-token>'"
  exit 1
fi

cd "$ROOT_DIR"
echo "1. Verifying Node 24 & Forge CLI..."
node -v
"$FORGE" --version

echo "2. Running unit & manifest contract tests..."
node --test test/*.test.js

if grep -q "00000000-0000-0000-0000-000000000000" manifest.yml; then
  echo "3. Registering ClauseLedger on Atlassian Forge..."
  "$FORGE" register "ClauseLedger" --non-interactive
else
  echo "3. App already registered in manifest.yml."
fi

echo "4. Running forge lint..."
"$FORGE" lint

echo "5. Deploying ClauseLedger to production (-e production)..."
"$FORGE" deploy -e production --non-interactive

echo "6. Next: provision a free 90-day Enterprise Rovo Demo Site & install:"
echo "   $FORGE site provision"
echo "   $FORGE install --demo-site -e production"
echo "   Then enable Distribution -> Sharing at https://developer.atlassian.com/console/myapps/"
