#!/bin/bash
# Stage Build like a Mystic from this branch (builder) to app.mysticmethod.com/stage/build/
set -e
SRC=$(cd "$(dirname "$0")" && pwd); MAIN=${MAIN:-/home/user/mystic-method}; D=$MAIN/stage/build; V=$(date +%s)
mkdir -p "$D"; cp "$SRC/build/build.js" "$SRC/build/build.css" "$SRC/build/mystic-thanks-2.mp4" "$SRC/build/mystic-thanks-2.jpg" "$SRC/build/consent.js" "$SRC/build/consent.css" "$D/"   # the thank-you video after the $5, and its poster
sed -e "s|build.js?v=[0-9]*|build.js?v=$V|; s|build.css?v=[0-9]*|build.css?v=$V|; s|consent.js?v=[0-9]*|consent.js?v=$V|; s|consent.css?v=[0-9]*|consent.css?v=$V|; s|<title>|<meta name=\"robots\" content=\"noindex\"><title>[STAGING] |" "$SRC/build/index.html" > "$D/index.html"
cd "$MAIN" && git add stage/build && git commit -q -m "Stage: Build like a Mystic from the builder branch ($(git -C "$SRC" rev-parse --short HEAD))

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" && git push -q origin main && echo "staged: https://app.mysticmethod.com/stage/build/"
