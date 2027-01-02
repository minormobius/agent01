# mounds: finding ruin mounds from open satellite data

**It passes the test it was set.** The pass marks were committed before any model existed ([`PLAN.md`](PLAN.md),
commit `dae789db`). Unreviewed: no archaeologist has read this, and nobody has visited any spot it flags.

Searching the top 5% of ground in squares the model never saw:

| | needed | got |
|---|---|---|
| hidden mounds found | at least 50% | 53% of 4,460 |
| against luck | 3 times | 3.8 times (luck finds 14%) |
| against height alone | 1.25 times | 1.29 times (height finds 41%) |

Two of the three are narrow. Six other ways of splitting the map all pass too: 52 to 53%, and 1.27 to 1.31 times
height (`steady.py`). Height gets the best of ten rules, chosen with hindsight, so the comparison favours it.

- **Lived in under the kings of Ur:** 61% of 368. **Four hectares or more:** 71%. **Under one hectare:** 32%.
- **Evidence:** ground shape alone finds 48%, colour and land cover alone 33%.
- **Its best picks are good.** Of its 150 best spots on hidden ground, 73% are on a listed mound. By height it's
  23%, at random 4% (`picks.py`). This measure was thought of after the test, so it isn't part of the pass.
- **Maysan,** where no model was trained: 81% of 175 mounds the authors marked by eye, luck 13%, height 76%. They
  were picked by eye, so they're the easy ones, and nobody has dug there to check.
- On an even mix of mound and no-mound spots it's right 75% of the time. Casini et al. report about 80% with a neural
  network on sharper pictures. Their task was different, so that's a rough comparison.

## What it flags that the list doesn't have

About a quarter of its best picks aren't listed. Many look like mounds: pale, bare, rounded, 3 to 7 m above farmed fields.
They could also be cemeteries, spoil heaps, brickworks or army works, and "not in this list" isn't "unknown":
Iraq's antiquities board has its own atlas, which isn't in here. Five of 300 match named sites in
another catalogue (CIGS) that lie off this list's outlines.

**The map at [ur.mino.mobi](https://ur.mino.mobi/?mounds=1) shows counts in squares that split from 10 km to 2.5 km as
you zoom, and no finer** (`tiles.py`). It counts
a spot only if it scores at least 0.964. On surveyed ground, half of those are listed mounds. At 0.9 it's a
quarter, at 0.5 one in twelve, so don't loosen the cut. Ground hillier than the surveyed plain is left out, and so are
lake beds.

**Their coordinates aren't here and mustn't be added.** This repo is public and looters read maps.
`mounds.selftest.mjs` fails if any turn up. `scan.py` writes them to the work folder only. The right people to
give them to are the antiquities board (SBAH) and the survey teams.

## Data

| what | from | terms |
|---|---|---|
| site outlines | [mister-magpie/tell_segmentation](https://github.com/mister-magpie/tell_segmentation), for Casini, Orrù, Montanucci, Marchetti & Roccetti 2023, *Sci. Rep.* 13, 8699 | no licence given: used, not copied |
| ground | Copernicus GLO-30 | free, credit ESA/Airbus |
| pictures | Copernicus Sentinel-2, Sept-Oct 2021 | free, credit Copernicus |
| land cover | ESA WorldCover 2021 | CC BY 4.0 |

The authors' trained network isn't in their repo ("available upon request"), and the basemap they used is Bing's,
so their own result can't be rerun from what's public.

## Running it

About 12 minutes on a machine with 16 GB of memory (each extra split in `steady.py` adds one). Put the height and land-cover tiles where `prep.py` says, then:

```bash
pip install -r requirements.txt
python prep.py WORK                      # everything on one 30 m grid
python find.py WORK SHAPEFILES           # the test -> data/result.json
python steady.py WORK 1,2,3              # other splits; or "ground" / "image"
python picks.py WORK                     # the best picks -> data/picks.json
python scan.py WORK SHAPEFILES           # the whole map, Maysan -> data/maysan.json; candidates stay in WORK
python tiles.py WORK ../../ur/data/mounds.json   # coarse counts for the site's map
python look.py WORK WORK/candidates-surveyed.csv sheet.png
```
