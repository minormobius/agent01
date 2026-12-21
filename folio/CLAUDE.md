# Folio · folio.mino.mobi

An illustrated storyboard and annotated bibliography for *How I Website and So Can You* by minormobius. Part I tells the story. Part II tests the ideas against objections. Threads connects the two. In Bibliography, Method describes how the evidence was selected and checked.

## Public edition

Only publish reviewed, pseudonymous material in `book.json`. Start each edition with empty notes, cuts and reading status. Keep reader backups, exports, private drafts and logs outside the repository. The public sources link to other sites and public profiles. Search engine directives are advisory.

The site reads static files from this origin. Edits stay in browser storage on the same device and origin. Export → Review changes lets readers choose text to share. Export → Full local copy saves a portable backup. Anyone with access to the browser profile can see the working copy.

## Deployment

Serve this directory at the root of a dedicated origin. The owning branch is `claude/folio-book`. The deploy-folio workflow ensures proxied DNS for the plain Worker route, deploys the static files and compares the live edition with these files. Keep the plain route to avoid using a custom domain slot.

Run `node --check app.js` and `node folio.selftest.mjs` here. Serve on localhost for touch testing. Add a note to a beat, reload, and verify the note and review text appear only in that browser profile. Try moving and restoring cards with the three-dot menu on narrow screens. Retain the font licenses.
