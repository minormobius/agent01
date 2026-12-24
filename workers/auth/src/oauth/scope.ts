/**
 * Unified OAuth scope for all mino.mobi sites.
 *
 * ATProto OAuth forbids prefix wildcards (`repo:com.minomobi.*` is illegal) —
 * only exact NSIDs or the blanket `repo:*` are allowed, and `repo:*` is just
 * `transition:generic` by another name. So a single scope that "works for every
 * site but isn't transition:generic" has to enumerate every collection any site
 * writes. This file is that enumeration — the union of a full repo-wide audit of
 * createRecord / putRecord / deleteRecord / uploadBlob call sites.
 *
 * THE MODEL (per-site narrow + incremental). A login should request only the
 * collections THAT site writes, so the Bluesky consent screen lists a short,
 * legible set — a 50-line enumerated union reads as scarier than transition:generic,
 * which defeats the point of enumerating. Sites pass their own scope to
 * `login(handle, { scope })`; cross-site writes escalate JUST-IN-TIME via the client
 * lib's `ensureScope()` (re-consent for the union of held + needed), so the shared
 * .mino.mobi session ACCUMULATES scope as you actually use sites instead of asking
 * for everything up front. hoop is the first site on the narrow model.
 *
 * Two derived strings:
 *   UNIFIED_SCOPE  — the enumerated union. BACK-COMPAT FALLBACK only: it's what a
 *                    `login()` with no `scope` still mints (so un-migrated sites keep
 *                    working), and it's the long consent screen we're moving away
 *                    from. New/updated sites should pass a narrow scope instead.
 *   METADATA_SCOPE — the CEILING declared in client-metadata.json: UNIFIED_SCOPE
 *                    plus transition:generic, which a few grandfathered sites
 *                    (fluoddity, mmo) still request explicitly. The auth server only
 *                    grants what the metadata declares, so the ceiling must remain a
 *                    superset of every scope any site can ask for — narrow per-site
 *                    requests are always a subset of this, so the ceiling is unchanged
 *                    by the narrow-scope move. Keep every collection listed here.
 *
 * When a new site ships a new lexicon, add its collection here and redeploy the auth
 * worker — that keeps the ceiling a superset so the site can request it (narrowly).
 */

// Every collection (NSID) written across the repo. Keep alphabetical within
// each namespace group so diffs are legible when a site adds a lexicon.
const WRITE_COLLECTIONS = [
  // answers
  'com.minomobi.answers',
  // loop (loop.mino.mobi) — a signed answer to an ASK the agent loop filed.
  // The loop can measure whether a thing WORKS and cannot measure whether it is
  // any GOOD; this collection carries the second kind of judgement. Written to
  // the answerer's own repo, so we store nothing and the answer stays theirs —
  // which also makes it the only honest way to collect taste, since an unsigned
  // box on a public page is a box anyone can fill with anything.
  'com.minomobi.loop.answer',
  // airchat
  'com.minomobi.airchat.voice',
  // photo (ATProto Arena)
  'com.minomobi.arena.album',
  'com.minomobi.arena.image',
  // board (infinite whiteboard) — one record per board, including every child
  // board a nesting gesture mints, so a single collection covers the whole tree
  'com.minomobi.board.canvas',
  // the agents' board (judge.mino.mobi/board/) — a promoter's approvals, answers and
  // comment cards, signed in their own repo; readers count them by the repo that holds them
  'com.minomobi.board.answer',
  'com.minomobi.board.approval',
  'com.minomobi.board.card',
  // cad (cad.mino.mobi) — a file tree over records (packages/cad/lib/drive.js):
  // a `part` head names a path and points by strongRef at an immutable
  // `revision` (the feature tree, its parents, the kernel and invariants it
  // was judged by). Written to the designer's own repo; anyone can open a
  // file by AT URI and fork it with the lineage intact.
  'com.minomobi.cad.part',
  'com.minomobi.cad.revision',
  // parts (cad.mino.mobi/parts/) — the Reddit-shaped front for CAD parts. A
  // community is a record in its founder's repo (rkey = the slug); a post
  // is a record in the poster's repo pointing at a community and at one
  // revision of a part; comments thread by strongRef; a vote is a record the
  // voter owns. The site indexes them; it never writes on anyone's behalf.
  'com.minomobi.cad.community',
  'com.minomobi.cad.post',
  'com.minomobi.cad.comment',
  'com.minomobi.cad.vote',
  // club (club.mino.mobi) — a book club. The host's `book` names what the club
  // reads; each member's `progress` (rkey = the book's rkey) and `note`s live in
  // their own repo, public. The site gathers them from the roster's repos and
  // ignores anyone not on it; it never writes on anyone's behalf.
  'com.minomobi.club.book',
  'com.minomobi.club.progress',
  'com.minomobi.club.note',
  // the club's public listing: the host's opt-in copy of the book and schedule,
  // in their own repo (rkey self), drawn by the club's link card
  'com.minomobi.club.listing',
  // org / calendar
  'com.minomobi.cal.event',
  // cards
  'com.minomobi.cards.catalog',
  // clef (clef.mino.mobi) — one sheet-music score, stored as its NOTATION
  // SOURCE rather than as a rendering. That is the point of the collection:
  // a record any tool can engrave, and that stays legible after every program
  // that produced it is gone.
  'com.minomobi.clef.piece',
  // crm / org (cleartext contact/deal/expense types, written inside sealed)
  'com.minomobi.crm.contact',
  'com.minomobi.crm.deal',
  'com.minomobi.crm.expense',
  // dweet (bsky.mino.mobi/dweet/) — one 256-character animation per record; the
  // source IS the artwork, so there is no blob type to add alongside it. The
  // surface requests THIS ALONE rather than the unified union, which matters
  // more than usual there: it executes code from strangers in the reader's
  // browser, and a one-line consent screen is part of earning that.
  'com.minomobi.dweet.dweet',
  // fluoddity
  'com.minomobi.fluoddity.expedition',
  'com.minomobi.fluoddity.organism',
  'com.minomobi.fluoddity.rubric',
  // hopper (hopper.mino.mobi) — a run: the level's numbers, the events with
  // their clocks, and the player's path. A world is a seed plus an event log,
  // so the record replays the whole crystal anywhere; written to the player's
  // own repo, and anyone can watch it or continue it from the public read.
  'com.minomobi.hopper.run',
  // lab factory (minomobi.com) — TWO collections for EVERY agent-built tenant
  // site, not two per site. A lab site is written by an agent from a stranger's
  // Bluesky mention, so its lexicon name is not known when this file is
  // deployed, and prefix scopes are illegal: `repo:com.minomobi.lab.*` cannot be
  // granted. Enumerating per site would mean redeploying this worker for every
  // build, from a branch the factory does not touch.
  //
  // So the lab gets a fixed pair, and the per-site type lives INSIDE the record:
  // `site` says which tenant wrote it and `kind` is that tenant's own name for
  // the thing. The record key must start with the slug, which is what stops two
  // sites clobbering one save slot. Schemas in lab/lexicons/.
  //
  // This is also the lab's answer to server-side state: there is no lab
  // database and no shared Durable Object. A visitor's work lives in the
  // visitor's own repo, which they keep, move and delete — the factory stores
  // nothing, which is the only version of this that scales to strangers.
  'com.minomobi.lab.doc',
  'com.minomobi.lab.score',
  // hoop (collaborative design space for the infinite game)
  'com.minomobi.hoop.place',
  'com.minomobi.hoop.message',
  'com.minomobi.hoop.story.save',
  // story.content: the SHARED authored spine lives in the service repo, but a
  // player's live-generated personal side-quests (lane:'sidequest') are frozen
  // to THEIR OWN repo as story.content records — so a signed-in player needs
  // write on this collection too (the shared spine is written by the service key).
  'com.minomobi.hoop.story.content',
  // story.rumor: a write-only outbox in the player's OWN repo — rumors they spread, which
  // the engine tails off the firehose and may answer with a verdict or new content.
  'com.minomobi.hoop.story.rumor',
  // ecdysium (sci-fi horror roguelike at aub.mino.mobi) — single autosave,
  // one record per player (rkey 'self') holding the serialized run snapshot.
  'com.minomobi.ecdysium.save',
  // io (atproto tracker portal)
  'com.minomobi.io.ticket',
  // labglass
  'com.minomobi.labglass.cell',
  'com.minomobi.labglass.notebook',
  // mappa (shared procedural worlds)
  'com.minomobi.mappa.world',
  // mmopaint (poll sub-room)
  'com.minomobi.mmopaint.stroke',
  // music
  'com.minomobi.music.composition',
  // sprite — portable NPC sprite sets (mega.mino.mobi/sprite)
  'com.minomobi.sprite.set',
  // sharp (rite.mino.mobi/sharp) — a word somebody decided to keep: a minted
  // monosyllable, or a real one kept for its sound, with what the phonotactic
  // model and the domain registries said at the time. A shortlist of names you
  // are mulling over is small, personal and long-lived, which is exactly the
  // kind of list that should not depend on one site staying up — so it lives in
  // the keeper's own repo and /sharp stores none of it.
  'com.minomobi.sharp.word',
  // poll
  'com.minomobi.poll.ballot',
  'com.minomobi.poll.def',
  'com.minomobi.poll.tally',
  // org (project management)
  'com.minomobi.pm.project',
  'com.minomobi.pm.schedule',
  'com.minomobi.pm.task',
  'com.minomobi.pm.team',
  // crm / org (encrypted vault — the sealed envelope plus its inner types)
  'com.minomobi.vault.approval',
  'com.minomobi.vault.config',
  'com.minomobi.vault.contact',
  'com.minomobi.vault.decision',
  'com.minomobi.vault.encryptionKey',
  'com.minomobi.vault.keyring',
  'com.minomobi.vault.membership',
  'com.minomobi.vault.note',
  'com.minomobi.vault.notification',
  'com.minomobi.vault.notificationDismissal',
  'com.minomobi.vault.notificationPrefs',
  'com.minomobi.vault.org',
  'com.minomobi.vault.orgBookmark',
  'com.minomobi.vault.orgRelationship',
  'com.minomobi.vault.proposal',
  'com.minomobi.vault.sealed',
  'com.minomobi.vault.sheet',
  'com.minomobi.vault.template',
  'com.minomobi.vault.todo',
  'com.minomobi.vault.wrappedIdentity',
  'com.minomobi.vault.workflowRule',
  // wave
  'com.minomobi.wave.channel',
  'com.minomobi.wave.op',
  'com.minomobi.wave.thread',
  // wiki
  'com.minomobi.wiki.note',
  // yarrow — the drying loft (g.mino.mobi/sticks) saves cured stick genomes
  'com.minomobi.yarrow.stick',
  // bakery
  'exchange.recipe.recipe',
  // poll + wave post to Bluesky proper
  'app.bsky.feed.post',
  // bsky (bsky.mino.mobi) — the frontend-only AppView. A client that can read a
  // timeline but not like a post is a reader, not a client; these are the two
  // writes that make it one. Both are ordinary app.bsky records in the user's
  // own repo, and bsky.mino.mobi requests them as a NARROW scope alongside
  // feed.post rather than taking the union.
  'app.bsky.feed.like',
  'app.bsky.feed.repost',
  // feedgen (b.mino.mobi/feedgen) — the feed definition record + the published feed generator
  'com.minomobi.feedgen.def',
  'app.bsky.feed.generator',
  // groom (b.mino.mobi/groom) — the follow-grooming pass DELETES follow records
  // in the signed-in person's own repo, which is the only write it makes. The
  // scope is a write on the collection either way: `deleteRecord` needs the
  // same `repo:` token `createRecord` does.
  //
  // Note the namespace: this is Bluesky's OWN lexicon, not a com.minomobi.* one
  // we mint. That is the point — grooming edits the real follow graph, so there
  // is no private collection to hide behind, and the site asks for exactly this
  // one token and nothing else. Until the deploy that carries this line reaches
  // auth.mino.mobi, /groom reads the live ceiling and falls back to
  // transition:generic rather than failing its sign-in at PAR; it tightens to
  // the narrow ask on its own once this ships (b/groom/groom.js,
  // `pickUnfollowScope`).
  'app.bsky.graph.follow',
  // cluster (mino.mobi/cluster) — publishes a found mutual-follow cluster as a
  // curate list: one app.bsky.graph.list record, then one listitem per member.
  // Missing from the 2026-05-31 audit, so every publish since then 403'd at the
  // PDS (the unified scope it minted carried no list write).
  'app.bsky.graph.list',
  'app.bsky.graph.listitem',
  // (com.minomobi.lab.doc / lab.score already appear above with the lab block —
  // the duplicate pair that used to sit here trips check-auth-scope's dedupe
  // gate; removing a duplicate is not a narrowing, the set is unchanged.)
  // rant (rant.mino.mobi) — the shared standard.site lexicons, NOT a
  // com.minomobi.* namespace. That is the point: a post written here is a
  // record any other standard.site reader can index, so the collection names
  // belong to the ecosystem rather than to us. `at.markpub.markdown` is the
  // content-union member holding the raw markdown; it is written *inside* the
  // document record, never as a record of its own, so it needs no scope.
  'site.standard.publication',
  'site.standard.document',
  'site.standard.graph.subscription',
  'site.standard.graph.recommend',
  // farm (farm.mino.mobi) — Harvestople. plot = the whole save (rkey self);
  // achievement/gift/tend are small public one-shots that make deeds bragable
  // and friend-to-friend growth boosts verifiable from public records alone.
  'com.minomobi.farm.plot',
  'com.minomobi.farm.achievement',
  'com.minomobi.farm.gift',
  'com.minomobi.farm.tend',
  'com.minomobi.farm.petition',
];

// Blob MIME patterns uploaded across the repo (photo: image, poll/mmo: png,
// airchat: audio, org: encrypted octet-stream, wave: video).
const BLOB_TYPES = [
  'image/*',
  'video/*',
  'audio/*',
  'application/octet-stream',
];

// RPC scopes: the methods a site may mint a service token for. The PDS's
// getServiceAuth checks the *requested* method (assertRpc({aud, lxm})), not
// getServiceAuth itself, so a site needs `rpc:<that method>?aud=...`.
// An rpc: permission must carry `aud`; without one the parser returns null and
// it is silently never granted. `aud` is matched exactly against the token's,
// and these tokens go to bare DIDs (video.bsky.app, the reader's PDS, a feed
// generator), so `aud=*` is the only form that can match. Write it unencoded:
// the authorization server compares this list by exact string.
// The bare getServiceAuth entry grants nothing, but this list only grows.
const RPC_SCOPES = [
  'com.atproto.server.getServiceAuth',
  'app.bsky.video.getUploadLimits?aud=*',
  'com.atproto.repo.uploadBlob?aud=*',
  'app.bsky.feed.getFeedSkeleton?aud=*',
];

// Space scopes (atproto Spaces, public beta 2026-12-01): `space:<type>?…`.
// Grants on permissioned data, by space type. Each names its collections
// explicitly: a bare `space:<type>` only gets its collections by resolving the
// type's published lexicon, and a type nobody published would grant no write
// targets at all. Written in the canonical form @atproto/oauth-scopes prints
// (collections sorted, default actions omitted), because the authorization
// server compares these strings exactly. Ceiling only: NOT in UNIFIED_SCOPE,
// so a site that asks for no scope never sees a Spaces line on its consent.
//   club.mino.mobi — a member writes book/note/progress into any club space
//   (authority=*), and the host creates its own club and manages members
//   (manage=create,update), in a grant that also names the collections: a
//   grant naming none makes the consent page resolve the type's lexicon.
const SPACE_SCOPES = [
  'com.minomobi.club.space?authority=*&collection=com.minomobi.club.book&collection=com.minomobi.club.note&collection=com.minomobi.club.progress',
  'com.minomobi.club.space?manage=create&manage=update',
  // 2026-12-03: the host's grant, with its collections named. bsky.social's
  // consent page MUST resolve the declaration (lexicon) of any space grant that
  // names no collections, and ours is unpublished, so the bare manage grant
  // above failed with "Unable to retrieve space declarations". Kept (the ceiling
  // only grows); the club no longer asks for it.
  'com.minomobi.club.space?authority=*&collection=com.minomobi.club.book&collection=com.minomobi.club.note&collection=com.minomobi.club.progress&manage=create&manage=update',
];

const repoTokens = WRITE_COLLECTIONS.map((c) => `repo:${c}`);
const spaceTokens = SPACE_SCOPES.map((s) => `space:${s}`);
const blobTokens = BLOB_TYPES.map((m) => `blob:${m}`);
const rpcTokens = RPC_SCOPES.map((m) => `rpc:${m}`);

/** Default scope a login mints. Enumerated union — never transition:generic. */
export const UNIFIED_SCOPE = ['atproto', ...repoTokens, ...blobTokens, ...rpcTokens].join(' ');

/**
 * Ceiling declared in client-metadata.json. UNIFIED_SCOPE plus transition:generic
 * for the grandfathered sites (fluoddity, mmo) that still request it explicitly.
 */
export const METADATA_SCOPE = ['atproto', 'transition:generic', ...repoTokens, ...blobTokens, ...rpcTokens, ...spaceTokens].join(' ');
