"""Two further closures from the 371-star fit, reaching 373 stars on nine paths."""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations, product
from math import isqrt

import last17
import mix
import two_waves as prior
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
    separation,
    triangles,
)

LOCAL = {
    343,
    344,
    559,
    560,
    561,
    908,
    909,
    910,
    911,
    912,
    913,
    1472,
    1473,
    1474,
    1475,
    1476,
    1477,
    1478,
    1479,
    1480,
    1482,
}
NEAR = {675, 676, 1095, 1096, 1097, 1098, 1099}
FAR = {
    258,
    421,
    422,
    685,
    686,
    687,
    688,
    1112,
    1113,
    1114,
    1115,
    1116,
    1117,
    1118,
    1119,
}


def build():
    Y, _, plan, _, _, active, base, old, stages = prior.build()
    index = base
    for i, patch, tip, changing in [
        (560, LOCAL, 1478, 810),
        (415, NEAR | FAR, 1097, 811),
    ]:
        doc = json.loads((here / f"r{i}.json").read_text())
        assert {v for v, _ in doc["order"]} == patch
        prior_map = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, index, doc, distance_scale=10**16
        )
        assert depth == 13 and index.keys() - prior_map.keys() == {tip}
        assert mix.complete(index) == mix.complete(prior_map) | {i}
        assert len(active & set(index.values())) == changing
    assert len(index) == len(set(index.values())) == 1613
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2216 and len(mix.complete(index)) == 373
    for a, b in combinations([LOCAL, NEAR, FAR], 2):
        assert not a & b and all(not links[v] & b for v in a)
    assert not {index[v] for v in LOCAL} & active
    changed = {v for v in base if index[v] != base[v]}
    assert changed == (LOCAL | NEAR | FAR) - {1478, 1097}
    assert len(changed) == 41 and {v for v in changed if v < 617} == {
        258,
        343,
        344,
        421,
        422,
        559,
        560,
        561,
    }
    # Every claimed replacement differs already at some mark, before
    # allowing the two marked corrections of less than 10^-33 each.
    assert all(
        any(
            sum((a - b) ** 2 for a, b in zip(y[base[v]], y[index[v]], strict=True))
            > (B // 1000) ** 2
            for y in Y
        )
        for v in changed
    )
    assert set(range(232, 617)) - mix.complete(index) == {
        247,
        295,
        403,
        469,
        483,
        534,
        535,
        561,
        562,
        565,
        566,
        582,
    }
    return Y, Z, plan, normals, T, active, index, base, old, stages


def chains(paths, base, index):
    d = reachable({560}, links)
    assert max(d[i] for i in LOCAL) == 4
    d = reachable({415}, links)
    assert max(d[i] for i in NEAR) == 2
    assert min(d[i] for i in FAR) == 5 and max(d[i] for i in FAR) == 7
    assert d[421] == d[258] == 5
    # The old R421 fan and a new edge on the opposite side of the fold.
    assert (415, 1098) in prior.r326.bars
    for t, pad in [((94, 421, 258), 50), ((94, 257, 421), 5)]:
        assert tuple(sorted(t)) in prior.r326.faces
        for c in paths:
            mix.piercing(
                c, [index[415], index[1098]] + [base[v] for v in t], pad=pad * R // 1000
            )
    margin = 2002 * R // 10**6

    def forced(seed, region):
        old = region & base.keys()
        graph = {
            v: {
                w
                for w in links[v] & old
                if all(exclude(c[index[v]], c[base[w]], R, margin) for c in paths)
            }
            for v in region
        }
        dist = reachable({seed}, graph)
        assert dist.keys() == region
        assert all(
            exclude(c[index[v]], c[base[v]], 0, margin) for v in old for c in paths
        )
        return [
            sorted(v for v, k in dist.items() if k == h)
            for h in range(max(dist.values()) + 1)
        ]

    short = forced(1478, LOCAL)
    long = forced(1097, {1097, 1098}) + forced(421, FAR)
    assert list(map(len, short)) == [1, 3, 4, 5, 5, 2, 1]
    assert list(map(len, long)) == [1, 1, 1, 5, 4, 3, 1, 1]
    for i, n in [(1477, 957), (560, 231), (1098, 450), (421, 393), (686, 745)]:
        assert all(
            exclude(c[index[i]], c[base[i]], 0, n * R // 1000 + 2 * R // 10**6)
            for c in paths
        )
    print("Chains", short, long, flush=True)
    return [short, long]


def bounds(paths, index, base, old, stages):
    rows, g, region, off = prior.displacement(paths, old, base, stages)
    # Level 3 at R344 extends level 2. The off-only exclusions are unused.
    assert LOCAL & (region - off[15]) <= g[560] | g[561] | g[562]
    # R254 implies R404. R415's support can be dropped for either
    # of the two new levels, even when only the remote side changed.
    assert (NEAR | FAR) & (region - off[4]) <= g[415]
    for i in [561, 562]:
        support, n = last17.single(paths, index, i, rows[i])
        assert support == g[i]
        print("Rechecked", i, "intervals", n, sorted(support))
    lo = min(separation(c[index[914]], c[index[1482]])[0] for c in paths)
    units = (lo - isqrt(3 * R**2) - 2 - 2 * (R // 10**6)) // (2 * (R // 100000))
    assert units >= 3904
    print("R562 chord forces a shift above", units, "/ 100000")
    print("All choices require 12 changes plus one per open R450, R467, R468 and R560.")
    return rows, g, region, off


def certify(paths, index, base, old, stages, plan):
    waves = chains(paths, base, index)
    groups, _, _ = mix.options(stages, paths)
    prior.extend(groups, old, base, paths)
    owner, first = prior.add_levels(
        groups, base, index, paths, {15: [LOCAL], 4: [FAR, NEAR]}
    )
    assert groups[4]["gains"] == [[], [254], [254], [254, 415]]
    assert groups[15]["gains"] == [[], [344], [344], [344, 560]]
    tri, choice = prior.face_versions(groups, owner, first, index, plan)
    clashes = prior.contacts(paths, old, base, groups, tri, choice)
    # The two extra R254 levels inherit the same edge and hence
    # exactly the same exclusion against the off level at R404.
    a, b, e, t = clashes[0]
    assert (a, b) == ((4, 1), (2, 0))
    for k in [2, 3]:
        assert any(
            x == (4, k) and set(e) <= set(f) for x, f in zip(choice, tri, strict=True)
        )
        clashes.append(((4, k), b, e, t))

    def ok(a, b):
        return mix.compatible(a, b, forbidden=clashes)

    high = [len(g["variants"]) - 1 for g in groups]
    for l, m in product((2, 3), (1, 2, 3)):
        pick = high.copy()
        pick[15], pick[4] = l, m
        assert all(ok(a, b) for a, b in combinations(enumerate(pick), 2))
    print("Face versions", len(tri), flush=True)
    counts = mix.distribution(groups, start=342, forbidden=clashes)
    assert max(counts) == 373 and counts[373] == 1 and sum(counts.values()) == 36864000
    check_tubes(
        paths,
        tri,
        radius_limit=R // 100,
        individual=True,
        compatible=lambda a, b: ok(choice[a], choice[b]),
    )
    return {
        "groups": groups,
        "counts": counts,
        "waves": waves,
        "conflicts": [[a, b] for a, b, _, _ in clashes],
    }


def main():
    Y, Z, plan, normals, T, active, index, base, old, stages = build()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    doc = certify(paths, index, base, old, stages, plan)
    bounds(paths, index, base, old, stages)
    display(Y, plan, normals, T, active, index, "return-fold.json")
    file = here.parents[2] / "explore" / "return-choices.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data
    print(
        "R560 and R415 closed. 373 stars, 1,613 vertices, 2,216 faces on all nine paths."
    )


if __name__ == "__main__":
    main()
