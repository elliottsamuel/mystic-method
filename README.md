# Mystic Method

A calm productivity app built around the Mystic Method:
See Your Destination, Visualize the Path, Feel the Transformation, Follow Your Strategy, Be Yourself.

## Lexicon

- **B and A**: every priority starts with B, where you’re going: one clear picture of what you’re creating, as if it’s already true (Step 1, See Your Destination). Then A, where you are now: your starting point, which opens onto the path to B (Step 2, Visualize the Path). Each side has a River, the picture (what you see), and a Lake, the feeling (how it feels to be there, or here). Each has a headline, which the cards show, and a description. Changes are logged once a day per field (the last version that day), and the Log shows what each has been over time.
- **Currents**: the things you’re moving toward (A → B). Name them in the present tense, as if already true. They nest (parent / child) and link to each other (related, or one comes before another).
- **Drops**: single actions inside a Current. A Drop can grow into a Current of its own.
- **My journey**: the big A → B of your life, above the Circles. Every Circle, priority and task is a step on it. It’s never ranked as a priority.
- **Circles**: Self, Ohana, Collective, After Glow, Kumara. Each has a vision and opens to show its priorities; a Current can live in several.
- **Priorities**: a ranked list of Currents. The top five get the spotlight; a new #1 moves everything else down.
- **Earlier A’s**: when you update a Point A, the version before it is kept (one per sitting), so you can look back at where you were.
- **Feelings**: capture what you feel, what it’s telling you, and how its energy can move you forward.

Nothing is ever “overdue”. Unfinished Drops wait until you’re ready, and you can set one down at any time.

## How it works

- `index.html`, `app.js`, `app.css`: a single page with no build step. Hosted on GitHub Pages.
- `vendor/supabase.js`: supabase-js 2.120.0 (UMD), vendored.
- `supabase/schema.sql`: tables, row-level security (each account sees only its own rows), and a trigger that gives new accounts their five Circles.
- Sign in by email link (or password). Add `?demo` to the URL to try it with sample data kept only in your browser.

## Run locally

```sh
python3 -m http.server 8790
# open http://localhost:8790/?demo
```

## House rules

- **Typographic quotes, always.** Use ’ ‘ “ ” in all copy, never straight ' or " (and never the foot or inch marks ′ ″). The app converts straight quotes as you type and again when it saves.
