#!/usr/bin/env bash
# Builds the site for GitHub Pages (served under /<repo>/) and pushes it to the gh-pages branch.
# Usage (from Git Bash):  bash _tools/deploy-gh.sh
set -euo pipefail
REPO="inkvale"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE="$(git -C "$ROOT" remote get-url origin)"
DIST="$ROOT/dist"

rm -rf "$DIST"
( cd "$ROOT/_tools" && MSYS_NO_PATHCONV=1 OUT="$(cygpath -m "$DIST")" BASE="/$REPO" node build.mjs >/dev/null )
rm -f "$DIST/_redirects"
touch "$DIST/.nojekyll"

cd "$DIST"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$ROOT" config user.name)" -c user.email="$(git -C "$ROOT" config user.email)" \
  commit -q -m "Deploy site $(date -u +%Y-%m-%dT%H:%MZ)"
git push -q -f "$REMOTE" gh-pages
echo "Deployed → https://$(echo "$REMOTE" | sed -E 's#.*github.com[/:]([^/]+)/.*#\1#').github.io/$REPO/"
