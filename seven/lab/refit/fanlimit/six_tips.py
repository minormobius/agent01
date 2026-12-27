"""R561 and R562 join the four other tips. Check all nine paths."""

import json
import sys
from concurrent.futures import ProcessPoolExecutor

import four_tips as ft
import mix
from carry import bound
from ripple import (
    R,
    append_rows,
    display,
    exclude,
    here,
    links,
    reachable,
    read,
    triangles,
)

TIPS = {1481, 1483}
PATCH = {344, 345, *range(560, 564), *range(910, 917), *range(1476, 1488)}
OPEN = ft.OPEN - {561, 562}


def build():
    Y, _, plan, _, _, active, p377, base, p373, p371, p369, stages = ft.build()
    doc = json.loads((here.parents[1] / "corners" / "r561.json").read_text())
    assert {v for v, _ in doc["order"]} == PATCH
    Y, Z, plan, normals, active, index, depth = append_rows(
        Y, plan, active, p377, doc, distance_scale=10**16
    )
    assert depth == 13 and index.keys() - p377.keys() == TIPS
    assert mix.complete(index) == mix.complete(p377) | {561, 562}
    assert set(range(232, 617)) - mix.complete(index) == OPEN
    assert not {index[v] for v in PATCH} & active
    assert len(active & set(index.values())) == 814
    assert len(index) == len(set(index.values())) == 1619
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2228
    others = {v for v in p377 if p377[v] != p373.get(v)}
    assert len(others) == 114 and others.isdisjoint(
        PATCH | set.union(*(links[v] for v in PATCH))
    )
    return Y, Z, plan, normals, T, active, index, p377, base, p373, p371, p369, stages


def deductions(paths, index, p377):
    waves = {}
    old = PATCH - TIPS
    for radius in [1000, 100]:
        margin = (2 * radius + 2) * R // 10**6
        graph = {
            v: {
                w
                for w in links[v] & old
                if all(exclude(c[index[v]], c[p377[w]], R, margin) for c in paths)
            }
            for v in PATCH
        }
        for seed in sorted(TIPS):
            d = reachable({seed}, graph)
            assert old - d.keys() == ({560} if radius == 1000 else set())
            if radius == 100:
                waves[seed] = [
                    sorted(v for v, h in d.items() if h == i)
                    for i in range(max(d.values()) + 1)
                ]
        assert all(
            exclude(c[index[v]], c[p377[v]], 0, margin)
            for v in old - ({560} if radius == 1000 else set())
            for c in paths
        )
    for i, n in [(344, 1102), (561, 1047), (562, 676), (913, 1652)]:
        assert all(
            exclude(c[index[i]], c[p377[i]], 0, n * R // 1000 + 2 * R // 10**6)
            for c in paths
        )
    print("Either tip forces the same 23 R561 changes", waves, flush=True)
    return waves


def certify(paths, index, p377, base, p373, p371, p369, stages, plan, Y):
    # The rows return to their marked positions, but a parent may move
    # between marks. Bound the full diameter of each trajectory using
    # nonconstant Chebyshev coefficients and the two lift errors.
    for c in paths:
        for v in PATCH:
            nonconstant = [a[1:] for a in c[index[v]]]
            assert 2 * bound(nonconstant) + 2 * 262 * 10**9 < R // 10**6
    print("Each of the 25 R561 repair trajectories has diameter below 0.000001.")
    waves = deductions(paths, index, p377)
    doc = ft.certify(
        paths, index, base, p373, p371, p369, stages, plan, Y, second=PATCH
    )
    counts = doc["counts"]
    assert (
        max(counts) == 379 and counts[379] == 1 and sum(counts.values()) == 1075396608
    )
    # The two pairs of tips sharing a repair each have four settings.
    for mask in range(64):
        levels = [len(g["variants"]) - 1 for g in doc["groups"]]
        levels[2] = 2 + (mask & 3)
        levels[8] = 5 if mask & 4 else 3
        levels[3], levels[16] = (3, 3) if mask & 8 else (2, 1)
        levels[15] = 4 + (mask >> 4)
        assert all(
            levels[i] != u or levels[j] != v for (i, u), (j, v) in doc["conflicts"]
        )
    doc["bank"] = waves
    return doc


def bounds(paths, base, p373, p371, p369, stages):
    g, region, off = ft.bounds(paths, base, p373, p371, p369, stages)
    assert PATCH & (region - off[15]) <= g[560] | g[561] | g[562]
    assert PATCH.isdisjoint(set.union(*(g[i] for i in OPEN)))
    # R483 and R582 still have both chord bounds of the preceding check.
    assert 2 * (6274 + 10279) + len(OPEN) - 2 == 33110
    print("Six changes required. Total displacement above 0.33110 on the full fit.")


def main():
    Y, Z, plan, normals, T, active, index, p377, base, p373, p371, p369, stages = (
        build()
    )
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    doc = certify(paths, index, p377, base, p373, p371, p369, stages, plan, Y)
    bounds(paths, base, p373, p371, p369, stages)
    display(Y, plan, normals, T, active, index, "six-tips.json")
    file = here.parents[2] / "explore" / "six-choices.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data
    print(
        "379 stars, 1,619 vertices, 2,228 faces on all nine paths. Open", sorted(OPEN)
    )


if __name__ == "__main__":
    main()
