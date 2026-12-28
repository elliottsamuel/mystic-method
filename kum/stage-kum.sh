#!/bin/bash
# Stage Kūm in the app (this folder, kum/) to app.mysticmethod.com/stage/app/kum/
# Copies kum/** into stage/app/kum/ of a clean checkout of origin/main (never the main checkout), commits only stage/app/kum/, pushes main.
# The page’s few links up to the app (../voice.js, ../voice.css, ../img/, ../learn/) point at the live app’s files there; ../ itself
# (Back on her first screen, and “Save to my goal”) stays relative, so it returns to the staged app at /stage/app/.
# Run it after stage-app.sh (which clears stage/app/ before it copies).
set -e
SRC=$(cd "$(dirname "$0")" && pwd); REPO=$(git -C "$SRC" rev-parse --show-toplevel); W=${STAGE_WT:-/home/user/mm-kum-stage}; SHA=$(git -C "$SRC" rev-parse --short HEAD)
git -C "$REPO" fetch -q origin main:refs/remotes/origin/main 2>/dev/null || git -C "$REPO" fetch -q origin
[ -d "$W" ] || git -C "$REPO" worktree add -q --detach "$W" origin/main
git -C "$W" checkout -q --detach origin/main
D=$W/stage/app/kum; rm -rf "$D"; mkdir -p "$D"
cp -r "$SRC/img" "$SRC/audio" "$D/"
sed -E -e 's#<title>#<title>[STAGING] #' -e 's#"\.\./(voice\.(js|css)[^"]*)"#"/\1"#g' -e "s#(['\"])\.\./(img|learn)/#\1/\2/#g" "$SRC/index.html" > "$D/index.html"
cd "$W" && git add -- stage/app/kum && git commit -q -m "Stage: Kūm in the app from the kum-app branch ($SHA)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" -- stage/app/kum && git push -q origin HEAD:main && echo "staged $(git rev-parse HEAD): https://app.mysticmethod.com/stage/app/kum/"
