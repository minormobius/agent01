# club — club.mino.mobi

A book club on Bluesky: chapter notes that stay hidden until you have read that
far. Members sign in with the shared mino.mobi sign-in and post into **their
own repos**. The site gathers the records and stores nothing. A "laser-focused
wave": the same shape as wave (records in members' repos, gathered by an app),
narrowed to one club and one book at a time.

## Facts

| | |
|---|---|
| Surface | `club` |
| Dir | `club/` |
| Endpoint | `club.mino.mobi` (plain route, no custom-domain slot) |
| Type | fullstack (assets + a small read-only worker) |
| Owning branch | `claude/focused-knuth-f0oawl` |
| Deploy | `.github/workflows/deploy-club.yml`: selftest → `route-dns.mjs --apply` → `wrangler deploy` → fails unless the page and `/api/club` answer |

## The records (public, in each member's own repo)

| collection | who writes it | key | holds |
|---|---|---|---|
| `com.minomobi.club.book` | the host only (others' are ignored) | tid | title, author, chapter count; optional `chapterLabels` ("Nightside 1" … "Lake 13", for a book in parts numbered across the whole) and `schedule` (`[{chapter, by: YYYY-MM-DD}]`) |
| `com.minomobi.club.progress` | each member | **the book's rkey** (one per member per book; moving the slider replaces it) | book URI, chapter, updatedAt |
| `com.minomobi.club.note` | each member | tid | book URI, chapter (omitted = general talk), text; optional `images` (≤ 4 blobs with alt text and aspect ratio) and `audio` (a voice note blob + `durationMs`). A note needs text or an attachment |

The current book is the host's newest valid `book` record.

**Setting a book from the announcement post.** The host form's *from a post*
box takes a bsky.app post link. It reads the post through the public API and
`parseSchedule()` turns it into a book:
- the title comes from its link card (`cleanTitle` drops the parenthetical);
- the author from "read <Name>" (`authorFrom`);
- parts from bare heading lines;
- deadlines from `Ch N by Mon D` lines.

A part runs to its last deadline's chapter. Dates take the post's year and roll
over when the month goes backwards.

The first book (2026-12-02) is *Litany of the Long Sun*: Nightside + Lake, 26
chapters, 8 deadlines from Dec 11 to Jan 29. It came from
`at://did:plc:7zre4plmd5jllccww575j6sb/app.bsky.feed.post/3n3knwfpjec27`, and
that exact text is the selftest's fixture.

**The page is organised by milestone** (2026-12-02 redesign, the operator's call: "discussion should be by milestone, that's the organizing principle"):
- **The road.** The schedule is a bar with:
  - the deadlines as stations, labelled "Dec 11 / N3" and alternating between two rows so close deadlines never collide;
  - the part names over their stretch;
  - a *today* marker where `expectedChapter()` says the club should be (linear between deadlines, from 0 on the day the book was set);
  - every member's avatar at their chapter, side by side when they share one.

  Tapping the bar or ◀ ▶ sets where you are.
- **Where you are** is one `progress` record per member per book (rkey = the book's rkey). Every change overwrites it, 0.7 s after the last tap, so a run of taps is one write. Nothing locks: the latest value wins, and the PDS keeps only the current one (each change does go out on the firehose).
- **Discussion by milestone.** `milestones()` cuts the book into the stretches between deadlines; chapters past the last deadline form an undated final stretch. `discussion()` files each note into the stretch containing its chapter. A stretch **opens once you've read through its last chapter**, so nothing in it can spoil what you haven't read. Locked stretches show only a count, your own notes always show, and General is for notes with no chapter. Posting into a stretch writes `chapter = the stretch's last chapter`.
- **Header.** A small title, and the avatar top-right when signed in (a tap opens sign-out). Signed out, it shows a handle box with typeahead: `typeahead.js`, a synced copy of `packages/oauth-client/typeahead.js`, pointed at `public.api.bsky.app`.

## Pictures and voice notes (2026-12-02)

Attachments are **blobs on the poster's own PDS**, referenced from the note
record the way a Bluesky post references its images. The page fetches them
straight from that PDS with `com.atproto.sync.getBlob`. Bluesky's PDSes send
`access-control-allow-origin: *` on it, checked. `/api/club` carries each
member's `pds` for exactly this.

- **Pictures** (`media.js` `shrinkImage`) are shrunk in the browser to a
  2000 px edge and a JPEG under 950 KB before upload: a 4.1 MB 3000×2000 PNG
  became 947 KB. Up to 4 per note. Alt text is asked for, and posting without
  it needs a confirm.
- **Voice notes** (`recorder`) use MediaRecorder at 32 kbps Opus: about 240 KB
  a minute, capped at 3 minutes. Chrome and Firefox record `audio/webm`,
  Safari `audio/mp4`. A reference PDS (`@atproto/dev-env` 0.7.29) accepted
  and served both. Chrome's webm carries no duration header, so the player
  cannot show a total; the page prints `durationMs` beside it.
- **Scopes.** Uploads need `blob:image/*` and `blob:audio/*`, which are already
  in the auth ceiling. `SCOPE` includes them for new sign-ins. A session from
  before media existed has only the `repo:` scopes. Text still posts on it, but
  tapping 📷 or 🎙 explains and re-consents **before** a file is picked, so
  nothing attached is lost to the redirect.
- **Drafts** (text, pictures, voice) are kept per section across the redraws
  that moving your chapter causes. Text also survives a sign-in round trip
  (sessionStorage).

Verified in Chromium with a fake microphone (`--use-fake-device-for-media-stream`),
a fake auth worker and a fake PDS blob store:
- the picture shrank and uploaded with its alt text;
- the recording uploaded;
- the note record was right;
- the other member saw the picture and got a playable voice note;
- an old session was asked to re-consent with the full scope.

## Files

| file | what it is |
|---|---|
| `club.js` | pure: `CLUB`, `NSID`, `SCOPE`, `roster`, `assemble` (raw records → the club), the spoiler `gate`, `standings`, record checks. Shared by worker and page |
| `worker.js` | `/api/club`: the roster's profiles, the host's books, every member's progress and notes via public `listRecords`, assembled. Cached 60 s; `?fresh=1` skips the cache. Never writes |
| `app.js`, `index.html` | sign-in, the host's book form, the chapter slider (debounced `putRecord`), the composer, delete-your-own, the gated feed |
| `auth.js`, `typeahead.js` | byte-identical copies of `packages/oauth-client/{auth,typeahead}.js`. `scripts/sync-dataviz.mjs` and the selftest keep them honest. **Never edit the copies** |
| `media.js` | browser only: `shrinkImage`, `recorder` (MediaRecorder, auto-stop), `clock` |
| `club.selftest.mjs` | roster, `assemble` (wrong book, non-members, junk, clamping), the gate, records, lexicons ↔ `NSID`, the scope, and that the auth ceiling declares every club collection |

## Membership

Members are **the club's Bluesky list plus its host** (`CLUB.owner`, who is not
on the list): `at://did:plc:7zre4plmd5jllccww575j6sb/app.bsky.graph.list/3kgxgxi27mj27`,
"Bsky Book Club". The operator may swap in a better list from an older account;
change `CLUB.list`.

Anyone *can* write `com.minomobi.club.*` records to their own repo. Membership
is enforced where it matters: the worker gathers records **only from the
roster's repos**, and the page hides the composer from non-members. A stranger's
notes never appear.

## Sign-in

`SCOPE` = `atproto` plus `repo:` on the three collections. The consent screen
lists exactly those. The three collections are in the auth worker's
`WRITE_COLLECTIONS` (`workers/auth/src/oauth/scope.ts`), and `club.mino.mobi`
is in its `ALLOWED_ORIGINS`.

Asking for a scope the live ceiling does not declare fails the whole sign-in
at PAR. **Run `node scripts/check-auth-scope.mjs` before any auth change.** On
2026-12-02 it read 90/90 before the club's three were added.

**Syntax check app code as `.mjs`.** On 2026-12-02 a missing `}` passed `node --check app.js`, because this repo has no `"type": "module"` and node did not parse it as a module, but it broke the page in the browser. Copy to `.mjs` and check that.

**How it was verified.** In Chromium, against a fake auth worker and a fake
repo, with `/api/club` rebuilt from the captured writes by the real
`assemble()`:
- the host sets a book;
- notes post;
- a member's slider saves one progress record keyed by the book;
- the gate opens notes as the chapter advances;
- delete removes only your own note;
- a non-member can read but gets no composer.

Real OAuth against Bluesky can only be exercised by a person signing in.

## Spaces, later

This began as a Spaces app. The decision record:
- Spaces need each member's `#atproto_kem` key. On 2026-12-02 Bluesky was
  publishing those at ~5,500 accounts a day per server (about 4%), so
  roughly three months.
- A member space suits the club; an atmosphere group needs a group host and
  roles the club doesn't need.

If privacy is ever wanted, the records already have the right shapes:
1. Add a `"type": "space"` lexicon listing these three collections.
2. Create a memberspace with the host as authority.
3. Copy each member's records into their space repo.

`@atproto/dev-env` (≥0.7.28) runs a local PDS with Spaces in under a second,
and its accounts get their key immediately. That is the way to test it before
real accounts are ready.
