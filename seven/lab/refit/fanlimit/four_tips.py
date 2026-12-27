"""Join the R657 repair to both distant repairs and verify the combined disk."""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import product
from math import isqrt

import double_pass as dp
import mix
import two_waves as prior
from ripple import (
    B,
    R,
    append_rows,
    display,
    exclude,
    here,
    links,
    reachable,
    read,
    separation,
    triangles,
)

TIPS = {1067, 1068}
CORNER = {246, 247, 401, 402, 403, 404, *range(653, 660), *range(1060, 1072)}
OPEN = {295, 483, 534, 535, 561, 562, 565, 582}


def build():
    Y, _, plan, _, _, active, base, p373, p371, p369, stages = dp.build()
    doc = json.loads((here.parents[1] / "corners" / "r657.json").read_text())
    assert {v for v, _ in doc["order"]} == CORNER
    Y, Z, plan, normals, active, index, depth = append_rows(
        Y, plan, active, base, doc, distance_scale=10**16
    )
    assert depth == 13 and index.keys() - base.keys() == TIPS
    assert mix.complete(index) == mix.complete(base) | {247, 403}
    assert set(range(232, 617)) - mix.complete(index) == OPEN
    assert len(active & set(index.values())) == 814
    assert len(index) == len(set(index.values())) == 1617
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(T) == 2224
    others = set(index) - set(p373) | {v for v in p373 if base[v] != p373[v]}
    assert len(others - TIPS) == 89 and (others - TIPS).isdisjoint(
        CORNER | set.union(*(links[v] for v in CORNER))
    )
    return Y, Z, plan, normals, T, active, index, base, p373, p371, p369, stages


def deductions(paths, index, base):
    # A tip is enough to select all 23 replacement positions. The
    # implications never use an edge to the other tip.
    old = CORNER - TIPS
    waves = {}
    for seed, allowance in [(1068, 1000), (1067, 500)]:
        margin = (2 * allowance + 2) * R // 10**6
        graph = {
            v: {
                w
                for w in links[v] & old
                if all(exclude(c[index[v]], c[base[w]], R, margin) for c in paths)
            }
            for v in old | {seed}
        }
        dist = reachable({seed}, graph)
        assert dist.keys() == old | {seed}
        assert all(
            exclude(c[index[v]], c[base[v]], 0, margin) for v in old for c in paths
        )
        waves[seed] = [
            sorted(v for v, h in dist.items() if h == i)
            for i in range(max(dist.values()) + 1)
        ]
    for v, m in [(246, 1332), (401, 373), (657, 1185), (1065, 2229)]:
        assert all(
            exclude(c[index[v]], c[base[v]], 0, m * R // 1000 + 2 * R // 10**6)
            for c in paths
        )
    print("Either tip forces the same 23 changes", waves, flush=True)
    return waves


def certify(paths, index, base, p373, p371, p369, stages, plan, Y, second=None):
    def add_corner(groups, previous):
        assert previous == base
        edits = {2: [CORNER]}
        if second:
            edits[15] = [second]
        owner, first = prior.add_levels(
            groups, base, index, paths, edits, marked=[(row, B) for row in Y]
        )
        if second:
            bank = groups[15]
            full = bank["variants"].pop()
            for omit in [{1481, 1483}, {1483}, {1481}, set()]:
                bank["variants"].append(
                    {k: v for k, v in full.items() if k not in omit}
                )
            assert bank["variants"][3].keys() == bank["variants"][4].keys()
            assert (bank["variants"][3][561], bank["variants"][4][561]) == (
                base[561],
                index[561],
            )
            bank["gains"] = [
                sorted(mix.complete(first | v) - mix.complete(first))
                for v in bank["variants"]
            ]
            assert bank["gains"][3:] == [
                [344, 560],
                [344, 560],
                [344, 560, 561],
                [344, 560, 562],
                [344, 560, 561, 562],
            ]
        group = groups[2]
        assert group["gains"] == [[], [404], [247, 403, 404]]
        # From the full corner remove either tip or both. These private
        # labels distinguish all but one pair of equal-domain levels.
        last = group["variants"].pop()
        for omit in [TIPS, {1067}, {1068}, set()]:
            group["variants"].append({k: v for k, v in last.items() if k not in omit})
        assert group["variants"][1].keys() == group["variants"][2].keys()
        assert (
            group["variants"][1][657] == base[657]
            and group["variants"][2][657] == index[657]
        )
        group["gains"] = [
            sorted(mix.complete(first | level) - mix.complete(first))
            for level in group["variants"]
        ]
        assert group["gains"] == [
            [],
            [404],
            [404],
            [247, 404],
            [403, 404],
            [247, 403, 404],
        ]
        # The old R254-off face meets the refitted R404 fan right at A.
        old = groups[4]["variants"][0]
        face = tuple(old[v] for v in (255, 679, 417))
        edge = tuple(index[v] for v in (404, 659))
        for c in paths:
            mix.piercing(c, edge + face, k=-999, m=1000, pad=3 * R // 1000)
        extra = [((2, i), (4, 0), edge, face) for i in range(2, 6)]
        return owner, first, index, extra

    waves = deductions(paths, index, base)
    doc = dp.certify(
        paths, base, p373, p371, p369, stages, plan, Y, extension=add_corner
    )
    counts = doc["counts"]
    if not second:
        assert (
            max(counts) == 377
            and counts[377] == 1
            and sum(counts.values()) == 488816640
        )
    for a, b, k in product(range(3, 6), range(1, 4), range(1, 6)):
        levels = [len(g["variants"]) - 1 for g in doc["groups"]]
        levels[8], levels[3], levels[16], levels[2] = a, 2 if b == 1 else 3, b, k
        assert all(
            levels[i] != u or levels[j] != v for (i, u), (j, v) in doc["conflicts"]
        )
    doc["corner"] = waves
    return doc


def bounds(paths, base, p373, p371, p369, stages):
    _, g, region, off = dp.bounds(paths, base, p373, p371, p369, stages)
    assert CORNER & region <= off[2]
    assert CORNER.isdisjoint(set.union(*(g[i] for i in OPEN)))
    # Three disjoint chords give a displacement sum for the full fit.
    # The corner touches none of their endpoints, so the preceding map
    # has the same slots. The other five tests still contribute separately.
    lengths = {483: (786, 1275, 6274), 562: (914, 1482, 3904), 582: (945, 1535, 10279)}
    assert sum(len(g[i]) for i in OPEN) == len(set.union(*(g[i] for i in OPEN)))
    total = len(OPEN) - len(lengths)
    for i, (a, b, units) in lengths.items():
        (tip,) = links[i] - base.keys()
        assert links[tip] == {a, b, i} and g[i] == {i, a, b}
        lo = min(separation(c[base[a]], c[base[b]])[0] for c in paths)
        assert lo - 2 * (R // 10**6) > isqrt(3 * R**2) + 1 + 2 * units * (R // 100000)
        total += 2 * units
    assert total == 40919
    print("Full fit requires total displacement above 0.40919.")
    print(
        "All choices require eight changes plus one per open R450, R467, R468 and R560."
    )
    return g, region, off


def main():
    Y, Z, plan, normals, T, active, index, base, p373, p371, p369, stages = build()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                mix.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    doc = certify(paths, index, base, p373, p371, p369, stages, plan, Y)
    bounds(paths, base, p373, p371, p369, stages)
    display(Y, plan, normals, T, active, index, "four-tips.json")
    file = here.parents[2] / "explore" / "tip-choices.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data
    print(
        "377 stars, 1,617 vertices, 2,224 faces on all nine paths. Open", sorted(OPEN)
    )


if __name__ == "__main__":
    main()
