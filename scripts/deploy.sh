#!/bin/bash
# Build the site and publish dist/ to the gh-pages branch (served by GitHub Pages).
# Usage, from the project folder:  bash scripts/deploy.sh
set -euo pipefail

cd "$(dirname "$0")/.."
export PATH="$HOME/.local/node/bin:$HOME/.local/bin:$PATH"

REMOTE=$(git remote get-url origin)
NAME=$(git config user.name)
EMAIL=$(git config user.email)
npm run build

OUT=$(mktemp -d)
cp -R dist/. "$OUT/"
touch "$OUT/.nojekyll" # serve files as-is, no Jekyll processing

cd "$OUT"
git init -q -b gh-pages
git add -A
git -c user.name="$NAME" -c user.email="$EMAIL" commit -q -m "Deploy site $(date '+%Y-%m-%d %H:%M')"
git -c http.version=HTTP/1.1 -c http.postBuffer=157286400 push -q -f "$REMOTE" gh-pages
rm -rf "$OUT"
echo "Published. GitHub Pages updates within a minute or two."
