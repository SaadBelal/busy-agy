#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required. Install from https://nodejs.org/ and re-run."
  exit 1
fi
node scripts/install.mjs
echo ""
echo "Next step in Antigravity:"
echo "  1. Open Plugins -> Busy Agy -> Themes"
echo "  2. Click Apply on 'Busy Agy' (Dark or Light)"
