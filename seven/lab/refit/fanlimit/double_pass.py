"""375 stars and two crossings between the first two marked poses."""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations, product
from math import isqrt

import last17
import mix
import return_fold as prev
import two_waves as prior
from carry import cross, dot, evaluate, norm2, sample, speed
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

NEAR469 = {287, 288, *range(468, 472), *range(761, 768), *range(1235, 1247)}
FAR469 = {296, 483, 484, *range(785, 789), 1273, 1274, 1275, 1277, 1278, 1279, 1280}
NEAR566 = {
    212,
    213,
    347,
    348,
    349,
    *range(565, 570),
    *range(918, 927),
    1489,
    *range(1491, 1505),
}
FAR566 = {595, 596, *range(967, 971), *range(1568, 1576)}
RIM409 = {1082, 1083}
PATCHES = {8: [FAR469, NEAR469], 16: [FAR566, NEAR566], 3: [RIM409]}


def build():
    Y, _, plan, _, _, active, base, p371, p369, stages = prev.build()
    index = base
    for i, patch, tip in [
        (469, NEAR469 | FAR469, 1240),
        (566, NEAR566 | FAR566 | RIM409, 1493),
    ]:
        doc = json.loads((here / f"r{i}.json").read_text())
        assert {v for v, _ in doc["order"]} == patch
        old = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, index, doc, distance_scale=10**16
        )
        assert depth == 13 and index.keys() - old.keys() == {tip}
        assert mix.complete(index) == mix.complete(old) | {i}
        assert len(active & set(index.values())) == 812
    sets = [NEAR469, FAR469, NEAR566, FAR566, RIM409]
    for a, b in combinations(sets, 2):
        assert not a & b and all(not links[v] & b for v in a)
    changed = {v for v in base if base[v] != index[v]}
    assert changed == set.union(*sets) - {1240, 1493}
    assert len(changed) == 87 and {v for v in changed if v < 232} == {212, 213}
    assert sum(232 <= v < 617 for v in changed) == 19
    assert all(
        any(
            sum((a - b) ** 2 for a, b in zip(y[base[v]], y[index[v]], strict=True))
            > (B // 100000) ** 2
            for y in Y
        )
        for v in changed
    )
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2220 and len(index) == len(set(index.values())) == 1615
    assert set(range(232, 617)) - mix.complete(index) == {
        247,
        295,
        403,
        483,
        534,
        535,
        561,
        562,
        565,
        582,
    }
    return Y, Z, plan, normals, T, active, index, base, p371, p369, stages


def crossings(paths, base, index):
    def sub(a, b):
        return tuple(x - y for x, y in zip(a, b, strict=True))

    # Restore only the two rim sites of the old R409 triangle.
    ids = (base[1082], base[1083], index[568], index[1499])
    for c in paths:

        def bars(k, m, r, c=c):
            h = sample(k, m)
            a, b, p, q = [
                tuple(x // m ** (len(h) - 1) for x in evaluate(c[i], h)) for i in ids
            ]
            u, v, w = sub(b, a), sub(q, p), sub(p, a)
            assert r < R // 100
            assert (
                max(norm2(u), norm2(v)) < (105 * R // 100) ** 2
                and norm2(w) < (195 * R // 100) ** 2
            )
            return u, v, w, cross(u, v)

        for frame in [0, 13, 14, 24, 35, 37, 40, 80, 120]:
            # Wider guarantees on three sample signs prove stability.
            r = (21 if frame in [0, 24, 40] else 1) * R // 10**6
            u, v, w, n = bars(frame - 60, 60, r)
            sign = -1 if frame in [14, 24, 35] else 1
            assert sign * dot(w, n) > 12 * r * R**2
            if frame == 40:
                diff = [
                    21531 * x - 32919 * y - 100000 * z
                    for x, y, z in zip(u, v, w, strict=True)
                ]
                assert norm2(diff) < (41 * R) ** 2
        # Strictly interior closest-point parameters on the entire first leg.
        subdivisions = 4
        m = 120 * subdivisions
        r = 21 * R // 10**6 + max((speed(c[i]) + m - 1) // m for i in ids)
        for j in range(40 * subdivisions):
            u, v, w, n = bars(2 * j + 1 - m, m, r)
            for direction in (v, u):
                p = dot(cross(w, direction), n)
                assert min(p, norm2(n) - p) > 32 * r * R**3
    print(
        "Old R409 rim edge meets new R568 edge inside frames (13,14) and (35,37) on all paths."
    )
    return ids


def chains(paths, base, index):
    for root, regions in [
        (469, [(NEAR469, 0, 4), (FAR469, 6, 7)]),
        (566, [(NEAR566, 0, 5), (FAR566, 9, 10), (RIM409, 11, 11)]),
    ]:
        d = reachable({root}, links)
        for region, lo, hi in regions:
            assert min(d[v] for v in region) == lo and max(d[v] for v in region) == hi
    for edge, face, old_edge, pad in [
        ((296, 786), (470, 1241, 1242), True, 30000),
        ((1241, 1242), (483, 786, 296), False, 30000),
        ((366, 596), (566, 1493, 1494), True, 3500),
        ((1493, 1494), (596, 969, 366), False, 3500),
    ]:
        assert edge in prior.r326.bars and tuple(sorted(face)) in prior.r326.faces
        a, b = (base, index) if old_edge else (index, base)
        for c in paths:
            mix.piercing(
                c, [a[i] for i in edge] + [b[i] for i in face], pad=pad * R // 10**6
            )
    for i, n in [
        (764, 1460),
        (1241, 1560),
        (1242, 1400),
        (212, 151),
        (213, 82),
        (566, 396),
        (596, 41),
    ]:
        assert all(
            exclude(c[index[i]], c[base[i]], 0, n * R // 1000 + 2 * R // 10**6)
            for c in paths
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

    near = forced(1493, NEAR566)
    far = forced(596, FAR566)
    assert list(map(len, near)) == [1, 3, 4, 8, 7, 9, 1, 1]
    assert list(map(len, far)) == [1, 5, 4, 2, 1, 1]
    print("R566 propagation", near, far, flush=True)
    return near + far


def bounds(paths, index, base, p371, p369, stages):
    rows, g, region, off = prev.bounds(paths, base, p371, p369, stages)
    assert (FAR469 | NEAR469) & (region - off[8]) <= g[469] | g[483] | g[468]
    assert (FAR566 | NEAR566 | RIM409) & region <= g[565] | g[566]
    for i in (483, 565):
        support, n = last17.single(paths, index, i, rows[i])
        assert support == g[i]
        print("Rechecked", i, "intervals", n, sorted(support))
    lo = min(separation(c[index[786]], c[index[1275]])[0] for c in paths)
    units = (lo - isqrt(3 * R**2) - 2 - 2 * (R // 10**6)) // (2 * (R // 100000))
    print("R483 chord forces a shift above", units, "/ 100000")
    assert units >= 6274
    print("New choices require 10 changes plus one per open R450, R467, R468 and R560.")

    return rows, g, region, off


def certify(paths, index, base, p371, p369, stages, plan, Y, extension=None):
    waves = chains(paths, base, index)
    old_pass = crossings(paths, base, index)
    groups, _, _ = mix.options(stages, paths)
    prior.extend(groups, p369, p371, paths)
    prior.add_levels(
        groups, p371, base, paths, {15: [prev.LOCAL], 4: [prev.FAR, prev.NEAR]}
    )
    owner, first = prior.add_levels(
        groups, base, index, paths, PATCHES, marked=[(row, B) for row in Y]
    )
    assert groups[8]["gains"] == [
        [],
        [467],
        [467],
        [467, 468],
        [467, 468],
        [467, 468, 469],
    ]
    assert groups[3]["gains"] == [[], [412], [409, 412], [409, 412]]
    assert groups[16]["gains"] == [[], [568], [568], [566, 568]]
    additional = []
    if extension:
        owner, first, index, additional = extension(groups, index)
    tri, choice = prior.face_versions(groups, owner, first, index, plan)
    clashes = prior.contacts(paths, p369, p371, groups, tri, choice)
    # Recheck inherited conflicts for the added levels.
    a, b, e, t = clashes[0]
    assert (a, b) == ((4, 1), (2, 0))
    for k in [2, 3]:
        clashes.append(((4, k), b, e, t))
    a, b, _, t = clashes[1]
    assert (a, b) == ((3, 2), (16, 0))
    edge = (index[409], index[1082])
    for c in paths:
        mix.piercing(c, edge + t)
    clashes.append(((3, 3), b, edge, t))
    clashes.append(((3, 2), (16, 3), old_pass[:2], old_pass[2:]))
    clashes.extend(additional)
    for a, b, e, t in clashes[5:]:
        assert len(set(e + t)) == len(e + t)
        for level, bar in [(a, e), (b, t)]:
            assert any(
                x == level and set(bar) <= set(f)
                for x, f in zip(choice, tri, strict=True)
            )

    def ok(a, b):
        return mix.compatible(a, b, forbidden=clashes)

    for stage469, (rim, stage566) in product([3, 4, 5], [(2, 1), (3, 2), (3, 3)]):
        pick = [len(g["variants"]) - 1 for g in groups]
        pick[8], pick[3], pick[16] = stage469, rim, stage566
        assert all(ok(a, b) for a, b in combinations(enumerate(pick), 2))
    counts = mix.distribution(groups, start=342, forbidden=clashes)
    print("Face versions", len(tri), flush=True)
    assert len(clashes) == 9 + len(additional)
    if not extension:
        assert len(tri) == 3628
        assert (
            max(counts) == 375
            and counts[375] == 1
            and sum(counts.values()) == 143769600
        )
    check_tubes(
        paths,
        tri,
        radius_limit=R // 100,
        individual=True,
        compatible=lambda i, j: ok(choice[i], choice[j]),
    )
    return {
        "groups": groups,
        "counts": counts,
        "waves": waves,
        "conflicts": [[a, b] for a, b, _, _ in clashes],
    }


def main():
    Y, Z, plan, normals, T, active, index, base, p371, p369, stages = build()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    doc = certify(paths, index, base, p371, p369, stages, plan, Y)
    bounds(paths, index, base, p371, p369, stages)
    display(Y, plan, normals, T, active, index, "double-pass.json")
    file = here.parents[2] / "explore" / "pass-choices.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data
    print(
        "R469 and R566 closed. 375 stars, 1,615 vertices, 2,220 faces on all nine paths."
    )


if __name__ == "__main__":
    main()
