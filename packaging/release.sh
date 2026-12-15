#!/bin/bash
# Publishes a release: tag vX.Y.Z + GitHub Release (notes = the "## X.Y.Z" section of CHANGELOG.md).
# Usage:  packaging/release.sh 0.2.1
# Before: bump "version" in package.json, add the "## 0.2.1" section to CHANGELOG.md, commit everything on main.
set -e
V="$1"; [ -n "$V" ] || { echo "usage: packaging/release.sh X.Y.Z"; exit 1; }
cd "$(dirname "$0")/.."
[ "$(git rev-parse --abbrev-ref HEAD)" = "main" ] || { echo "not on main"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "the working tree is not clean: commit first"; exit 1; }
grep -q "\"version\": \"$V\"" package.json || { echo "package.json is not at $V"; exit 1; }
NOTES="$(awk -v h="## $V" '$0==h{f=1;next} /^## /{f=0} f' CHANGELOG.md)"
[ -n "$NOTES" ] || { echo "CHANGELOG.md has no '## $V' section"; exit 1; }
git rev-parse "v$V" >/dev/null 2>&1 && { echo "tag v$V already exists"; exit 1; }
git tag -a "v$V" -m "v$V"
git push origin main "v$V"
gh release create "v$V" --title "v$V" --notes "$NOTES"
echo "released v$V"
