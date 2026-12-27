"""Close R582 and R483 after Claude's three new repairs, then check the final gap."""

import json
from concurrent.futures import ProcessPoolExecutor
from itertools import product

import mix
import repair_cost
import six_tips
from carry import bound
from last17 import D, cuts, labels, third_balls
from ripple import (
    R,
    append_rows,
    check_tubes,
    display,
    here,
    links,
    make,
    polynomial,
    read,
    triangles,
    verify,
)

CORNERS = here.parents[1] / "corners"
PATCHES = [
    (CORNERS, 534, 1410, 20, 232),
    (CORNERS, 295, 1272, 20, 232),
    (CORNERS, 535, 1412, 21, 232),
    (here, 582, 1534, 52, 85),
    (here, 483, 1276, 47, 85),
]
MISSING = {565}
ERROR = R // 100000


def build():
    Y, _, plan, _, _, active, index, *_ = six_tips.build()
    old = dict(index)
    for folder, root, tip, size, first in PATCHES:
        data = json.loads((folder / f"r{root}.json").read_text())
        sites = {v for v, _ in data["order"]}
        assert len(sites) == size and min(sites) >= first
        base = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, base, data, distance_scale=10**16
        )
        assert depth == 13
        assert index.keys() - base.keys() == {tip}
        assert mix.complete(index) == mix.complete(base) | {root}
        if folder == here:
            assert not active.intersection(index[v] for v in sites)
        print(
            f"R{root}",
            len(mix.complete(index)),
            "complete, fourth-ring rows",
            sorted(v for v in sites if v < 232),
        )
    assert all(index[v] == old[v] for v in range(85))
    assert set(range(232, 617)) - mix.complete(index) == MISSING
    assert len(set(index.values())) == len(index) == 1625 - len(MISSING)
    assert len(active.intersection(index.values())) == 816
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2240 - 2 * len(MISSING)
    # A private tip has exactly two incident triangles. Check every subset
    # on the final fit, leaving all auxiliary predictor rows intact.
    for bits in product((0, 1), repeat=len(PATCHES)):
        absent = {t for bit, (_, _, t, _, _) in zip(bits, PATCHES) if not bit}
        roots = {v for bit, (_, v, _, _, _) in zip(bits, PATCHES) if not bit}
        remaining = index.keys() - absent
        assert {
            v for v in range(232, 617) if not links[v] <= remaining
        } == roots | MISSING
        assert sum(set(t) <= remaining for t in triangles) == len(T) - 2 * len(absent)
    return Y, Z, plan, normals, T, active, index


def lift(args):
    nine, row, Y, Z, plan, normals, active = args
    p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
    c = make(p, Z, plan, normals)
    err = verify(
        c, Y, Z, normals, plan, speed_limit=70, error_limit=ERROR, edge_bounds=True
    )
    print("Correction in units of 1e-18", err, flush=True)
    return c


def enclose(paths, index, support, eps):
    # One ball per site covers all paths and an additional displacement
    # of eps millionths from the true point. Chebyshev polynomials have norm <= 1.
    assert D % R == 0 and D % 10**6 == 0
    balls = {}
    for v in support:
        i = index[v]
        center = [p[0] for p in paths[0][i]]
        radius = max(
            bound([[p[0] - a, *p[1:]] for p, a in zip(c[i], center, strict=True)])
            for c in paths
        )
        balls[v] = (
            tuple(a * D // R for a in center),
            (radius + ERROR) * (D // R) + eps * D // 10**6,
        )
    return balls


def last(paths, index):
    assert links[565] - index.keys() == {1490}
    assert links[1490] == {565, 918, 1491}
    witnesses = [(1490, 1491, 128, 212, 347), (918, 1490, 7, 13, 27)]
    support = {565, 918, 1491}
    for w in witnesses:
        support.update(labels(w) - {1490})
    assert len(support) == 9 and support <= index.keys()
    balls = enclose(paths, index, support, 7000)
    roots = third_balls(balls[565], [balls[918]], [balls[1491]])
    assert roots is not None and len(roots) == 2
    for p, w in zip(roots, witnesses, strict=True):
        assert cuts(balls | {1490: p}, w)
    print("At least one site must move more than 0.007", sorted(support))
    repair_cost.check(lambda sites, eps: enclose(paths, index, sites, eps), support)


def folds(paths, index):
    """Compare opposite vertices at two consecutive hinges of each full star."""
    from functools import lru_cache
    from math import isqrt

    from carry import evaluate, sample
    from ripple import exclude, separation

    present = set(index)
    full = {i for i in range(617) if links[i] <= present}
    assert len(full) == 616
    small = []

    @lru_cache(None)
    def narrow(i, j):
        for c in paths:
            w = [
                [a - b for a, b in zip(p, q, strict=True)]
                for p, q in zip(c[index[i]], c[index[j]], strict=True)
            ]
            if isqrt(sum(a[0] ** 2 for a in w)) > R // 50 + 2 * ERROR + bound(
                [a[1:] for a in w]
            ):
                continue
            if not exclude(c[index[i]], c[index[j]], 0, R // 50 + 2 * ERROR):
                return True
        return False

    for i in sorted(full):
        ring = [min(links[i])]
        while len(ring) < 7:
            ring.append(min(links[i] & links[ring[-1]] - set(ring)))
        assert ring[0] in links[ring[-1]]
        for j in range(7):
            a, b, c, d = (ring + ring)[j : j + 4]
            if narrow(*sorted((a, c))) and narrow(*sorted((b, d))):
                small.append((i, a, b, c, d))
    print("Possible pairs of chords below 0.02", small, flush=True)
    assert small == [(534, 1409, 1410, 869, 535), (566, 1493, 1494, 921, 567)]
    for i, j, lo, hi in [(1493, 921, 223, 229), (1494, 567, 1308, 1313)]:
        for c in paths:
            a, b = separation(c[index[i]], c[index[j]])
            assert lo * R // 100000 < a - 2 * ERROR and b + 2 * ERROR < hi * R // 100000
    # C, the midpoint of CD, and D correspond to 1/3, 2/3, 1
    # on the [-1,1] Chebyshev interval.
    for c in paths:
        for k, lo, hi in [(1, 157, 160), (2, 116, 119), (3, 143, 146)]:
            H = sample(k, 3)

            def chord(i, j, c=c, H=H):
                a = evaluate(c[index[i]], H)
                b = evaluate(c[index[j]], H)
                return isqrt(
                    sum((x - y) ** 2 for x, y in zip(a, b, strict=True))
                ) // 3 ** (len(H) - 1)

            m = max(chord(1409, 869), chord(1410, 535))
            assert (
                lo * R // 10000 < m - 2 * ERROR and m + 1 + 2 * ERROR < hi * R // 10000
            )
    print("R566 to R534 to R566 between C and D on every path.")


# Expand the auxiliary system once, so all three physical maps use
# the same certified trajectories for the vertices they keep in common.
EXCHANGES = [
    (567, 1496, 97, 100, [(922, 1496, 212, 213, 348), (567, 1496, 346, 918, 1489)]),
    (566, 1494, 123, 200, [(921, 1494, 212, 347, 566), (921, 1494, 347, 919, 1492)]),
]


def variants(Y, Z, plan, normals, active, base):
    maps = []
    for root, tip, size, eps, witnesses in EXCHANGES:
        before = base.copy()
        del before[tip]
        data = json.loads((here / f"open{root}.json").read_text())
        labels_in_patch = {v for v, _ in data["order"]}
        assert len(labels_in_patch) == size and 1490 in labels_in_patch
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, before, data, distance_scale=10**16
        )
        assert depth == 13 and index.keys() == set(range(1625)) - {tip}
        assert len(set(index.values())) == 1624
        assert all(index[v] == base[v] for v in range(85))
        assert len(active.intersection(index.values())) == 816
        assert not active.intersection(index[v] for v in labels_in_patch)
        assert mix.complete(index) == set(range(232, 617)) - {root}
        T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
        assert len(T) == 2238
        display(Y, plan, normals, T, active, index, f"open{root}-fit.json")
        maps.append((root, tip, index, T, eps, witnesses))
    return Y, Z, plan, normals, active, maps


def check_exchange(paths, root, tip, index, T, eps, witnesses):
    check_tubes(paths, T, radius_limit=R // 100, individual=True)
    assert links[root] - index.keys() == {tip}
    a, b = sorted(links[tip] - {root})
    assert {a, b} <= links[root]
    support = {root, a, b}
    for w in witnesses:
        support.update(labels(w) - {tip})
    balls = enclose(paths, index, support, eps)
    roots = third_balls(balls[root], [balls[a]], [balls[b]])
    assert roots is not None and len(roots) == 2
    for p, w in zip(roots, witnesses, strict=True):
        assert cuts(balls | {tip: p}, w)
    assert 212 in witnesses[0][2:]
    print(
        f"R565 complete. Open R{root}. Both roots excluded at {eps} millionths.",
        flush=True,
    )


def main():
    Y, Z, plan, normals, T, active, index = build()
    display(Y, plan, normals, T, active, index, "frontier-fit.json")
    Y, Z, plan, normals, active, maps = variants(Y, Z, plan, normals, active, index)
    nine = read("nine")
    with ProcessPoolExecutor(3) as pool:
        paths = list(
            pool.map(
                lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    assert len(paths) == 9
    check_tubes(paths, T, radius_limit=R // 100, individual=True)
    for row in maps:
        check_exchange(paths, *row)
    last(paths, index)
    folds(paths, index)
    print(
        len(mix.complete(index)),
        "stars,",
        len(index),
        "vertices,",
        len(T),
        "faces per fit. Single gaps",
        sorted([*MISSING, *(m[0] for m in maps)]),
    )


if __name__ == "__main__":
    main()
