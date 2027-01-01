# The stage gate

`gate.js` + `gate.css`, one script tag early in the `<head>` of a stage page:

```html
<script src="/stage/gate/gate.js" data-share="studio"></script>
```

`data-share` is the project’s key in `shares.json`, which says who each stage page is for:

- `climbers`: any stage climber (the app’s stage);
- `invited`: climbers this project is shared with (Mystic Studios);
- `mystic`: Mystic only (the hub).

Mystic (`profiles.role = 'admin'`) sees everything. Everyone else gets the invitation: what stage climbing is, what Mystic is sharing with them, and “Join the stage climbers” (sign in with the app’s own account, then a request with their name and user id, never their email).

## Before and after supabase/044

044 is written but **not applied**. Until it is, the tables are missing, so only Mystic counts as a climber, and requests go only to Formspree. Once it runs, the gate reads `stage_climbers` and `stage_access`, and writes requests to `stage_climber_requests` (Formspree still sends Mystic a note). Letting someone in is two inserts, shown at the top of 044.

## Friend links

`shares.json` `links` lists projects that open with a link and no account: `app.mysticmethod.com/studio/stage?with=friends` lets that browser into Mystic Studios for 60 days (kept in `localStorage` as `mm-stage-friend`; the `with` key is taken off the address at once). They arrive on the page itself, with one quiet welcome line in its `[data-stage-welcome]` slot, and their notes go through the feedback sheet marked `from: 'friend-link'`. Anyone with the link gets in, so it’s for sharing with people Mystic is happy to let see it; to close it, remove the key from `links`.

## View as

Mystic can look at stage pages as Mystic, a Stage climber (someone this page is shared with), Friend (link): exactly what his friend link shows, Signed in (not a climber) or a Visitor. “View as” is in the stage drawer; the choice is kept in `localStorage` (`mm-view-as`) across reloads, with a slim pill at the bottom while it’s on. In a preview, nothing is sent (no sign-in email, no request).

## Honesty note

The stage files are public static files on GitHub Pages, and the repository is public. This gate shapes the experience: it decides what people see when they open a link. It doesn’t truly secure the files; anyone who knows where to look can read them. Real protection needs private hosting (a private repository with private Pages, or a host that checks the account before serving a file).

Later: each person gets their own section, with a switcher between their own space and other people’s. `shares.json` and `stage_access` are per project so that can grow from here.
