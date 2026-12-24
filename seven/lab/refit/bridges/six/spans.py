"""Necessary displacements for completion in a marked radius-six disk."""

from math import isqrt
from collections import Counter
from itertools import combinations

S = 10**6


def span(z, a, b):
    # Round down the stored distance. Exact correction costs < 1e-118.
    d = sum((x - y) ** 2 for x, y in zip(z["X"][a], z["X"][b]))
    return isqrt(d * S * S) // z["Q"]


def witness(z, labels, disk, parent):
    where = {labels[i]: j for j, i in enumerate(z["ids"])}
    pairs = {tuple(sorted(e)) for f in z["T"] for e in combinations(f, 2)}
    target = {
        tuple(sorted((where[a], where[b])))
        for f in disk
        for a, b in combinations(f, 2)
        if a in where and b in where
    }
    present = {tuple(sorted(f)) for f in z["T"]}
    incidence = Counter(i for f in z["T"] for i in f)
    bridges = {i for f in parent["T"][847:] for i in f}
    reach = {}
    for a, b in sorted(target - pairs):
        d = span(z, a, b)
        drift = max(0, (abs(d - S) - 2) // 2)
        if drift:
            reach[a, b] = (drift, a, b, d, 1, -1)
    hinges = []
    for i in range(232, 617):
        if incidence[i] != 5:
            continue
        missing = []
        for f in disk[847:]:
            if i not in f:
                continue
            if (
                all(j in where for j in f)
                and tuple(sorted(where[j] for j in f)) in present
            ):
                continue
            missing.append(set(f) - {i})
        assert len(missing) == 2 and len(missing[0] & missing[1]) == 1
        a, b = sorted(where[v] for v in missing[0] ^ missing[1])
        d = span(z, a, b)
        drift = (d - 1 - 1732051) // 2
        if drift <= 0:
            continue
        hinges.append([i, a, b, d, drift, int(a in bridges and b in bridges)])
        if (a, b) not in reach or reach[a, b][0] < drift:
            reach[a, b] = (drift, a, b, d, 2, i)
    # A disjoint family gives a simultaneous bound without any maximization.
    disjoint = []
    used = set()
    for row in sorted(reach.values(), reverse=True):
        _, a, b, *_ = row
        if a in used or b in used:
            continue
        used.update((a, b))
        disjoint.append(row)
    assert len(used) == 2 * len(disjoint)
    return hinges, disjoint


def limits(parent, z, labels, disk, report=True):
    hinges, _ = witness(parent, labels, disk, parent)
    now, rows = witness(z, labels, disk, parent)
    assert rows and hinges
    assert 1732051**2 > 3 * S**2
    if len(parent["X"]) == 851:
        assert [(r[0], r[4], r[5]) for r in hinges] == [
            (248, 81308, 1),
            (312, 95506, 1),
            (348, 84104, 0),
            (351, 11579, 0),
        ]
    else:
        assert len(parent["X"]) == 861
        assert [(r[0], r[4]) for r in hinges] == [(250, 95816), (293, 123746)]
    if report:
        print(
            "Start obstructions [center, ends, span floor, motion bound, both on strips]",
            hinges,
        )
        print("Current obstructed two-face hinges", [r[0] for r in now])
        print(
            "Largest necessary displacement in millionths, ends, span floor, steps, hinge",
            *rows[0],
        )
        print(
            "Disjoint pairs forcing a move above 0.10, 0.20, 0.30, 0.40",
            [sum(r[0] >= t for r in rows) for t in (100000, 200000, 300000, 400000)],
        )
    return rows
