#!/bin/bash
# Stage the app from this branch (lake-sheet, built on onboarding-mystica) to app.mysticmethod.com/stage/app/
# Only what changed is copied: index.html, v2.js, assist.js/css, lake.css (v1.93.4), voice.js/css (v1.93.12), Mystica’s new scripts and styles, her core, the story frame’s learn.js, and the new pictures.
# Everything else (styles, the Meadow and the story player, vendor, pictures) loads from the live app, through <base href="/">.
# Commits only stage/app, from a clean checkout of origin/main (never the main checkout), then pushes main.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); W=${STAGE_WT:-/home/user/mm-lake-stage}; V=$(date +%s); SHA=$(git -C "$SRC" rev-parse --short HEAD)
git -C "$SRC" fetch -q origin main:refs/remotes/origin/main 2>/dev/null || git -C "$SRC" fetch -q origin
[ -d "$W" ] || git -C "$SRC" worktree add -q --detach "$W" origin/main
git -C "$W" checkout -q --detach origin/main
D=$W/stage/app; rm -rf "$D"; mkdir -p "$D/img"
cp "$SRC"/img/kumara.webp "$SRC"/img/kumara-story.webp "$SRC"/img/mystica-icon-*.webp "$D/img/"; mkdir -p "$D/mystica-core" "$D/learn"
NEW='s#\b(img/(mystica-icon-[0-9]+\.webp|kumara(-story)?\.webp))#stage/app/\1#g; s#learn/\?embed=story#stage/app/learn/?embed=story#g'
for f in v2.js assist.js voice.js mystica-intro.js mystica-rank.js mystica-message.js; do sed -E "$NEW; s/const VERSION = '([^']+)';/const VERSION = '\1 (staging)';/" "$SRC/$f" > "$D/$f"; done
for f in assist.css lake.css voice.css mystica-intro.css mystica-rank.css; do sed -E 's#url\(img/#url(/img/#g; s#url\(/img/(mystica-icon-[0-9]+\.webp)#url(/stage/app/img/\1#g' "$SRC/$f" > "$D/$f"; done
cp "$SRC/mystica-core/core.js" "$D/mystica-core/core.js"
# the story frame: its page under <base href="/learn/"> (everything else from the live Meadow), and learn.js with its imports pointed at the live ones
sed -E "s#import\('\./#import('/learn/#g" "$SRC/learn/learn.js" > "$D/learn/learn.js"
sed -E -e 's#<head>#<head>\n<base href="/learn/">\n<meta name="robots" content="noindex">#' -e "s#src=\"learn\.js\?v=[0-9]+\"#src=\"/stage/app/learn/learn.js?v=$V\"#" "$SRC/learn/index.html" > "$D/learn/index.html"
sed -E -e 's#<head>#<head>\n<base href="/">\n<meta name="robots" content="noindex">#' -e 's#<title>#<title>[STAGING] #' \
  -e "s#href=\"(assist|lake|voice|mystica-intro|mystica-rank)\.css\?v=[0-9]+\"#href=\"stage/app/\1.css?v=$V\"#g" \
  -e "s#src=\"(v2|assist|voice|mystica-intro|mystica-rank|mystica-message)\.js\?v=[0-9]+\"#src=\"stage/app/\1.js?v=$V\"#g" -e "s#src=\"mystica-core/core\.js\?v=[0-9]+\"#src=\"stage/app/mystica-core/core.js?v=$V\"#" "$SRC/index.html" > "$D/index.html"
cd "$W" && git add -- stage/app && git commit -q -m "Stage: the app from the lake-sheet branch ($SHA): $(git -C "$SRC" log -1 --format=%s -- v2.js)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017GycLXCLEVsxPfzX4LxE8G" -- stage/app && git push -q origin HEAD:main && echo "staged $(git rev-parse HEAD): https://app.mysticmethod.com/stage/app/"
