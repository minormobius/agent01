# homunculus

Corpus tooling for a personalised finetune, in the sense of Gwern's
[Guardian Angel](https://gwern.net/guardian-angel) essay: a model trained on
one principal's own text, to amplify them rather than to be a generic
assistant.

This package covers only the first stage of that programme — **assembling the
corpus and deciding whether it is worth training on**. It deliberately stops
short of the finetune. Everything here is node-only, dependency-free, and runs
in a sandbox with nothing but outbound HTTPS.

## Why this exists before any training code

The expensive mistake is finetuning on a corpus that was never going to work
and reading the resulting slop as a modelling problem. Post count is a
flattering metric: it counts bare links, `same`, and reposts of your own blog.
The census reports the pessimistic numbers instead, and says plainly what the
corpus can and cannot support.

## Use

```bash
node harvest.mjs <handle-or-did> --out corpus.jsonl --hydrate
node census.mjs corpus.jsonl
```

`harvest` pages the principal's entire `app.bsky.feed.post` collection off
their PDS via `com.atproto.repo.listRecords` — public records, no auth — and
normalises each one to a flat JSONL row.

`--hydrate` runs a second pass attaching the **text of each reply's parent**.
Do not skip it. An isolated post teaches voice; a post sitting next to what it
answered teaches the response function, which is the thing worth having. Both
passes are resumable: re-running appends only what is missing, so a rate-limit
costs one page rather than the whole run.

`census` then reports over the result. Run the selftest before touching the
measurement code:

```bash
node homunculus.selftest.mjs
```

## Sources

| source | tool | what it gives |
|---|---|---|
| ATProto repo (Bluesky, whtwnd, any lexicon) | `harvest.mjs` | posts, dialogue pairs, long-form entries |
| claude.ai conversation export | `chatlog.mjs` | every prompt the principal ever typed, already paired with a response |
| live prompts, from now on | `log-prompt.mjs` (hook) | the same stream, continuously |
| every Claude Code session, from now on | `ship-session.mjs` (Stop hook) | both sides of each session, pushed to the private corpus repo |

### Sessions, going forward

Before 2026-09-23 a session's transcript was captured into `log/` in the
container and lost when the container was reclaimed, which is why the
recovery pass in `RECOVERY.md` exists. Now `ship-session.mjs` runs after every
turn:

1. It distils the whole transcript with `capture-session.mjs`'s `distil()`: typed principal
   turns plus assistant text, with tool traffic and injected skill bodies dropped.
2. It writes `sessions/<session-id>.json` on the branch named in `corpus.json` (the orphan
   `corpus` branch of the private `chatter` repo), commits and pushes. Only that branch is
   ever fetched.

The file is rewritten each turn, so the last push holds the whole
conversation. It never touches this repo's git state, and it never fails a
turn: problems go to `log/ship.log`, and the outcome to `log/ship.state.json`.

**Failures are loud (since 2026-12-03).** The shipper runs async, so nothing it reports reaches the
session, and for two months most sessions shipped their first message and then failed every turn after,
unseen (20 of the first 34 corpus files stop at one prompt). `ship-check.mjs` is a second Stop hook, in
the foreground: when the last ship failed it blocks the stop once and tells the agent to attach the
corpus repo, or to tell the user in one line if it can't. It says each distinct failure once per session
(`log/ship.warned.json`) and never fires while the agent is already continuing because of a Stop hook,
so it can't loop. It reads the previous turn's outcome, so the warning arrives one turn late.

No hook can report hooks that don't run. In one session (2026-11-28 to 12-03) all of them stopped
after the first turn, `log-prompt.mjs` included, and the corpus held 1 of its 58 prompts until it was
shipped by hand. The cause wasn't found (the session's transcripts live under the project slug of
`/home/user`, not the repo, which may mean a resumed container started outside it). By hand:
`node ship-session.mjs --now` ships the newest transcript under `~/.claude/projects` and prints
`shipped` or `NOT SHIPPED` (exit 1).

The corpus repo is a **separate private repo** because agent01 is public. It
must be attached to the session with push access (root `CLAUDE.md` says so).
Collect it with a plain clone. Each file has the same `{session, turns}`
shape `collect-branches.mjs` already reads.

The chat export is the densest of the three. It is intent, unedited, at
volume — closest to the active elicitation Gwern argues a corpus should be
built from, except it already happened.

To get it: **Settings → Privacy → Export data** on the web app or Claude
Desktop. It cannot be run from iOS or Android. A download link arrives by
email and expires 24 hours later. Projects and memory are not included;
memory exports separately.

```bash
node chatlog.mjs export.zip --inspect                 # what's actually in there
node chatlog.mjs export.zip --out chats.jsonl
```

`chatlog.mjs` detects the export's layout rather than assuming it — the schema
is undocumented and carries no compatibility promise, and a corpus builder
that silently yields an empty file is worse than one that fails. It finds the
message array, role field and text location by inspection, prints them under
`--inspect`, and refuses to write anything when it recognises nothing.

## The numbers that decide it

Of everything the census prints, three lines carry the decision:

| Line | Why it matters |
|---|---|
| **est. tokens** | Under ~100k, this is a prompt-engineering problem and no finetune will help. Under ~2M it is LoRA-only — a full finetune memorises rather than generalises. |
| **trainable pairs** | Replies to *other people*, with the parent resolved, where the reply says something. This is the highest-value material in a microblog corpus and should be weighted up in any mixture. |
| **longest thread** | Self-reply runs are the only essay-shaped structure a microblog has. If the longest is a few hundred words, the corpus cannot train long-form generation, and setting Gwern's "three essays a day" as the eval guarantees failure. |

Set the eval to what the corpus can actually support. For post-shaped data
that means *can it draft your replies*, not *can it write your essays*.

## What this is not

Not a trainer, not a solver, and not an endorsement of any particular base
model. Once a corpus clears the census, the next step is a LoRA on a model
built to be finetuned — [Inkling-Small](https://thinkingmachines.ai/news/introducing-inkling/)
via Tinker is the obvious current candidate at this scale — and that runs
outside this repo, against an API key this sandbox does not have.

The later Guardian Angel components — dynamic evaluation, ensemble uncertainty,
attested encrypted serving — are out of scope here by a wide margin. Gwern is
pitching a company for those, not a package.

## Record shape

```jsonc
{
  "uri": "at://did:plc:…/app.bsky.feed.post/3l…",
  "rkey": "3l…",
  "author": "did:plc:…",
  "text": "…",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "langs": ["en"],
  "replyParent": "at://…",   // null if top-level
  "replyRoot": "at://…",
  "quoteOf": "at://…",       // null if not a quote post
  "embed": "external",       // images | record | recordWithMedia | video
  "facets": { "links": [], "mentions": [], "tags": [] },

  // added by --hydrate, on replies only
  "parentText": "…",
  "parentAuthor": "did:plc:…",
  "parentHandle": "someone.bsky.social",
  "parentIsSelf": false,     // true = continued thought, not a response
  "parentMissing": true      // parent deleted or unreachable
}
```

Deleted parents are recorded as `parentMissing` rather than dropped, so the
census reports real coverage instead of an optimistic one.
