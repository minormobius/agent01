# Mound finder: the test, written before the model was run

Committed before any model was fitted, so the pass marks can't move afterwards.

**Question.** Can open satellite data point at ruin mounds in southern Iraq that it hasn't been told about?

**Known mounds.** The 4,934 surveyed sites published with Casini et al. 2023 (Sci. Rep. 13, 8699), read from
the authors' GitHub repo. That repo has no licence, so the outlines are used here and not copied into this one.

**What the model sees**, for any spot: height and shape of the ground (Copernicus GLO-30, 30 m), colour in
five bands (Sentinel-2, September 2021, under 1% cloud), and what's there now (ESA WorldCover 2021: houses,
crops, bare ground, water). It never sees coordinates or how near the next site is.

**Hiding.** The map is cut into squares of a quarter degree (about 25 km). All squares go into five groups.
Each group is hidden in turn, model trained on the other four. So a mound is always judged by a model that
has seen neither it nor its neighbourhood.

**Ground searched.** A spot every 150 m, within 4 km of a listed site (so ground a survey plausibly covered),
in 43.5-47.0 E, 30.3-33.9 N.

**Found** means: a spot inside the outline, or within 150 m of its middle, is in the top 5% of its hidden group.

**Two rivals.** (1) Luck: the same outlines shifted 1.5-2.5 km in a random direction. (2) Height alone: how far
the ground stands above its surroundings.

**Pass: all three.**
1. At least 50% of hidden mounds found.
2. At least 3 times as many as luck.
3. At least 1.25 times as many as height alone.

**Also reported, not counted:** the share found for sites lived in under the kings of Ur; accuracy on an even
mix of mound and no-mound spots, the nearest thing to the published 80% (different task, so a rough
comparison); and the 232 mounds the authors marked by eye in Maysan, which no model here is trained on.

**Nothing found goes in this repo.** It's public, and looters read maps. Coordinates of unlisted candidates
stay out of it, pass or fail.
