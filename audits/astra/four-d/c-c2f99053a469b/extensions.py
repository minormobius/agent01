"""Certified two-step angular choices and a separate crossing test with the old patch."""

import json
from itertools import combinations
import sys
from collections import Counter
from math import isqrt
from pathlib import Path
from patch import H, Circuits, box, grid, load, sweep


# Closed intervals in multiples of 1/H. All endpoints rounded outwards.
class Interval:
    def __init__(self, lo, hi):
        assert lo <= hi
        self.lo, self.hi = lo, hi

    def __add__(self, b):
        return Interval(self.lo + b.lo, self.hi + b.hi)

    def __sub__(self, b):
        return Interval(self.lo - b.hi, self.hi - b.lo)

    def __mul__(self, b):
        values = [x * y for x in (self.lo, self.hi) for y in (b.lo, b.hi)]
        return Interval(min(values) // H, -(-max(values) // H))

    def __truediv__(self, b):
        assert b.lo > 0
        return self * Interval(H * H // b.hi, -(-H * H // b.lo))

    def sqrt(self):
        assert self.lo >= 0
        return Interval(isqrt(self.lo * H), isqrt(self.hi * H) + 1)


def exact(n):
    return Interval(n * H, n * H)


def choices(p, a, b):
    u = [x - y for x, y in zip(a, p)]
    v = [x - y for x, y in zip(b, p)]
    d = sum(((x - y) * (x - y) for x, y in zip(u, v)), exact(0))
    assert 0 < d.lo <= d.hi < 3 * H
    w = [u[i - 2] * v[i - 1] - u[i - 1] * v[i - 2] for i in range(3)]
    f = exact(2) * ((exact(3) - d) / d).sqrt()
    # Unit spoke to the new vertex, with dot product 1/2 with both old spokes.
    return d, [
        tuple(x + (y + z + exact(s) * f * t) / (exact(4) - d) for x, y, z, t in zip(p, u, v, w))
        for s in (1, -1)
    ]


def candidates(points, gaps):
    centers = grid(points, H)
    old = [tuple(Interval(x - 2, x + 2) for x in p) for p in centers]
    widths = [2]
    faces, info, chords = [], [], []
    for i, (a, b, k) in sorted(gaps.items()):
        if k != 2:
            continue
        d, opts = choices(old[i], old[a], old[b])
        chords.append((d.lo, d.hi, i))
        for sign, pt in zip((1, -1), opts):
            j = len(centers)
            mid = tuple((x.lo + x.hi) // 2 for x in pt)
            widths.extend(x.hi - y for x, y in zip(pt, mid))
            centers.append(mid)
            faces.extend(((i, b, j), (i, j, a)))
            info.append((i, sign, a, b))
    assert len(chords) == 728
    angular = dict(
        grid=H,
        choices=len(info),
        min_d2_lower=min(x[0] for x in chords),
        max_d2_upper=max(x[1] for x in chords),
        argmax=max((x[1], x[2]) for x in chords)[1],
        remaining_three_step=sum(g[2] == 3 for g in gaps.values()),
    )
    return centers, max(widths), faces, info, angular


def analyze(tri, points, gaps, detail):
    C, r, F, info, angular = candidates(points, gaps)
    old = [box(t, C, 2) for t in tri]
    new = [box(t, C, r) for t in F]
    test = Circuits(C, r)
    hits = [[] for _ in info]
    pairs = 0
    for k, j in sweep(old, new):
        pairs += 1
        rel = test.compare(F[k], tri[j])
        if rel:
            hits[k // 2].append((k % 2, j, rel))
    # Two new faces of a single option intersect only along their common edge.
    for k in range(0, len(F), 2):
        assert test.compare(F[k], F[k + 1]) is None
    by_good = Counter()
    for i in range(0, len(hits), 2):
        by_good[int(not hits[i]) + int(not hits[i + 1])] += 1
    clear = [i for i, bad in enumerate(hits) if not bad]
    assert by_good == {0: 720, 1: 8} and len(clear) == 8
    mutual = Circuits(C, r)
    for a, b in combinations([t for i in clear for t in F[2 * i : 2 * i + 2]], 2):
        assert mutual.compare(a, b) is None, (a, b)
    if detail:
        with open(detail, "x") as out:
            for row, bad in zip(info, hits):
                print(json.dumps([*row, bad], separators=(",", ":")), file=out)
    accepted = [
        dict(
            parent=info[i][0],
            sign=info[i][1],
            ordered_apices=info[i][2:],
            center=C[len(points) + i],
        )
        for i in clear
    ]
    return dict(
        angles=angular,
        accepted=accepted,
        mutual=mutual.stats(),
        tests=dict(
            pairs_with_old_faces=len(F) * len(tri),
            box_overlaps=pairs,
            intersecting_pairs=sum(map(len, hits)),
            radius=r,
            **test.stats(),
        ),
        individually_clear_options=sum(not h for h in hits),
        parent_count_by_clear_options=dict(by_good),
    )


if __name__ == "__main__":
    T, P, gaps, _ = load(Path(sys.argv[1]))
    print(json.dumps(analyze(T, P, gaps, sys.argv[2] if len(sys.argv) > 2 else None), indent=2))
