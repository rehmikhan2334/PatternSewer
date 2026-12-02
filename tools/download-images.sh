#!/usr/bin/env bash
# Downloads every remote image used in the database into assets/img/remote/
# so the site serves them from your own server (faster + no dependency).
# Usage (from the project folder):  bash tools/download-images.sh
set -e
cd "$(dirname "$0")/.."
mkdir -p assets/img/remote
grep -oE 'https://[^"'"'"' ]+\.(webp|jpe?g|png)' database/patternsewer.sql | sort -u | while read -r u; do
  f="assets/img/remote/$(basename "${u%%\?*}")"
  if [ ! -f "$f" ]; then echo "↓ $f"; curl -fsSL "$u" -o "$f" || echo "  (failed: $u)"; fi
done
echo "Done. The site now uses the local copies automatically."
