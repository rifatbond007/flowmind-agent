#!/usr/bin/env bash
# Prints the next version (like v0.3.0) from the commits since the last v* tag, or nothing when there are none.
# feat!: or "BREAKING CHANGE" -> major, feat: -> minor, anything else -> patch.
# Squash merges are titled "PR: feat: ...", and their message lists the branch's commits as "* feat: ...".
set -euo pipefail

last=$(git describe --tags --abbrev=0 --match 'v[0-9]*' 2>/dev/null || true)
if [ -n "$last" ]; then
  range="$last..HEAD"; base=${last#v}
else
  range=HEAD; base=$(node -p "require('./package.json').version") # the first release starts from package.json
fi

log=$(git log --format='%s%n%b' "$range")
[ -z "$(git rev-list "$range")" ] && exit 0

types=$(printf '%s\n' "$log" | sed -nE 's/^(\* )?(PR: )?([a-z]+)(\([^)]*\))?(!?):.*/\3\5/p')
if printf '%s\n' "$types" | grep -q '!$' || printf '%s\n' "$log" | grep -q '^BREAKING CHANGE'; then bump=major
elif printf '%s\n' "$types" | grep -qx 'feat'; then bump=minor
else bump=patch
fi

IFS=. read -r major minor patch <<<"$base"
case $bump in
  major) major=$((major + 1)); minor=0; patch=0 ;;
  minor) minor=$((minor + 1)); patch=0 ;;
  patch) patch=$((patch + 1)) ;;
esac
echo "v$major.$minor.$patch"
