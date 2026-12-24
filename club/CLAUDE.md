# club — club.mino.mobi

A **private** book club on Bluesky, in an atproto **Space**: chapter notes that
stay hidden until you have read that far. Members sign in with the shared
mino.mobi sign-in and post into **their own repos, inside the club's space**.
Only members can read; the site stores nothing. A "laser-focused wave": records
in members' repos gathered by an app, narrowed to one club and one book at a
time.

History: built 2026-12-01 as a Spaces preview; moved to public records on
2026-12-02, when Spaces looked months away; then into a **member space** on
2026-12-02, once it was clear Spaces had launched (public beta, 2026-12-01).

## Facts

| | |
|---|---|
| Surface | `club` |
| Dir | `club/` |
| Endpoint | `club.mino.mobi` (plain route, no custom-domain slot) |
| Type | fullstack (assets + a worker that reads the space with the Spaces SDK) |
| Owning branch | `claude/focused-knuth-f0oawl` |
| Deploy | `.github/workflows/deploy-club.yml`: selftest → `npm ci` (the worker bundles `@atproto/lex-space`) → `route-dns.mjs --apply` → `wrangler deploy` → fails unless the page and `/api/club` answer |

## The space

`SPACE` = `at:space/did:plc:7zre4plmd5jllccww575j6sb/com.minomobi.club.space/bskybc`:
a **member space** whose authority is the host (`CLUB.owner`). The space host is
the host's PDS. Each member's records live in **their own repo in the space**,
on their own PDS.

- **Reading.** Reading other members' records takes a space credential, so
  reading runs through the worker:
  1. A signed-in member's page asks **their own PDS**, through auth.mino.mobi
     (`/pds/space/getDelegationToken`), for a **delegation token**.
  2. The page POSTs it to `/api/club`.
  3. The worker (`space.js`, the official `@atproto/lex-space` `SpaceReader`)
     redeems it at the space host for a credential. That redemption **is** the
     membership check: a stranger's token is refused ("Space not found").
  4. The worker reads every writer's repo who is also on the roster, and
     `assemble()` builds the club.

  Delegation tokens are **single-use** (a second redemption is refused), so
  every request brings a fresh one, and the worker holds no session and
  caches nothing private.
- **Media.** Pictures and voice notes are not on the public blob endpoint (it
  answers 400 for a space-referenced blob). Each one comes through
  `POST /api/blob` with its own token, once per visit.
- **Writing.** Writes go through the proxy as `com.atproto.space.{createRecord,
  putRecord, deleteRecord}` to the member's own PDS. Blobs still upload with
  `com.atproto.repo.uploadBlob` and are referenced from the space record.
- **Membership.** It is the memberspace member list, managed by the host.
  "open the club" puts everyone on the Bluesky list, and "update members from
  the list" re-puts them. Anyone can write into a space repo of their own,
  but only the roster's writers are read.
- **Opening the club** (host, once), in `openClubSpace()`:
  1. `createSpace` (memberspace);
  2. `putMembers`;
  3. copy the host's public `com.minomobi.club.*` records into the space
     (book first; notes and progress re-pointed at the space book);
  4. delete the public originals.

  Every step is safe to re-run.

### Scopes

`SCOPE` = `atproto` + `SPACE_SCOPE` + `blob:image/* blob:audio/*`:

```
space:com.minomobi.club.space?authority=*&collection=com.minomobi.club.book&collection=com.minomobi.club.note&collection=com.minomobi.club.progress
```

- **Collections are named.** A bare `space:<type>` takes its collections from
  the type's *published* lexicon, and ours is not published, so it would grant
  no write targets.
- **The host additionally needs `MANAGE_SCOPE`**: the same grant plus
  `&manage=create&manage=update`. It repeats the collections on purpose: for
  a `space:` grant naming none, bsky.social's consent page must fetch the
  type's published lexicon, and with ours unpublished it failed with "Unable
  to retrieve space declarations" (2026-12-03). PAR accepted the bare grant;
  only the consent page caught it. The host also needs
  `PUBLIC_SCOPE` (`repo:` on the three collections, to move the old public
  records in), asked for at "open the club".
- **Strings must match exactly.** Both space strings are declared in the auth
  ceiling (`workers/auth/src/oauth/scope.ts` `SPACE_SCOPES`). They are in the
  canonical form `@atproto/oauth-scopes` prints, because the authorization
  server compares them exactly; the selftest checks they match verbatim.
- **Verified against Bluesky** on 2026-12-02, with real PARs (uncompleted, so
  they grant nothing):
  - bsky.social accepted the club's scope, the host's manage scope, and a plain
    `repo:` scope from another site;
  - adding `space:` to the ceiling broke nobody.

### workerd needed a shim

The SDK's DID resolver builds `new Request(url, { redirect: 'error' })`.
workerd throws on **constructing** that, so no fetch wrapper can reach it. Node
accepts it, which is why node tests passed.

`space.js` replaces `Request` with a subclass that maps `'error'` to
`'manual'`, only where the runtime refuses. A 3xx then fails the libraries' own
response-must-be-OK checks.

It was found by running `space.js` in local workerd (`wrangler dev`) against a
local Spaces network. **Re-run that probe after upgrading
`@atproto/lex-space`:** it read the book and notes and fetched a voice note
through the space, reporting `runtime: Cloudflare-Workers`.

## The records (in each member's own repo, in the space)

| collection | who writes it | key | holds |
|---|---|---|---|
| `com.minomobi.club.book` | the host only (others' are ignored) | tid | title, author, chapter count; optional `chapterLabels` ("Nightside 1" … "Lake 13", for a book in parts numbered across the whole) and `schedule` (`[{chapter, by: YYYY-MM-DD}]`) |
| `com.minomobi.club.progress` | each member | **the book's rkey** (one per member per book; moving the slider replaces it) | book URI (an `at:space/…` URI), chapter, updatedAt |
| `com.minomobi.club.note` | each member | tid | book URI, chapter (omitted = general talk), text; optional `images` (≤ 4 blobs with alt text and aspect ratio), `audio` (a voice note blob + `durationMs`), `reply` (`{root, parent}` each `{uri}`, as on `app.bsky.feed.post`) and `quote` (`{uri}` of another note). A note needs text, an attachment or a quote |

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

## Replies and quotes (2026-12-03)

Notes thread the way Bluesky posts do, because it should feel familiar: each
note has 💬 reply and ❝ quote. Replies show indented under the thread's
first note, with "replying to X" when they answer a reply. A quote embeds the
quoted note as a card; tapping it scrolls to the original.

**Never a spoiler, and that took two rules:**
- **Filing.** A reply or quote is filed at the latest chapter of where it is
  posted, its thread, and what it quotes (`chapterFor`). Quoting a
  chapter-20 note from the chapter-3 stretch files the new note at 20.
- **Gating each part.** A reply files under its root's stretch, so each one is
  gated on its own (`canSee`). One from a later chapter shows as "🔒 1 more
  reply, open at chapter 26", and an embedded quote the reader can't see yet
  says which chapter it is on, never what it says. A reply whose root was
  deleted stands alone, marked "replying to a deleted note".

Pure in `club.js` (`discussion` threads, `canSee`, `chapterFor`,
`sectionEnd`), gated by the selftest. Checked in Chromium against the fake space:
- a reply, a quote, and a quote of a chapter-20 note were written with the
  right fields;
- a member at chapter 3 saw the thread and the quote, and the planted
  chapter-20 reply's text appeared nowhere on their page.

## A link to one note (2026-12-03)

The use case: someone starts a discussion in a locked stretch and links to it
on the public timeline. Each note has **🔗 link**, which copies
`club.mino.mobi/n/<did>/<rkey>?c=<chapter>` (`noteLink`).

- **The card spoils nothing.** The worker serves `/n/*` (`run_worker_first`)
  as the app with a rewritten head: "Spoilers through chapter 7 · Long Sun
  Crew" and a line saying members who have read that far can open it. `?c=`
  is the stretch's last chapter, which the sharer chose to publish; the
  note's words never leave the space. It also adds `<base href="/">` so the
  page's relative assets resolve from `/n/…`.
- **The page shows the note alone** (`focus()` in `club.js`, pure and
  selftested), with the road above it, so the slider comes along:
  - a member who has read far enough sees the whole thread from its root,
    with the linked note highlighted, and later replies still gated;
  - one who hasn't sees a lock card naming the chapter, and "I've read
    through chapter 7", which saves their progress and opens it. Moving the
    road does the same;
  - signed out, or not a member, the gate names only the chapter;
  - "← all discussion" goes back to `/`, and back/forward work.
- A link to your own reply under someone else's locked note stays locked:
  opening it would show their note.

Checked against the real worker in workerd (`npx wrangler@4 dev`; wrangler 3
cannot read the array form of `run_worker_first`), in Chromium:
- the card's tags were right;
- a member at chapter 3 had none of three planted texts anywhere in the DOM,
  pressed "I've read through", and progress was written at 7;
- the thread opened with the target highlighted and the chapter-20 reply
  still held back;
- signed out saw only the chapter;
- the copied link was right.


**Your own note never locks for you**, since `canSee` exempts your own notes, so
the author could never see the lock card. On your own note, when a reader at
your current place would be locked out (`focus(..., me = null)`), the focus view
offers **👁 see it as a reader through ch. N does**: the same lock card, dashed and
labelled a preview, its unlock button disabled. Move your place on the road and
the preview follows. Purely a view; it writes nothing.

## The link card (2026-12-04)

A link to `club.mino.mobi` unfurls as a picture of the schedule: the book, the
road with every deadline, *today*, and "Next: Nightside 1–3, by Fri, Dec 11".
A note link (`/n/…?c=7`) gets the same road with the stretch its spoilers
reach hatched, and "🔒 A note with spoilers through Nightside 7".

**The schedule is in the private space, so the card can only draw it if the
host publishes it.** The host's **show the book and schedule on the club's link
card** button (next to "update members from the list") writes a public
`com.minomobi.club.listing` record, rkey `self`, in the host's own repo: a
copy of the book's title, author, chapters, part names and deadlines, and
nothing else. It asks for `repo:com.minomobi.club.listing` (`LISTING_SCOPE`)
on first use and confirms before publishing. Once on, it follows the book:
`keepListing()` re-publishes on the host's next visit after the book or
schedule changes (`listingCurrent`). The same button takes it off. Without a
listing the card shows only the club's name and head count.

- `card.js` (pure) turns the public facts into an SVG; `cardModel` decides
  every word, `cardSvg` draws. The selftest pins the deadlines, the "next"
  line, a note's stretch, title fitting and escaping.
- The worker renders it with `@resvg/resvg-wasm` 2.6.2 and the fonts in
  `fonts/` (Crimson Text, OFL; JetBrains Mono), imported as Data by the
  `rules` in `wrangler.jsonc`. About 30 ms a card; cached at the edge.
- `GET /` and `/index.html` now run the worker first: it rewrites the head
  with the book's title, the next deadline and `og:image =
  /card.png?v=<hash>`. The hash changes with the listing, the day and the
  head count, so a re-shared link gets a fresh picture. Bluesky copies the
  picture when a post is written, so an old post keeps its old card.
- `readListing()` reads the record from the host's PDS (via plc.directory)
  inside `buildRoster`, so `GET /api/club` carries `listing` (public anyway),
  which is how the page knows whether the button is on.

Checked: rendered in node and in workerd (`wrangler@4 dev`): the card, `/`'s
tags, `/n/`'s `og:image`. In Chromium against the fake PDS: the button asked
for the listing scope, then confirmed and wrote a valid listing; a schedule
change re-published on the next visit; a member never sees the button; off
deletes it. Not yet seen: a real listing on the live card, until the host
turns it on.

## Pictures and voice notes (2026-12-02)

Attachments are **blobs on the poster's own PDS**, referenced from the note
record the way a Bluesky post references its images. Since the club moved into
the space they are **not public**: the page loads each through the worker
(`POST /api/blob` with a fresh delegation token). That is `hydrateMedia()`,
three at a time, kept as object URLs for the visit.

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
| `club.js` | pure: `CLUB`, `NSID`, `SPACE`, the scopes, `roster`, `assemble` (raw records → the club), the spoiler `gate`, `standings`, record checks, `blobCid` (JSON `$link` or the SDK's CID objects). Shared by worker and page |
| `space.js` | worker side: `openReader(token)` (a `SpaceReader`), `readClub`, `readBlob`, the workerd `Request` shim. Needs `node_modules` (`npm ci`); the selftest does not import it |
| `package.json`, `package-lock.json` | the worker's dependencies, pinned: `@atproto/lex` 0.8.0, `@atproto/lex-space` 0.1.0 |
| `worker.js` | `GET /n/<did>/<rkey>` the app with a spoiler-free link card; `GET /api/club` the public part (name, roster), cached 60 s; `POST /api/club {token}` the whole club; `POST /api/blob {token, repo, cid, mime}` one picture or voice note. Tokens in bodies, never URLs. Never writes |
| `app.js`, `index.html` | sign-in, the gate (public / consent / nospace / open / error), opening the club, the host's book form, the road, the composer, delete-your-own, the milestone discussion, media hydration |
| `auth.js`, `typeahead.js` | byte-identical copies of `packages/oauth-client/{auth,typeahead}.js`. `scripts/sync-dataviz.mjs` and the selftest keep them honest. **Never edit the copies** |
| `card.js` | pure: the link card as SVG (`cardModel`, `cardSvg`). `fonts/` holds its fonts (with `OFL.txt`) |
| `media.js` | browser only: `shrinkImage`, `recorder` (MediaRecorder, auto-stop), `clock` |
| `club.selftest.mjs` | roster, `assemble` (wrong book, non-members, junk, clamping), the gate, records, lexicons ↔ `NSID`, the scope, and that the auth ceiling declares every club collection |

## Membership

Members are **the club's Bluesky list plus its host** (`CLUB.owner`):
`at://did:plc:ccds3muuxcfbvgwzbd24e5n6/app.bsky.graph.list/3n3s2o3lj5h26`,
"Long Sun Crew" (since 2026-12-03; it replaced the old "Bsky Book Club" list). The
list belongs to **bskybookclub.bsky.social**, which the host and huwupy
co-moderate, so either of them can change who is in.

**The list is the source; the space follows it.** A memberspace member has only
`read` and `write`, with no right to manage, so only the space's authority (the
host) can change its members. `syncMembers()` reads the space's members
(`memberspace.listMembers`), diffs them against the list (`memberDiff`, pure and
selftested), and puts the new and removes the departed. It runs:
- **automatically, on the host's own visit**, once per page load, when the club
  is open and the session has `MANAGE_SCOPE`;
- from the host's "update members from the list" button.

So an edit hoopy makes to the list takes effect the next time the host opens
the club. Two guards: the host is never put or removed, and **a list that comes
back empty removes nobody**, since an accident or a failed read must not lock
the club out.

Reading is enforced by the space: only members' tokens are honoured. Writing
into a space repo of one's own is open to anyone. The worker reads **only
writers on the roster**, and the page shows a non-member only the gate.

## Checks

**Syntax check app code as `.mjs`.** On 2026-12-02 a missing `}` passed `node --check app.js`, because this repo has no `"type": "module"` and node did not parse it as a module, but it broke the page in the browser. Copy to `.mjs` and check that.

**How it was verified** (2026-12-02):
- **The read path** (`space.js`) against a **real local Spaces network**
  (`@atproto/dev-env` 0.7.29), in node and in workerd:
  - create the memberspace and put a member;
  - each writes into their own space repo;
  - read everything with a member's delegation token;
  - fetch a voice note through the space;
  - a stranger's token is refused;
  - a stranger's own space-repo writes are ignored.
- **The page**, in Chromium, against a fake auth worker, PDS and club
  worker, through every gate state:
  - signed out;
  - an old session needing consent;
  - the host opening the club, with 3 public records moved in and the
    originals deleted;
  - a member reading, saving progress and posting a picture;
  - the host loading that picture through `/api/blob`;
  - a stranger.

Real OAuth against Bluesky can only be exercised by a person signing in; the
PAR checks above show bsky.social accepts the scopes.

## Keep in mind

- **A Space is access control, not encryption.** Members' PDSes, the space
  host and this worker can read what is posted. The footer says so; keep
  saying it.
- **Accounts need `#atproto_kem` in their DID doc to sync space data.**
  Bluesky published keys in batches, ~5% of accounts by 2026-12-02, but the
  operator's key appeared once they had used a Spaces app. So keys seem to
  be published on first use (inferred from the numbers, not documented). A
  member whose key is missing may hit errors on first use; retry later.
- **A local Spaces network** for testing: `@atproto/dev-env` ≥ 0.7.28 runs one
  in under a second, and its accounts get keys immediately.
