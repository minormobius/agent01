"""Match the later seven-way driver against our reconstructed disjoint jobs."""

from pathlib import Path
import sys

from dispatch import batches

src = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(src))
import star_recheck  # noqa: E402

ours, words, weights = batches(src)
other = {}
for category in ("residual", "short", "joined"):
    group = ours.pop(category)
    assert other.keys().isdisjoint(group)
    other.update(group)
ours["other"] = other
assert (words, weights) == star_recheck.star_orbits.roots()
assert ours == star_recheck.partition(words, weights)
print("All seven assignments and codes match. No payment tests in this comparison.")
