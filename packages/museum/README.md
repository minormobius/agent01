# museum — a backup of norvid's simcluster museum threads

The SIMCLUSTER ART PROJECTS threads (chapter 1, now closed and reported at
[b.mino.mobi/obit](https://b.mino.mobi/obit/); chapter 2, THREAD 2.0, open) are
an art archive that lives in other people's repos. This copies them into an
archive account's repo, so the museum survives a deleted account, a broken
PDS, or a thread too deep for the app to open.

| file | what it is |
|---|---|
| `collections.json` | what is backed up: each thread's chapters by root post. Add a chapter when a new thread opens |
| `museum.js` | pure: record keys, blob refs, the item record, the decisions. Gated by `museum.selftest.mjs` |
| `backup.mjs` | node, network: survey, then copy. `--dry-run` surveys and writes nothing |
| `lexicons/com.minomobi.museum.item.json` | the record |
| `.github/workflows/museum-backup.yml` | runs it: daily, and by hand (dry run by default) |
| `b/worker.js` | serves the museum feeds (`museum-*` generators) from the index; `museum.js` is bundled into it, so a change here redeploys b |

## What an item is

One public post, copied: `com.minomobi.museum.item`, record key
`<author DID>:<rkey>`, holding the **original `app.bsky.feed.post` record
verbatim** in `post`, plus `source` (uri + the CID of the version copied),
`author` (DID, handle and name at capture), `collection`, `chapter`, `role`
(`thread`, a post in the thread; `quoted`, a work it quoted) and `via`.

**Verbatim works because a blob's CID is the hash of its bytes.** The backup
reads each record and each blob from the **author's own PDS** (never a CDN
rendition), checks the bytes against the CID, and uploads the same bytes to the
archive, which therefore gives them the same CID. The copied record's blob refs
are untouched and now point at blobs the archive's repo holds, so the PDS keeps
them. A blob not copied (video in an images-only run, over the 50 MB cap,
unreachable) is replaced by a `#missingBlob` marker saying why, because a PDS
refuses a record that references a blob it does not have.

## The rules it keeps

- **An author's deletion is honoured.** If the source post is deleted, or taken
  down, the copy is removed on the next run. If the account is merely
  deactivated, or its PDS is down, the copy stays: that is what a backup is
  for. `--keep-deleted` turns deletion-following off; it is not the default.
- **Authors who asked logged-out apps not to show them are skipped** (their own
  `!no-unauthenticated` label). Republishing them publicly would undo the one
  setting they chose for this. 27 posts, at the first survey.
- **Attribution is in every record**: the source uri and CID, the author's DID
  and handle.
- It writes only its own records: `com.minomobi.museum.item`, the feed index, and the four feed generators. No posts, no replies, no likes.

## The museum feeds

The archive account also publishes four Bluesky feeds that scroll both threads
as **one museum**, so it can be walked in the app:

| feed (rkey) | order |
|---|---|
| `museum-walk` · Simcluster Museum | as filed, oldest first: the walk |
| `museum-new` · Museum: new arrivals | latest filings first |
| `museum-loved` · Museum: most loved | most-liked works first |
| `museum-shuffle` · Museum: shuffle | random, a new order each day (stable across pages) |

**What is shown is the exhibit, not the filing.** A thread post that quotes a
work shows the work itself, by its own artist; a work posted straight into the
thread (pictures, video, a link card) shows as itself; talk, and posts that
quote the thread back, are left out; a work filed twice appears once.
`exhibits()` in `museum.js`, selftested. 1,719 exhibits at the first survey.

**The feeds point at the original posts**, never the copies (a feed can only
list `app.bsky.feed.post`s), so a deleted work drops out of every feed on its
own, and every post shows its artist's name.

How it is wired, with no new service:
- each run of `backup.mjs` writes `com.minomobi.museum.index` (rkey `self`):
  the orders as a JSON blob, and puts the four `app.bsky.feed.generator`
  records, served by `did:web:b.mino.mobi`;
- b's worker answers `getFeedSkeleton` for any generator whose rkey is a
  `museum-*` name by reading that index from the **generator's own account**,
  cached 10 minutes. So whichever account runs the backup owns the feeds; the
  worker holds no config.

The account is meant to be a dedicated, anonymous museum account, not a person
and not a persona. The feeds name no one but the artists.

## Size (survey, 2026-12-15)

| | |
|---|---|
| posts | 3,545: 1,937 in the two threads, 1,608 quoted works, 177 authors |
| images | 1,074 blobs, **906 MB** (largest 2 MB) |
| video | 654 blobs, **7.95 GB** (largest 224 MB; 25 over 50 MB) |
| no media | 1,976 posts (text, links, quotes) |

So video is opt-in (`--media all`): it is 90% of the bytes. A run copies at
most `--max-items` (300) items and `--max-mb` (400) MB, so the image pass takes
three or four daily runs, and after that a run only picks up what is new.

## Checked

Against a local PDS (`@atproto/dev-env` 0.7.29), with the real thread as the
source: items written with the verbatim post; the blob held by the archive and
served back from `sync.getBlob` with the original CID and bytes; a second run
skipped everything already copied and carried on from where the budget stopped.
Not yet run against a real archive account.

```bash
node packages/museum/museum.selftest.mjs
node packages/museum/backup.mjs --dry-run
```
