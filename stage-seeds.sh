#!/bin/bash
# Stage the Seeds tab from this branch (seeds) to app.mysticmethod.com/stage/seeds/
# Only what changed is copied: index.html, v2.js, seeds.js, seeds.css and the seed icon.
# Everything else (styles, Mystica, voice, vendor, pictures) loads from the live app, through <base href="/">.
# Commits only stage/seeds, from a clean checkout of origin/main (never the main checkout, never stage/app), then pushes main.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); W=${STAGE_WT:-/home/user/mm-seeds-stage}; V=$(date +%s); SHA=$(git -C "$SRC" rev-parse --short HEAD)
git -C "$SRC" fetch -q origin main:refs/remotes/origin/main 2>/dev/null || git -C "$SRC" fetch -q origin
[ -d "$W" ] || git -C "$SRC" worktree add -q --detach "$W" origin/main
git -C "$W" checkout -q --detach origin/main
D=$W/stage/seeds; rm -rf "$D"; mkdir -p "$D/img"
cp "$SRC/img/nav-seeds.png" "$D/img/"
# the seed icon lives with the staged page; the nav builds its path from the tab, so that line is rewritten too
ICON="s#img/nav-\\$\\{k === 'ripples' \\? 'seeds' : k\\}\\.png#\\$\\{k === 'ripples' ? 'stage/seeds/img/nav-seeds' : 'img/nav-' + k\\}.png#; s#'drops', 'seeds'\\]\\.map\\(n => \`img/nav-\\$\\{n\\}\\.png\`\\)#'drops'].map(n => \`img/nav-\\$\\{n\\}.png\`), 'stage/seeds/img/nav-seeds.png'#; s#([\"'])img/nav-seeds\\.png#\\1stage/seeds/img/nav-seeds.png#g"
sed -E "$ICON; s/const VERSION = '([^']+)';/const VERSION = '\1 (staging)';/" "$SRC/v2.js" > "$D/v2.js"
sed -E "$ICON" "$SRC/seeds.js" > "$D/seeds.js"
cp "$SRC/seeds.css" "$D/seeds.css"
sed -E -e 's#<head>#<head>\n<base href="/">\n<meta name="robots" content="noindex">#' -e 's#<title>#<title>[STAGING] #' \
  -e "s#href=\"seeds\.css\?v=[0-9]+\"#href=\"stage/seeds/seeds.css?v=$V\"#" \
  -e "s#src=\"(v2|seeds)\.js\?v=[0-9]+\"#src=\"stage/seeds/\1.js?v=$V\"#g" "$SRC/index.html" > "$D/index.html"
[ -n "$DRY" ] && { echo "dry run: staged files in $D, nothing committed"; exit 0; }
cd "$W" && git add -- stage/seeds && git commit -q -m "Stage: the Seeds tab from the seeds branch ($SHA): $(git -C "$SRC" log -1 --format=%s)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" -- stage/seeds && git push -q origin HEAD:main && echo "staged $(git rev-parse HEAD): https://app.mysticmethod.com/stage/seeds/"
