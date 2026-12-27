#!/bin/bash
# Stage the app from this branch (onboarding-mystica) to app.mysticmethod.com/stage/app/
# Only what changed is copied: index.html, v2.js, assist.css, Mystica’s new scripts and styles, and the new pictures.
# Everything else (styles, the Meadow and the story player, vendor, pictures) loads from the live app, through <base href="/">.
# Commits only stage/app, from a clean checkout of origin/main (never the main checkout), then pushes main.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); W=${STAGE_WT:-/home/user/mm-onb-stage}; V=$(date +%s); SHA=$(git -C "$SRC" rev-parse --short HEAD)
git -C "$SRC" fetch -q origin main:refs/remotes/origin/main 2>/dev/null || git -C "$SRC" fetch -q origin
[ -d "$W" ] || git -C "$SRC" worktree add -q --detach "$W" origin/main
git -C "$W" checkout -q --detach origin/main
D=$W/stage/app; rm -rf "$D"; mkdir -p "$D/img"
cp "$SRC"/img/kumara.webp "$SRC"/img/mystica-icon-*.webp "$D/img/"
NEW='s#\b(img/(mystica-icon-[0-9]+\.webp|kumara\.webp))#stage/app/\1#g'
for f in v2.js mystica-intro.js mystica-rank.js mystica-message.js; do sed -E "$NEW; s/const VERSION = '([^']+)';/const VERSION = '\1 (staging)';/" "$SRC/$f" > "$D/$f"; done
for f in assist.css mystica-intro.css mystica-rank.css; do sed -E 's#url\(img/#url(/img/#g; s#url\(/img/(mystica-icon-[0-9]+\.webp)#url(/stage/app/img/\1#g' "$SRC/$f" > "$D/$f"; done
sed -E -e 's#<head>#<head>\n<base href="/">\n<meta name="robots" content="noindex">#' -e 's#<title>#<title>[STAGING] #' \
  -e "s#href=\"(assist|mystica-intro|mystica-rank)\.css\?v=[0-9]+\"#href=\"stage/app/\1.css?v=$V\"#g" \
  -e "s#src=\"(v2|mystica-intro|mystica-rank|mystica-message)\.js\?v=[0-9]+\"#src=\"stage/app/\1.js?v=$V\"#g" "$SRC/index.html" > "$D/index.html"
cd "$W" && git add -- stage/app && git commit -q -m "Stage: the app from the onboarding-mystica branch ($SHA): Mystica’s welcome, her icon, would-you-rather, Find your Mystic Message

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" -- stage/app && git push -q origin HEAD:main && echo "staged $(git rev-parse HEAD): https://app.mysticmethod.com/stage/app/"
