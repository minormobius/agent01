"""Assemble 21 independently selectable patches subject to three exclusions."""

import json
import sys
from collections import Counter
from itertools import combinations, product
from ripple import (
    joined,
    here,
    apply,
    append_rows,
    links,
    triangles,
    R,
    speed,
    sample,
    evaluate,
    orientation,
    exclude,
    display,
    read,
    polynomial,
    make,
    verify,
    check_tubes,
)
from carry import bound
from last17 import check


def complete(index):
    return {v for v in range(232, 617) if links[v] <= index.keys()}


def assemble():
    Y, _, plan, _, _, active, index, _ = joined()
    for stage, label in [(338, "ripple"), (339, "lever"), (341, "twins")]:
        data = json.loads((here / (label + ".json")).read_text())
        Y, _, plan, _, _, active, index = apply(
            Y, plan, active, index, data, stage=stage
        )
    stages = [index]
    for stage, size, count, moving in [
        (362, 1602, 2194, 799),
        (367, 1607, 2204, 808),
        (368, 1608, 2206, 809),
    ]:
        data = json.loads((here / f"blocks{stage}.json").read_text())
        base = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, base, data, distance_scale=10**16
        )
        assert depth == 13
        assert all(v >= 232 for v, _ in data["order"])
        assert len(set(index.values())) == len(index) == size
        assert base.keys() <= index.keys() and complete(base) < complete(index)
        assert (
            len(complete(index)) == stage
            and len(active & set(index.values())) == moving
        )
        faces = [t for t in triangles if set(t) <= index.keys()]
        assert len(faces) == count
        assert {tuple(sorted(e)) for t in faces for e in combinations(t, 2)} == {
            (v, w) for v in index for w in links[v] & index.keys() if v < w
        }
        T = [[index[v] for v in t] for t in faces]
        stages.append(index)
        print("sites", size, "faces", count, "stars", stage, flush=True)
    return Y, Z, plan, normals, T, active, stages


def components(V, edges):
    V = set(V)
    while V:
        g = {min(V)}
        while extra := (V & set().union(*(edges[i] for i in g))) - g:
            g |= extra
        V -= g
        yield g


def options(stages, paths):
    base, final = stages[0], stages[-1]
    # Four common, affinely independent labels rule out rigid congruence.
    assert all(base[i] == i for i in range(4))
    for c in paths:
        anchors = [
            (tuple(x[0] for x in c[v]), bound([[0] + p[1:] for p in c[v]]) + R // 10**6)
            for v in range(4)
        ]
        assert orientation(*anchors) == -1
    changed = {v for v in final if final[v] != base.get(v)}
    assert all(m[v] == base[v] for m in stages for v in final.keys() - changed)
    pieces = list(components(changed, links))
    owner = {v: i for i, g in enumerate(pieces) for v in g}
    groups = []
    for g in pieces:
        variants = []
        for m in stages:
            patch = {v: m[v] for v in sorted(g) if v in m}
            if not variants or patch != variants[-1]:
                variants.append(patch)
        gains = [sorted(complete(base | v) - complete(base)) for v in variants]
        print(len(groups), gains, flush=True)
        for a, b in combinations(variants, 2):
            # Distinguish even after restriction to the common 341-star sheet.
            assert any(
                a[v] != b[v]
                and all(exclude(c[a[v]], c[b[v]], 0, R // 20) for c in paths)
                for v in sorted(g & base.keys())
            )
        groups.append({"variants": variants, "gains": gains})
    assert Counter(len(g["variants"]) for g in groups) == {2: 18, 3: 2, 4: 1}
    # Each star's previously missing sites can belong to at most one patch.
    for i in range(232, 617):
        assert len({owner[v] for v in (links[i] & final.keys()) - base.keys()}) <= 1
    tri = []
    choice = []
    for t in triangles:
        if not set(t) <= final.keys():
            continue
        colors = {owner[i] for i in t if i in owner}
        if not colors:
            tri.append([base[i] for i in t])
            choice.append(None)
            continue
        (j,) = colors
        for l, variant in enumerate(groups[j]["variants"]):
            if all(v not in owner or v in variant for v in t):
                tri.append([variant[v] if v in owner else base[v] for v in t])
                choice.append((j, l))
    return groups, tri, choice


# Each witness gives an edge on the first face and the opposing face.
# Entries are calculation slots, independent of relabeling in the viewer.
blocks = [
    ((4, 1), (2, 0), (2100, 2092), (405, 1011, 1012)),
    ((3, 2), (16, 0), (2108, 2113), (568, 909, 569)),
    ((5, 1), (6, 0), (2121, 2138), (442, 1074, 1075)),
]


def piercing(c, ids, k=0, m=1, *, pad=0):
    h = sample(k, m)
    b = [
        (
            tuple(x // m ** (len(h) - 1) for x in evaluate(c[i], h)),
            pad + R // 10**6 + 2 + (speed(c[i]) + m - 1) // m,
        )
        for i in ids
    ]
    try:
        signs = {
            (-1) ** d * (1 if d < 2 else -1) * orientation(*(b[:d] + b[d + 1 :]))
            for d in range(5)
        }
    except AssertionError:
        assert m < 4096
        piercing(c, ids, 2 * k - 1, 2 * m, pad=pad)
        piercing(c, ids, 2 * k + 1, 2 * m, pad=pad)
    else:
        assert len(signs) == 1


def compatible(a, b, *, forbidden=blocks):
    if a is None or b is None or a == b:
        return True
    return a[0] != b[0] and all({a, b} != {p, q} for p, q, _, _ in forbidden)


def distribution(groups, *, start=341, forbidden=blocks):
    # Convolve the independent components of the conflict graph.
    edges = [set() for g in groups]
    for (i, _), (j, _), _, _ in forbidden:
        edges[i].add(j)
        edges[j].add(i)
    result = Counter({start: 1})
    for comp in components(range(len(groups)), edges):
        indices = sorted(comp)
        factor = Counter()
        for levels in product(*(range(len(groups[i]["variants"])) for i in indices)):
            selections = list(zip(indices, levels))
            if all(
                compatible(a, b, forbidden=forbidden)
                for a, b in combinations(selections, 2)
            ):
                factor[sum(len(groups[i]["gains"][k]) for i, k in selections)] += 1
        next_counts = Counter()
        for a, u in result.items():
            for b, v in factor.items():
                next_counts[a + b] += u * v
        result = next_counts
    if start == 341:
        assert (
            min(result) == 341
            and max(result) == 368
            and sum(result.values()) == 4423680
        )
    print("Star counts", sorted(result.items()))
    return dict(sorted(result.items()))


def lift(args):
    nine, row, Y, Z, plan, normals, active = args
    p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
    c = make(p, Z, plan, normals)
    error = verify(
        c, Y, Z, normals, plan, speed_limit=70, error_limit=10**12, edge_bounds=True
    )
    assert error < 262 * 10**9
    print("Path error in units of 1e-18", error, flush=True)
    return c


def verify_catalogue(paths, stages):
    assert len(paths) == 9
    groups, tri, choice = options(stages, paths)
    for a, b, e, t in blocks:
        assert a[0] != b[0]
        assert any(x == a and set(e) <= set(f) for f, x in zip(tri, choice))
        assert any(x == b and set(t) == set(f) for f, x in zip(tri, choice))
        assert len(set(e + t)) == 5
        for c in paths:
            piercing(c, e + t)
    for stage in stages:
        selected = []
        for i, group in enumerate(groups):
            v = group["variants"]
            patch = {k: stage[k] for k in v[-1] if k in stage}
            selected.append((i, v.index(patch)))
        assert all(compatible(a, b) for a, b in combinations(selected, 2))
    check_tubes(
        paths,
        tri,
        radius_limit=R // 100,
        individual=True,
        compatible=lambda h, j: compatible(choice[h], choice[j]),
    )

    return groups, tri, choice


def main():
    from concurrent.futures import ProcessPoolExecutor

    Y, Z, plan, normals, T, active, stages = assemble()
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(
                lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    groups, _, _ = verify_catalogue(paths, stages)
    check(paths, stages[-1], stages[0], groups, compatible)
    doc = {
        "groups": groups,
        "conflicts": [[a, b] for a, b, _, _ in blocks],
        "counts": distribution(groups),
    }
    display(Y, plan, normals, T, active, stages[-1], "mix.json")
    file = here.parents[2] / "explore" / "catalogue.json"
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data


if __name__ == "__main__":
    main()
