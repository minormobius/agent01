# club — club.mino.mobi

A private book club on atproto **Spaces**: chapter notes that stay hidden until
you have read that far. Started 2026-12-01, the day the Spaces developer beta
was due. Until members' accounts are ready, it is a **preview**: a live roster
plus a reading view on a sample book.

## Facts

| | |
|---|---|
| Surface | `club` |
| Dir | `club/` |
| Endpoint | `club.mino.mobi` (plain route, no custom-domain slot) |
| Type | fullstack (assets + a small worker) |
| Owning branch | `claude/focused-knuth-f0oawl` |
| Deploy | `.github/workflows/deploy-club.yml`: selftest → `route-dns.mjs --apply` → `wrangler deploy` → fails unless the page and `/api/roster` answer |

## Files

| file | what it is |
|---|---|
| `club.js` | pure: `CLUB` (the list + the host), `roster`, `readiness`, the spoiler `gate`, `standings`, record checks. Imported by both the worker and the page |
| `worker.js` | `/api/roster`: list members + host, profiles, DID docs, each PDS's `/xrpc/_health`, as one cached (10 min) answer. A PDS's health endpoint sends no CORS header, so this cannot be done from the browser |
| `app.js`, `index.html` | roster + reading view. The chapter is remembered in localStorage only |
| `sample.js` | the preview: *Frankenstein* (public domain) and **invented** readers. Never put a real member's name on a sample note |
| `lexicons/` | **draft** `com.minomobi.club.{space,book,progress,note}` |
| `club.selftest.mjs` | roster, readiness, the gate, standings, record shapes, lexicons |

## Membership

Members are **the club's Bluesky list plus its host** (`CLUB.owner`, who is not
on the list). The list is `at://did:plc:7zre4plmd5jllccww575j6sb/app.bsky.graph.list/3kgxgxi27mj27`
("Bsky Book Club"; one member when this was built). The operator expects to
swap in a better list from an older account later: change `CLUB.list`.

The decision of record (2026-12-01): **a member space, not an atmosphere
group.**
- A *space* (protocol; atproto.com/guides/spaces) is a container with one
  authority DID and binary membership. `memberspace` = the authority plus the
  people it invites, and any ordinary account can create one.
- An *atmosphere group* (community spec, atmospheregroups.org,
  `org.atgrp.*`) is a DID owning several spaces plus roles, join policies and
  moderation. It needs a **group host** (reference: `bluesky-social/group-host`,
  Rust + SQLite), which ordinary PDSes do not run and Workers cannot host.

A book club does not need roles, and groups are built out of spaces, so
upgrading later stays open. The Bluesky list becomes the source of **invites**:
membership is whatever the space authority grants, not a live list check.

## Readiness (what `/api/roster` reports)

A member can use Spaces only when both:
1. their PDS runs a Spaces build: its `/xrpc/_health` carries
   `spacesMigration`;
2. their DID document publishes `#atproto_kem`.

On 2026-11-30, every Bluesky host checked (inkcap, shiitake, amanita,
puffball, morel) was on the Spaces build. bsky.social ("entryway") was
publishing keys in batches, at 2–13% per host. Neither member had a key yet.

An unreachable host is **not** reported as an old server.

## Not built yet (waits on the Spaces beta docs/SDK)

- **Sign-in with `space:` scopes.** The auth worker (`workers/auth`, also
  owned here) does not parse or declare `space:` scopes. It needs to:
  - add the club's space type to the metadata ceiling;
  - run the delegation-token → space-credential step;
  - hold the app's P-256 key that credentials bind to.

  Space records are not `repo:` collections, so `WRITE_COLLECTIONS` is not
  where they go.
- **The club's space itself.** Its authority will be the host's account. It
  is created with `createSpace` (memberspace), and list members are invited.
- **Sync.** There is no firehose for spaces. The worker will:
  - hold a space credential;
  - pull each member's space repo on change notifications;
  - serve the assembled club (D1).

  This means our server can read the club's notes. The footer says Spaces
  are access control, not encryption; keep saying it.

Endpoint names in proposal 0016 had already changed by the October alpha
(`authorizeSpaceSync` → key material in `getSpaceCredential`). Check the
live docs before writing any call.
