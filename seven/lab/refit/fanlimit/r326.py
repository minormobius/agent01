"""A sixth-ring-only replacement for R326 and a sharp conditional repair radius."""

import gzip
import json
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations

import mix
from fans import D, bars, cover, faces
from last17 import check
from ripple import (
    B,
    R,
    append_rows,
    check_tubes,
    display,
    exclude,
    here,
    links,
    reachable,
    read,
    triangles,
)
from two_steps326 import two_steps

NEAR = {864, 865, 1401, 1402, 1404, 1405}
FAR = {763, 764, 1238, 1239, 1241}
REPLACED = NEAR | FAR
PATCH = REPLACED | {1403}


def build():
    Y, _, plan, _, _, active, stages = mix.assemble()
    base = stages[-1]
    data = json.loads((here / "r326.json").read_text())
    assert {v for v, _ in data["order"]} == PATCH
    Y, Z, plan, normals, active, index, depth = append_rows(
        Y, plan, active, base, data, distance_scale=10**16
    )
    assert depth == 13 and index.keys() - base.keys() == {1403}
    assert len(index) == len(set(index.values())) == 1609
    assert (
        mix.complete(index) == mix.complete(base) | {326}
        and len(mix.complete(index)) == 369
    )
    assert all(index[v] == slot for v, slot in base.items() if v not in REPLACED)
    assert len(active & set(index.values())) == 810
    disk = [t for t in triangles if set(t) <= index.keys()]
    assert len(disk) == 2208 and sum(326 in t for t in disk) == 7
    assert {tuple(sorted(e)) for t in disk for e in combinations(t, 2)} == {
        (v, w) for v in index for w in links[v] & index.keys() if v < w
    }
    T = [[index[v] for v in t] for t in disk]
    return Y, Z, plan, normals, T, active, index, stages


def radius(Y, base, index, paths, variable):
    dist = reachable({326}, links)
    assert {v for v in REPLACED if dist[v] <= 2} == NEAR
    assert {v for v in REPLACED if dist[v] == 11} == FAR
    assert [dist[v] for v in (862, 1400, 840)] == [3, 3, 8]
    # Limit the available labels before asking the full fan checker.
    inner = {
        40,
        69,
        72,
        105,
        116,
        117,
        120,
        193,
        198,
        199,
        287,
        316,
        317,
        325,
        326,
        468,
        469,
        470,
        516,
        517,
        530,
        531,
        532,
        533,
    }
    anchors = inner | {862, 1400, 840}
    assert not (anchors | {764}) & variable
    trees = json.loads(gzip.decompress((here / "circle326.json.gz").read_bytes()))
    for m, (tree, pad) in enumerate(zip(trees, [D // 10, 3 * D // 20], strict=True)):
        fixed = {
            i: (
                tuple(t * D // B for t in Y[m][base[i]]),
                3 + (pad if i == 764 else D // 100000),
            )
            for i in anchors | {764}
        }
        # Distances and the unmodified 368-star placement are shared
        # by the local rigidity test below.
        stats = Counter()
        cover(326, fixed, tree, stats)
        points = {i: (tuple(t * D // B for t in Y[m][base[i]]), 3) for i in base}
        two_steps(points, dist, fixed.keys(), m)
        print(
            "R764 displacement in hundredths above",
            100 * pad // D,
            "at",
            "AB"[m],
            dict(stats),
            flush=True,
        )
    # A stronger all-time conclusion for this particular choice of face.
    face = (326, 864, 1403)
    assert face in faces and (764, 1241) in bars
    slots = [base[764], base[1241]] + [index[v] for v in face]
    for c in paths:
        mix.piercing(c, slots, pad=R // 100)
        for v, pad in [(764, 70), (865, 170)]:
            assert exclude(c[index[v]], c[base[v]], 0, pad * R // 100 + 2 * R // 10**6)
    print("Old R764--R1241 pierces the new face on all paths with 0.01 perturbations.")


def certify(Y, stages, index, T, paths):
    base = stages[-1]
    groups, tri, choice = mix.verify_catalogue(paths, stages)
    variable = {v for group in groups for v in group["variants"][-1]}
    assert not variable & (PATCH | set().union(*(links[v] for v in PATCH)))
    # All superseded faces were fixed across the previous catalogue.
    old = {base[v] for v in REPLACED}
    kept = []
    for t, x in zip(tri, choice, strict=True):
        if old & set(t):
            assert x is None
        else:
            kept.append(t)
    fresh = {index[v] for v in PATCH}
    added = [t for t in T if set(t) & fresh]
    assert len(added) == 17 and len(tri) - len(kept) == 15
    # Old-old pairs were proved in verify_catalogue. Every new face must
    # clear every retained version of every face, plus all other new faces.
    check_tubes(
        paths,
        kept + added,
        radius_limit=R // 100,
        individual=True,
        compatible=lambda h, j: j >= len(kept),
    )
    counts = mix.distribution(groups)
    assert sum(counts.values()) == 4423680
    radius(Y, base, index, paths, variable)
    first = stages[0] | {v: index[v] for v in PATCH}
    check(paths, index, first, groups, mix.compatible, closed326=True)
    print(
        "R326 closes on all 4,423,680 fits. Largest fit has 369 stars, 1,609 vertices and 2,208 faces."
    )


def main():
    Y, Z, plan, normals, T, active, index, stages = build()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    certify(Y, stages, index, T, paths)
    display(Y, plan, normals, T, active, index, "r326.json")


if __name__ == "__main__":
    main()
