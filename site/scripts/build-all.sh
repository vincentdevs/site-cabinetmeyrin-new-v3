#!/usr/bin/env bash
# Builds the three themed versions into ../new-4, ../new-5, ../new-6 and copies the copy guardrails into each.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/extract.py
for t in rivage:new-4 nuit:new-5 lumiere:new-6; do
  theme=${t%%:*}; dir=${t##*:}
  THEME=$theme npx astro build
  cp ../AGENTS.md ../swan.md "../$dir/"
done
echo "Built new-4 (Rivage), new-5 (Nuit), new-6 (Lumière)."
