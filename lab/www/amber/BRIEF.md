# BRIEF — this-impulse ("Amber")

## What this is

minormobius mentioned an old experiment: backing up the OTOL mammal phylo
dataset onto their own ATProto PDS (that shipped elsewhere, as
phylo.minomobi.com — not in this repo). The thread turned to linkrot
(fia.umd.edu's arc-of-lakes piece going cold, croissanthology's own
substack post arguing you should archive the links you post before they
rot). minormobius connected the two: ATProto already fixes storage
ownership, so "maybe I could repurpose the fallen account to perform this
function on demand." Read as: take the shape of the old backup experiment
(store external data in a PDS) and generalize it into an on-demand
link-archiver, rather than a one-off phylo-specific script.

Shipped turn one: **Amber**. Type a Bluesky handle, it reads that
account's last 100 posts (own posts only, not reposts) via
`getAuthorFeed`, pulls every outbound link out of rich-text facets and
external-embed cards, and lists them. Sign in with Bluesky and it saves
the checked links — URL, the post text, the post's own permalink, when it
went out — into *your own* `com.minomobi.lab.doc` records, keyed by a
SHA-256 hash of the URL so re-scanning is idempotent rather than
duplicating. A second panel shows everything already saved, each
removable.

## Decisions

- **"Repurpose the fallen account" became self-serve, not a bot.** There
  is no lab backend and no stored credential a build here could hold on
  anyone's behalf — `pds.js` is deliberately architected so state only
  ever lands in the signed-in visitor's own repo. So instead of one
  account doing this for everyone "on demand," every visitor gets the
  same on-demand function for themselves. Said plainly in NOTE.txt — this
  is the one line of the request I didn't build literally.
- **Scanning is unauthenticated; saving is not.** Anyone can preview what
  a handle's links look like (satisfies "subject the visitor named");
  only a signed-in session can write, and it only ever writes into that
  session's own repo. Didn't bother gating "you can only scan your own
  handle" — reading is harmless and letting someone preview a friend's
  link list before deciding whether to point them at this tool seemed
  more useful than restrictive.
- **No attempt to fetch the destination page itself.** The lab worker's
  CSP `connect-src` is `public.api.bsky.app` + `plc.directory` only — no
  arbitrary origin, by design (see lab/www/CLAUDE.md's whole "the one
  rule with teeth" section and the asset-fetching writeup). So this
  archives the *fact and context* of the link — url, source post, date —
  not a snapshot of the target. Said on the page itself, not just in
  here, since that's a real limitation a visitor should know about before
  trusting it as a linkrot fix.
- **Quote-post and image/video embeds are not counted as "links posted."**
  Only rich-text facet links and `app.bsky.embed.external` card URLs
  count. A quote embeds another post's *content*, not a URL the author
  typed — including it would mean archiving someone else's post as if it
  were a link the account posted.
- **One page of up to 100 posts, no pagination.** Simplest thing that
  covers "recent posts" for the turn-one budget.

## The plan — what's not built yet, in order

1. **Pagination past 100 posts.** `getAuthorFeed` returns a `cursor`; a
   "scan further back" button that re-calls with `cursor` and appends is
   the natural next step for an account with real history. Not done
   because one call already demonstrates the mechanism end to end.
2. **A bulk "archive everything, keep scanning" mode** for someone who
   wants their whole link history, not just the most recent page — needs
   #1 first, then a loop with a progress bar and a stop button (this is a
   real network operation per page, don't fire it all at once).
3. **Surfacing whether a saved link still resolves.** This site can't
   fetch arbitrary URLs to check, so it was never going to show "this one
   404s now" — but if a future site is ever given a narrow, reviewed way
   to HEAD-check a URL, this archive is exactly the data that would use
   it. Worth remembering as the actual "fixes linkrot" payoff; right now
   this only prevents *new* linkrot, it doesn't detect existing rot.
4. **A standalone export** (a JSON or plain-text download of the archive)
   so the data is portable without needing another ATProto client that
   knows to read `com.minomobi.lab.doc` records of `kind: 'link'`.

## Fixed after the screenshot pass

The production screenshot showed an unlabeled dark circle sitting between the
handle input and the buttons, before any scan had run. Cause: the page's own
`.who { display: flex; ... }` rule has the same specificity as `_kit`'s
`.hidden { display: none; }` and comes later in the cascade, so it won even
with the `hidden` class present — rendering the empty avatar placeholder (no
image, no name/handle text yet) as a bare circle. Added `.who.hidden { display:
none; }` to make the override explicit.

## Gotchas

- `store.save(name, data, opts)` computes its record key by sanitizing
  **`name` itself**, not a hash of `data` — passing a raw URL as `name`
  silently truncates at 40 chars and different long URLs can collide.
  Hash the URL yourself first (`crypto.subtle.digest('SHA-256', …)`) and
  pass the hash as `name`. Cost some re-reading of `pds.js` before it
  clicked that `key()`'s `.slice(0,40)` applies to the *name*, not the
  whole prefixed key.
- To `remove()` a record found via `store.list()`, you need the
  unprefixed `name`, not the full `rkey` the record's `uri` ends in —
  `list()` returns raw PDS records, and the prefix stripping
  (`${slug}.`) has to happen on the caller's side; there's no helper for
  it in `pds.js`. Did it by slicing `store.slug.length + 1` off the end
  segment of `uri`.
- `getAuthorFeed` items for the author's **own reposts** also carry a
  `reason` field (same shape as a repost-by-someone-else) — filtering
  `!it.reason` removes both, which is what "links as posted" should mean
  (a repost isn't a link the account itself wrote into a post), but it's
  easy to assume `reason` only ever means "someone else boosted this."
