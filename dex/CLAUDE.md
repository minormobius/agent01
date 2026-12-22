# Minodex

The wiki at https://dex.mino.mobi is a static snapshot of the mino.mobi catalogue,
the Site Factory, Judgment, agent01 Git history and public Bluesky posts. No login or
API is required. The reader uses hash navigation. Bookmarks stay in local storage.
Inter and Lora are bundled under the licenses in fonts/.

Push dex/** to codex/minodex to deploy. The deploy-dex workflow checks the edition,
ensures proxied DNS with scripts/route-dns.mjs, deploys Worker dex on a plain route,
then checks the public page, script and archive. Never use a custom domain here.

## Updating the snapshot

Article keys are historical site addresses. The url field points to a current address.
The sites arrays on posts and commits join to the article id. Edit the lead in intro
and additional paragraphs in more. Cross-references are in links.

Optional tools/ rebuilds the edition with Python 3.11+ from an agent01 checkout.
Run sh tools/refresh.sh with a full checkout of the reference revision under dex/repo
(or a symlink to it). Use 4a10c71b6e06ba77a5b63ea931faef5440cefade to reproduce this
edition. The exporter overwrites archive.json, reusing the posts already there, so
keep permanent editorial changes in tools/build.py and tools/export.py. It does not
collect new social posts. See tools/social.md. Review the revision, dates, matching,
aliases and descriptions before releasing a new edition and update wiki.js accordingly.
