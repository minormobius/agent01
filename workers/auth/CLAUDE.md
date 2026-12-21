# auth — auth.mino.mobi

<!-- SEEDED by scripts/gen-surface-docs.mjs from deploy-registry.json.
     This file is now HAND-OWNED — edit it directly; the script will not
     overwrite it. It is the instruction set for THIS surface. Repo-wide rules
     live in ../../CLAUDE.md; the index of all surfaces is ../../docs/SURFACES.md. -->

The shared ATProto OAuth worker (BFF confidential client: PKCE + DPoP + PAR + private_key_jwt). One login = SSO across every *.mino.mobi site via a domain cookie; narrow per-site scopes with just-in-time escalation; browsers never hold PDS tokens — writes go through the DPoP-bound /pds/* proxy. Sessions in D1 mino-auth-db.

## Facts

| | |
|---|---|
| Surface | `auth` |
| Dir | `workers/auth/` |
| Endpoint | `auth.mino.mobi` |
| Type | backend |
| Owning branch | `claude/browser-cad-ideation-ollmd3` (handed over 2026-09-11 — see below) |
| Deploy | `.github/workflows/deploy-auth.yml` |
| Uses | `mino-auth-db` |
| Provides | `auth.mino.mobi` |

Machine-readable entry: [`deploy-registry.json`](../../deploy-registry.json) → `surfaces[]` where `surface == "auth"`.

## Who owns this, and why it is contested

Three branches have claimed `auth` at once. Before you deploy it, know which
tree you are deploying, because this worker is the highest blast radius in the
repo — a bad push signs everyone out of every site.

| Branch | State of its `workers/auth` |
|---|---|
| `claude/feature-merge-candidate-l4dkwq` | what `main`'s registry still names, and **stale**: 2509 commits ahead / 216 behind, and its `workers/auth` diff against `main` is a net *deletion* of 65 lines. Deploying auth from it would strip collections other live sites depend on. Do not. |
| `claude/standard-site-blog-page-319rod` | claims `auth` on its own branch; carries the `rant.mino.mobi` origin plus the four `site.standard.*` collections, not yet on `main`. |
| `claude/atproto-infinite-whiteboard-usdpzx` | claimed `auth` back on its own branch and carries the `loop.mino.mobi` origin plus `com.minomobi.loop.answer`. Its collection list is **70 of the 75** below: it does not have the five `com.minomobi.farm.*` entries, so deploying auth from it would strip farm's writes. |
| `claude/farmville-atproto-game-745mcr` | **previous claimant**, handed over 2026-09-06. Its tree carried all 75 collections plus the `farm.mino.mobi` and `farm-next.mino.mobi` origins and the `lab.doc`/`lab.score` dedupe — but it was still missing `loop.mino.mobi`, exactly as the 2026-08-15 note warned, so deploying it as-is would have signed loop out. |
| `claude/bsky-app-view-feasibility-8sdflz` | **previous owner**, handed over 2026-09-11. Took the surface at the principal's instruction to ship `app.bsky.feed.like` and `app.bsky.feed.repost` for bsky.mino.mobi, and now carries `com.minomobi.clef.piece` for clef.mino.mobi on request from `claude/sheet-music-viewer-composer-qb4ljl`. It satisfies the union rule the handover requires: **78 collections, adding only those three and dropping none**, and it carries all four of the `farm`, `farm-next`, `loop` and `rant` origins. `node scripts/check-auth-scope.mjs` green before every deploy. At handover it was **two collections behind `main`** (`com.minomobi.hopper.run` and `app.bsky.graph.follow` had landed on `main` and never deployed). |
| `claude/browser-cad-ideation-ollmd3` | **previous owner** (handed over 2026-11-13). Took the surface at the principal's instruction to ship `com.minomobi.cad.part` and `com.minomobi.cad.revision` for cad.mino.mobi. Its `workers/auth` was byte-identical to `main`'s before the change, so the deploy is the union: **82 collections** — main's 80 (which finally ships hopper's run and groom's follow token) plus the two cad ones — dropping none, every origin kept. `git diff origin/main -- workers/auth` is additive; `check-auth-scope` green. Since then it has carried four more `com.minomobi.cad.*` collections for the parts social layer, and on 2026-09-22 added **`com.minomobi.dweet.dweet`** for `bsky.mino.mobi/dweet/` at the request of `claude/dwitter-animation-feed-rufn9o` (d58dcc8a) — live ceiling 86 → 87, one file, +6/−0, no origin needed (the `*.mino.mobi` wildcard covers bsky). On 2026-09-22 it also added **`com.minomobi.sharp.word`** for `rite.mino.mobi/sharp` at the request of `claude/syllable-word-generator-yhw8wj` — 87 → 88, again wildcard-covered. That request was addressed to `bsky-app-view-feasibility`, which has not owned this surface since the 2026-09-11 handover: **a requester's idea of who owns auth goes stale, so check the registry rather than the letterhead.** It also offered its whole `scope.ts` as a one-command shortcut. That one was safe (a true +7/−0 superset), but the same command one path shorter — `git checkout <them> -- workers/auth/` — would have reverted the token-caching fix and dropped the `cad.mino.mobi` and `parts.mino.mobi` origins, because their tree is behind this one everywhere except that file. Take the hunk. |
| `claude/focused-knuth-f0oawl` | **current owner**, 2026-11-13, at the principal's instruction, via `take-ownership.mjs` (every file the cad branch touched had already landed; `workers/auth` byte-identical before the change). Added **`app.bsky.graph.list` + `app.bsky.graph.listitem`** for `mino.mobi/cluster` — live ceiling 88 → 90, nothing dropped. Cluster had been publishing lists with no scope since 2026-05-31, so it got `UNIFIED_SCOPE`, which never listed either collection: every publish 403'd at the PDS and nobody noticed for five months. **The 2026-05-31 audit missed a write site; when a site 403s on a write, check it is in `WRITE_COLLECTIONS` before suspecting the PDS.** Also proxies **`/pds/repo/applyWrites`** (repo-scoped; the PDS checks each write's collection against the session scope, so it widens nothing). On 2026-12-02, the first `space:` permissions — see below. |

### Space permissions (2026-12-02)

On 2026-12-02 this branch added the first **`space:` permissions** (atproto Spaces, public beta 2026-12-01) for club.mino.mobi's member space (`SPACE_SCOPES` in `scope.ts`, ceiling only, never in `UNIFIED_SCOPE`), and proxies the Spaces methods: `space.{createRecord, putRecord, deleteRecord, getDelegationToken, listSpaces, getSpace, createSpace}` and `memberspace.{putMembers, removeMembers, listMembers}`, all to the session's own PDS.
- **Space strings are compared exactly by the authorization server**, so they are written in `@atproto/oauth-scopes`' canonical form, with collections sorted.
- **Collections are named**, because the type's lexicon is unpublished.
- **A space grant must name its collections, or consent fails.** bsky.social's consent page (`@atproto/oauth-provider` ≥ 0.28) must fetch the space type's declaration (its published lexicon) for any `space:` grant naming no collections. Ours is unpublished, so the host's bare `?manage=create&manage=update` passed PAR and then failed at the consent page with **"Unable to retrieve space declarations"** (2026-12-03). A PAR does not exercise this; only the consent page does. The host now asks for one grant carrying both the collections and `manage`; the bare one stays in the ceiling (it only grows).
- **Verified with uncompleted PARs** against bsky.social: the club's scope, the host's `manage` scope and a plain `repo:` scope from another site were all accepted. Adding `space:` tokens to the ceiling broke no other site.

### What the 2026-08-15 merge candidate reconciled

`farmville`'s note asked the next merge candidate to hand the surface back to
`atproto-infinite-whiteboard`. It did not, and the reason is mechanical rather
than political: **the owning branch is the branch that deploys, so the owner has
to be the tree that holds the union.** At the time of the merge:

| | collections | `farm.mino.mobi` | `loop.mino.mobi` |
|---|---|---|---|
| `claude/farmville-atproto-game-745mcr` | 75 / 75 | ✅ | ❌ |
| `claude/atproto-infinite-whiteboard-usdpzx` | 70 / 75 | ❌ | ✅ |
| this candidate (now `main`) | **75 / 75** | ✅ | ✅ |

Handing ownership to the 70-collection tree would have made the next auth deploy
a silent narrowing of the ceiling. Ownership therefore stays with `farmville`,
which is five collections better off and one origin short.

**Before the next auth deploy, the owning branch must pull `main`.** Only `main`
now carries both the full 75 and all three of the `farm`, `farm-next` and `loop`
origins; `farmville`'s tree is still missing `loop.mino.mobi`, so deploying it
as-is would sign loop.mino.mobi out.

**The claim is a convention, not a lock.** A workflow's trigger list lives in the
workflow file *on the branch being pushed* — so 319rod pushing a change under
`workers/auth/**` still deploys auth from its own tree, which does not have
`com.minomobi.board.canvas`. If that happens, board's writes break again until
the merge candidate reconciles the two. The durable fix is the merge, not the
registry field.

Because of that, the rule for this surface is: **only ever add to
`WRITE_COLLECTIONS` and `ALLOWED_ORIGINS`, never remove**, and before deploying
check `git diff origin/main -- workers/auth` is additive. A superset can lose a
race harmlessly; a subset takes other people's sites down with it.

### The 2026-07-29 narrowing (what the rule is for)

Auth run #38 deployed from `claude/feature-merge-candidate-l4dkwq`, whose
`workers/auth` predates most of the current one. The ceiling went **66 → 61**
collections in one green build, taking out:

`com.minomobi.board.canvas` · `com.minomobi.ecdysium.save` ·
`com.minomobi.hoop.story.content` · `com.minomobi.hoop.story.rumor` ·
the four `site.standard.*`

so board, aub, hoop and rant all started failing login with
`PAR request failed (400): invalid_scope`. Nothing alerted; the symptom surfaced
as one user unable to sign in. (It also dropped four `ALLOWED_ORIGINS` entries,
which did no harm only because `isAllowedOrigin` has a `*.mino.mobi` wildcard
behind the list.)

Recovered by deploying the **union** — the 61 live collections, including that
branch's new `com.minomobi.lab.*`, plus the 8 it dropped.

`scripts/check-auth-scope.mjs` now runs in the deploy workflow and **fails the
build** if the tree would remove any collection the live ceiling has. Run it by
hand before touching this file:

```bash
node scripts/check-auth-scope.mjs        # vs production
```

It fails open if production is unreachable (a network blip should not wedge
deploys) and closed on a real narrowing. It lives in the workflow, which is
per-branch like every trigger list — so it protects this branch and `main`, and
protects everyone once the merge candidate lands.

### Requests from other branches

Other branches add a collection to `WRITE_COLLECTIONS` on their own tree and
then ask the owner to deploy, because **only the owning branch's push deploys**
and `METADATA_SCOPE` is served live from `/client-metadata.json` — there is no
static file to edit, and the authorization server grants nothing the metadata
did not declare.

Handling one (2026-09-05, `com.minomobi.clef.piece` from
`claude/sheet-music-viewer-composer-qb4ljl`):

1. **Take the hunk, not the commit.** `git show <sha> -- workers/auth/src/oauth/scope.ts
   | git apply --3way`. Cherry-picking the whole commit drags in their entire
   surface.
2. **Read the diff yourself.** Confirm it only inserts. `git show --stat <sha> --
   workers/auth` should name one file.
3. **`git diff origin/main -- workers/auth`** must be additive.
4. **`node scripts/check-auth-scope.mjs`** must be green — it compares this tree
   against the LIVE ceiling, which is the check that matters.
5. Push, then verify with a cache-busted `client-metadata.json` and a real PAR.

**A collection is not the whole story: check the ORIGIN too.** A requester
asking for a collection usually has not thought about whether their host can
even talk to this worker. `isAllowedOrigin` has a `*.mino.mobi` wildcard behind
the explicit list, so any `*.mino.mobi` subdomain is fine without an entry —
which is why clef needed nothing here. A site on some other domain would need
adding, and the collection alone would not have made its sign-in work.

### client-metadata.json is cached — deploying is not the same as propagating

The recovery above exposed a second, independent trap. `client-metadata.json`
used to be served with `Cache-Control: public, max-age=3600`, and **both**
Cloudflare's edge and the authorization server cache on it. So after a correct
deploy you could watch this happen:

```
$ curl -s https://auth.mino.mobi/client-metadata.json | …   # 61 collections (stale edge copy)
$ curl -s 'https://auth.mino.mobi/client-metadata.json?cb=1' | …   # 69 — the real one
```

and bsky.social kept rejecting PAR with `invalid_scope` for a collection the
worker was already serving. Three of the four recovered sites came back at once
because their collections were in the copy the AS happened to hold; board did
not, because it was added after that copy was taken.

Now `max-age=60`. **You still cannot purge a third party's cache** — after a
scope change, allow a minute (and up to the AS's own policy) before concluding
a deploy failed. Verify with a cache-busting query first:

```bash
curl -s "https://auth.mino.mobi/client-metadata.json?cb=$RANDOM" | jq -r '.scope' | tr ' ' '\n' | grep repo: | wc -l
```

and confirm end-to-end with a real PAR, which is the only check that proves the
AS agrees:

```bash
curl -s -X POST https://auth.mino.mobi/oauth/start \
  -H 'Content-Type: application/json' -H 'Origin: https://<site>.mino.mobi' \
  -d '{"handle":"<any.handle>","origin":"https://<site>.mino.mobi","scope":"atproto repo:<your.collection>"}'
```

An `authUrl` in the response means the ceiling is live and agreed. A PAR that is
never completed grants nothing, so this is safe to run against production.

### The PDS access token is cached — refreshing per request killed sessions

Until 2026-09-12 every `/pds/*` call ran a `refresh_token` grant to get an
access token. ATProto refresh tokens are **single-use and rotate on every
grant**, so two proxied calls in flight at once (a page listing a repo while
another tab saves; a file tree fetching in parallel; the cad viewer and the
parts page open together) presented the same refresh token twice. The auth
server treats the second as a reuse and revokes the token family, and every
call after that is a 401 — which the client reports as "session expired",
minutes after a successful sign-in. That was the "login doesn't work" report.

Now `refreshOAuthToken` (`src/oauth/flow.ts`) keeps the access token and its
expiry in the session's `dpop_key_jwk` JSON blob next to the DPoP key and
nonce (no migration), runs a grant only within a minute of expiry or when
told to (`force`), and shares one in-flight grant between concurrent callers
in an isolate. The proxy forces one grant and retries a GET once when a PDS
answers 401 without a nonce challenge, so a token revoked early never
surfaces as an expired session. Two isolates can still refresh at the same
instant at the moment of expiry; that window is seconds a day, not every
request. If sessions ever die again, look at the token endpoint's answer to
the refresh in the worker logs before anything else.

## Deploying

Pushes to the owning branch above, or `main`, that touch this surface's paths trigger [`.github/workflows/deploy-auth.yml`](../../.github/workflows/deploy-auth.yml).
That workflow type-checks, ensures the D1 database, runs **every** migration in
`migrations/` against remote D1, then deploys. Verify afterwards by fetching
`https://auth.mino.mobi/client-metadata.json` and confirming the `scope` string
still contains every collection it did before, plus yours.
The sandbox cannot reach Cloudflare — **push to a trigger branch, don't `wrangler deploy` locally**.
Read [`docs/DEPLOYS.md`](../../docs/DEPLOYS.md) first, especially the golden rule:
the `wrangler.jsonc` `name` must be the worker that owns the live custom domain,
or the deploy goes green while the site never changes.
