"""Close R468 and R450 independently on the moving 369-star sheet."""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations

import last17
import mix
import r326
from ripple import (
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

NEAR468 = {761, 762, 1235, 1236, 1237, 1238}
FAR468 = {1231, 1232}
NEAR450 = {732, 733, 1188, 1189, 1190, 1191}
FAR450 = {344, 560, 561, 562, 910, 911, 912, 913, 914, 1477, 1479, 1480, 1482, 1484}
REVISIONS = {8: [FAR468, NEAR468], 15: [FAR450], 20: [NEAR450]}


def build():
    Y, _, plan, _, _, active, base, stages = r326.build()
    index = base
    for i, patch in [(468, NEAR468 | FAR468), (450, NEAR450 | FAR450)]:
        data = json.loads((here / f"r{i}.json").read_text())
        assert {v for v, _ in data["order"]} == patch
        prior = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, prior, data, distance_scale=10**16
        )
        assert depth == 13
        assert mix.complete(index) == mix.complete(prior) | {i}
        assert index.keys() - prior.keys() == ({1237} if i == 468 else {1190})
        assert len(set(index.values()) & active) == 810
    assert r326.PATCH & (NEAR468 | FAR468 | NEAR450 | FAR450) == {1238}
    assert len(index) == len(set(index.values())) == 1611
    T = [[index[i] for i in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2212 and len(mix.complete(index)) == 371
    return Y, Z, plan, normals, T, active, index, base, stages


def extend(groups, base, index, paths):
    # Extend three old groups, leaving the other 18 unchanged. For newly
    # owned labels, include the original slot at every old level.
    # The two pieces of a wave share no unit edge. A far-only update
    # therefore keeps all local bar equations in place.
    variable = {v for group in groups for v in group["variants"][-1]}
    assert not variable & (r326.PATCH | set().union(*(links[v] for v in r326.PATCH)))
    for near, far in [(NEAR468, FAR468), (NEAR450, FAR450)]:
        assert not (near & far) and all(links[i].isdisjoint(far) for i in near)
    assert all(len(groups[k]["variants"]) == 2 for k in REVISIONS)
    owner, first = add_levels(groups, base, index, paths, REVISIONS)
    assert groups[8]["gains"] == [[], [467], [467], [467, 468]]
    assert groups[15]["gains"] == [[], [344], [344]]
    assert groups[20]["gains"] == [[], [452], [450, 452]]
    return owner, first


def add_levels(groups, base, index, paths, revisions, marked=()):
    for k, steps in revisions.items():
        variants = groups[k]["variants"]
        added = set.union(*steps) - variants[-1].keys()
        for v in variants:
            v.update({j: base[j] for j in added if j in base})
        for step in steps:
            variants.append(variants[-1] | {j: index[j] for j in step})
    owner = {}
    first = base.copy()
    for k, group in enumerate(groups):
        variants = group["variants"]
        for i, slot in variants[-1].items():
            assert i not in owner and slot == index[i]
            owner[i] = k
            first.pop(i, None)
        first.update(variants[0])
        for a, b in combinations(variants, 2):
            assert a.keys() <= b.keys()
            # A differing domain or a strict displacement distinguishes levels.
            assert a.keys() != b.keys() or any(
                a[i] != b[i]
                and (
                    all(exclude(c[a[i]], c[b[i]], 0, R // 1000) for c in paths)
                    or any(
                        sum((x - y) ** 2 for x, y in zip(Y[a[i]], Y[b[i]], strict=True))
                        > (r // 100000) ** 2
                        for Y, r in marked
                    )
                )
                for i in a
            )
    assert mix.complete(first) == mix.complete(base) - {
        i for group in groups for i in group["gains"][-1]
    }
    assert len(mix.complete(first)) == 342
    for group in groups:
        group["gains"] = [
            sorted(mix.complete(first | v) - mix.complete(first))
            for v in group["variants"]
        ]
    for v in range(232, 617):
        assert len({owner[i] for i in (links[v] & index.keys()) - first.keys()}) <= 1
    return owner, first


def enumerate_faces(groups, owner, index, plan):
    edges = {tuple(sorted((v, w))) for v, parents in plan for w in parents}
    tri, choice = [], []
    for t in triangles:
        if not set(t) <= index.keys():
            continue
        touched = {owner[i] for i in t if i in owner}
        assert len(touched) <= 1
        k = next(iter(touched), None)
        for level, variant in enumerate([{}] if k is None else groups[k]["variants"]):
            if any(i in owner and i not in variant for i in t):
                continue
            f = [variant.get(i, index[i]) for i in t]
            for a, b in combinations(f, 2):
                assert max(a, b) < 85 or tuple(sorted((a, b))) in edges
            tri.append(f)
            choice.append(None if k is None else (k, level))
    # No retained unit edge can lose both incident faces. In this disk
    # the only labels that can disappear are private sixth-ring vertices.
    for group in groups:
        for v in group["variants"]:
            assert all(i >= 1002 for i in group["variants"][-1].keys() - v.keys())
    return tri, choice


def contacts(paths, base, index, groups, tri, choice):
    # R468 with the two old remote positions restored. This is a
    # within-group test, so also check the two disk faces directly.
    a = (468, 1237)
    b = (466, 758, 1231)
    assert a in r326.bars
    assert all(tuple(sorted(t)) in r326.faces for t in [(468, 1237, 762), b])
    d = reachable({468}, links)
    assert {d[i] for i in FAR468} == {4} and max(d[i] for i in NEAR468) == 2
    d = reachable({450}, links)
    assert {d[i] for i in FAR450 if i < 617} == {10}
    assert {d[i] for i in FAR450 if i >= 617} == {11} and max(
        d[i] for i in NEAR450
    ) == 2
    for c in paths:
        mix.piercing(c, [index[i] for i in a] + [base[i] for i in b], pad=R // 50)
        for v, threshold in [(1231, 180), (1232, 180), (1189, 1320), (560, 44)]:
            assert exclude(
                c[index[v]], c[base[v]], 0, threshold * R // 1000 + 2 * R // 10**6
            )
    # New level at R452 closes R450. It needs the far refit at R344.
    face = tuple(index[i] for i in (450, 1189, 1190))
    clashes = list(mix.blocks)
    for level, edge in enumerate([(344, 561), (127, 560)]):
        variant = groups[15]["variants"][level]
        e = tuple(variant.get(i, base[i]) for i in edge)
        clashes.append(((15, level), (20, 2), e, face))
    for a, b, e, t in clashes:
        assert a[0] != b[0] and len(set(e + t)) == 5
        assert any(
            x == a and set(e) <= set(f) for f, x in zip(tri, choice, strict=True)
        )
        assert any(
            x == b and set(t) == set(f) for f, x in zip(tri, choice, strict=True)
        )
        for c in paths:
            mix.piercing(c, e + t, pad=R // 200 if b == (20, 2) else 0)
    return clashes


def propagation(paths, base, index):
    # At a fixed time restrict each remote vertex to one of two small balls.
    # A new-old pair cannot realize a unit edge, even with both path errors.
    waves = []
    margin = 2002 * R // 10**6
    for seed, region, sizes in [
        (1231, FAR468, [1, 1]),
        (560, FAR450, [1, 4, 3, 3, 2, 1]),
    ]:
        graph = {
            i: {
                j
                for j in links[i] & region
                if all(exclude(c[index[i]], c[base[j]], R, margin) for c in paths)
            }
            for i in region
        }
        dist = reachable({seed}, graph)
        assert dist.keys() == region
        groups = [
            sorted(v for v, d in dist.items() if d == k)
            for k in range(max(dist.values()) + 1)
        ]
        assert list(map(len, groups)) == sizes
        assert all(
            exclude(c[index[i]], c[base[i]], 0, margin) for i in region for c in paths
        )
        print("Forced from", seed, groups)
        waves.append(groups)
    return waves


def face_versions(groups, owner, first, index, plan):
    # Each edge and each face involves at most one varying group.
    # Hence checking the minimum and single-group extensions covers all.
    for i, j in r326.bars:
        if i in index and j in index and i in owner and j in owner:
            assert owner[i] == owner[j]
    for g in groups:
        for variant in g["variants"]:
            labels = first.keys() | variant.keys()
            assert {
                tuple(sorted(e))
                for t in triangles
                if labels.issuperset(t)
                for e in combinations(t, 2)
            } == {(i, j) for i in labels for j in links[i] & labels if i < j}
    return enumerate_faces(groups, owner, index, plan)


def certify(paths, base, index, stages, plan):
    groups, _, _ = mix.options(stages, paths)
    owner, first = extend(groups, base, index, paths)
    tri, choice = face_versions(groups, owner, first, index, plan)
    clashes = contacts(paths, base, index, groups, tri, choice)

    def ok(a, b):
        return mix.compatible(a, b, forbidden=clashes)

    assert all(
        ok((i, len(groups[i]["variants"]) - 1), (j, len(groups[j]["variants"]) - 1))
        for i, j in combinations(range(len(groups)), 2)
    )
    print("Face versions", len(tri), flush=True)
    check_tubes(
        paths,
        tri,
        radius_limit=R // 100,
        individual=True,
        compatible=lambda h, j: ok(choice[h], choice[j]),
    )
    counts = mix.distribution(groups, start=342, forbidden=clashes)
    assert max(counts) == 371 and counts[371] == 1 and sum(counts.values()) == 15482880
    return {
        "groups": groups,
        "conflicts": [[a, b] for a, b, _, _ in clashes],
        "counts": counts,
        "waves": propagation(paths, base, index),
    }


def displacement(paths, base, index, stages):
    # Use the earlier 16-site proof on the selected old levels. A changed
    # support must be re-proved, or discarded when its parent closes.
    groups, _, _ = mix.options(stages, paths)
    first = stages[0] | {i: base[i] for i in r326.PATCH}
    rows, g, (region, only_off) = last17.check(
        paths, base, first, groups, mix.compatible, closed326=True
    )
    # These replacements are used only with the indicated earlier group
    # switched on. Its off-only supports never participate in that case.
    assert (region - only_off[8]).isdisjoint(FAR468)
    assert (region - only_off[8]) & NEAR468 <= g[468]
    assert (region - only_off[15]) & NEAR450 <= g[450]
    assert (region - only_off[15]) & FAR450 <= g[560] | g[561] | g[562]
    for i in [560, 561, 562]:
        s, n = last17.single(paths, index, i, rows[i])
        assert s == g[i]
        print("Rechecked", i, "intervals", n, sorted(s))
    # A lower bound for the new R562 chord, in addition to the old two levels.
    from math import isqrt

    assert all(
        separation(c[index[914]], c[index[1482]])[0]
        > isqrt(3 * R**2) + 1 + 2 * (4897 * R // 100000 + R // 10**6)
        for c in paths
    )
    print("All choices require 14 changes plus one for each open R450, R467 and R468.")
    return rows, g, region, only_off


def main():
    Y, Z, plan, normals, T, active, index, base, stages = build()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    doc = certify(paths, base, index, stages, plan)
    displacement(paths, base, index, stages)
    display(Y, plan, normals, T, active, index, "two-waves.json")
    file = here.parents[2] / "explore" / "wave-choices.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data
    print(
        "R468 and R450 closed. 371 stars, 1,611 vertices, 2,212 faces on all nine paths."
    )


if __name__ == "__main__":
    main()
