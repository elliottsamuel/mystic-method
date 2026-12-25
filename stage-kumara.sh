#!/bin/bash
# Stage the Kumara story from this branch (kumara) to app.mysticmethod.com/stage/kumara/
# Copies the story player, its sketches, styles, fonts and soundtrack into the main checkout, then commits and pushes main.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); MAIN=${MAIN:-/home/user/mystic-method}; D=$MAIN/stage/kumara
V=$(date +%s); STAMP="kumara @ $(git -C "$SRC" rev-parse --short HEAD) · $(date -u '+%b %-d, %H:%M UTC')"
mkdir -p "$D/fonts"
cp "$SRC/learn/story.js" "$SRC/learn/river-sketches.js" "$SRC/learn/learn.css" "$SRC/learn/audio/kumara-story-mix-river.mp3" "$D/"
cp "$SRC/learn/fonts/"*.woff2 "$D/fonts/"
sed -i "s|river-sketches.js?v=[0-9]*|river-sketches.js?v=$V|" "$D/story.js"
sed -e "s|__V__|$V|g" -e "s|__STAMP__|$STAMP|" "$SRC/stage-src/kumara.html" > "$D/index.html"
cd "$MAIN" && git add stage/kumara && git commit -q -m "Stage: Kumara story from the kumara branch ($STAMP)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" && git push -q origin main && echo "staged: https://app.mysticmethod.com/stage/kumara/"
