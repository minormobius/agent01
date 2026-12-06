# episodes — one row per site: your promotion, its reception, and what happened next

The data behind testbed experiment E8 (judge.mino.mobi/testbed/#e8). Code only: **every output
is written outside this repo**, because the table joins public reception with the person's
private session corpus.

```bash
OUT=~/judge-data; mkdir -p $OUT
# 1. Both public repos as CAR files (packages/homunculus/harvest.mjs fetchCar):
#    the person's account -> $OUT/principal.car, the named judge's account -> $OUT/judge.car
node extract.mjs $OUT              # posts about a site (links, or a coined site name), threads, the judge's likes/replies/quotes/reposts
node counts.mjs  $OUT              # public like/repost/reply/quote counts + a monthly baseline
node table.mjs   $OUT ~/chatter    # the per-site table (git record; corpus mentions if the corpus is fetched)
node analyse.mjs $OUT              # the questions, with rank correlations and bootstrap intervals
node devpath.mjs $OUT              # each site's development path from git (bot commits and squashes excluded)
node devanalyse.mjs $OUT           # development path vs each judge, partial correlations for exposure, hidden-effort list
node vintage.mjs $OUT              # trends by launch month, E8 within vintage, reception per unit attention vs model era
node iteration.mjs $OUT            # the kind of each return after launch (iterkind.mjs: built out, fixed, polished); one-go share
node threads.mjs $OUT              # each post as a finish: the commits it shows since that site's last post, and their threads (P11)
python3 speccurve.py $OUT           # P11's specification curve: 300 analyses against time-preserving nulls (needs numpy, and $OUT/sessions.txt: counts only)
node afterlife.mjs $OUT            # who else linked to each site on Bluesky, and when (Constellation backlink index)
node publish.mjs $OUT              # writes ../scene/ (public columns only)
node maps.mjs                      # writes ../maps/ from ../scene/data.json
node iterkind.mjs                  # the commit sorter's known answers
```

Reception is measured as likes on the first post divided by the median likes of that month's
other top-level posts, because the account's typical post more than doubled over 2026. The
judge's engagement is counted per site, never published as text. Survival by "still listed"
is NOT valid: most unlisted links are uncatalogued sub-pages, not dropped sites.
