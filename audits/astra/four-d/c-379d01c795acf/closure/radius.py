"""Bound the local window on BOTH sides of a site in outward §§3–4."""

from itertools import product


# Rim r-2 has letters 1 and 2 without 22. A 1 contributes 211
# and a 2 contributes 21 on rim r-1. Translate to gaps on rim r.
def image(w):
    return tuple(g for a in w for g in ((2, 3, 3) if a == 1 else (2, 3)))


def marked(gaps):
    return [sum(gaps[:i]) for i in range(1, len(gaps)) if gaps[i - 1 : i + 1] == (3, 3)]


sep = set()
for w in [(1, 1), (1, 2, 1)]:
    left, right = marked(image(w))
    sep.add(right - left)
assert sep == {8, 13}
# Check the two-block rule on arbitrary longer windows, including both parities.
nwords = 0
for w in product((1, 2), repeat=14):
    if any(a == b == 2 for a, b in zip(w, w[1:])):
        continue
    m = marked(image(w))
    assert len(m) == w.count(1)
    assert {b - a for a, b in zip(m, m[1:])} <= sep
    nwords += 1
radius = 0
starts = 0
for n in sorted(sep):
    for x in range(n):
        # Orient the ray toward the nearer marked site B.
        B = min(x, n - x)
        assert 0 <= B <= 6
        # B test needs three on each side. If B is quiet, a rightmost
        # active endpoint before it needs five behind and three ahead.
        offsets = [B - 3, B + 3]
        for S in range(B):
            offsets.extend((S - 5, S + 3))
        radius = max(radius, *map(abs, offsets))
        starts += 1
assert radius == 9
# Project k steps inward. At each level the comparison point may
# shift laterally by radius before moving out to its chosen child.
d = 0
while d // 2 + 1 + radius > d:
    d = d // 2 + 1 + radius
assert d == 19 and 2 * d + 2 == 40
print(nwords, "permitted blocks, marker spacings", sorted(sep))
print(starts, "positions, radius", radius, "ancestral radius", d, "reverse multiplicity", 2 * d + 2)
