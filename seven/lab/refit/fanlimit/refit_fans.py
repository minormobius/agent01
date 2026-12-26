"""Change the fifth ring and attach all six previously excluded fans."""

import json, sys
from itertools import combinations
from fans import here, links, triangles, norm2, sub, shape
from rim import patch
from collar import B, weights, gauges, determinant
from carry import read, polynomial, make, verify
from tube import check_tubes

roots = (352, 327, 276, 346, 287, 303)


def attach():
    Y, _, _, old, active, _, _ = patch()
    plan = [(v, p) for v, p in old if v < 617]
    assert all(max(p) < 617 for v, p in plan)
    data = json.loads((here / "escape.json").read_text())
    order = data["order"]
    ids = [v for v, p in order]
    replaced = set(ids) & set(range(617))
    assert (
        len(ids) == len(set(ids)) == 983
        and len(replaced) == 38
        and min(replaced) >= 232
    )
    assert set(ids) - replaced >= {k for i in roots for k in shape(i)[:3]}
    present = set(range(617)) - replaced
    index = {i: i for i in present}
    for slot, (v, pp) in enumerate(order, 617):
        assert (
            len(set(pp)) == len(pp)
            and len(pp) in (2, 3)
            and set(pp) == links[v] & present
        ), (v, pp, links[v] & present)
        index[v] = slot
        plan.append((index[v], [index[k] for k in pp]))
        present.add(v)
    Y = [y[:617] + pts for y, pts in zip(Y, data["marks"], strict=True)]
    assert all(len(y) == 617 + len(ids) for y in Y)
    Z = [
        [[sum(t * x for t, x in zip(w, c)) for c in zip(*pts)] for pts in zip(*Y)]
        for w in weights
    ]
    normals = gauges(plan, Z[0])
    depth = [0] * len(Y[0])
    for v, pp in plan:
        depth[v] = 1 + max(depth[p] for p in pp)
        for y in Y:
            assert len(y[v]) == 3 and all(
                type(x) is int and abs(x) < 7 * B for x in y[v]
            )
            rows = [sub(y[v], y[p]) for p in pp]
            assert all(abs(norm2(r) - B * B) * 10**76 < B * B for r in rows)
            m = rows + normals[v]
            assert sum(map(norm2, m)) < 4 * B * B and abs(determinant(m)) * 50 > B**3
    assert max(depth) <= 11
    assert set(range(1002)) <= present
    assert len({i for i in range(232, 617) if links[i] <= present}) == 324
    assert (
        sum(
            min(norm2(sub(y[i], y[index[i]])) for y in Y) * 10**10 > B * B
            for i in replaced
        )
        >= 37
    )
    # Exact agreement at the marks follows inductively for rows with agreeing parents.
    changing = active & set(range(85))
    for v, pp in plan:
        if changing.intersection(pp):
            assert all(
                norm2(sub(a[v], b[v])) * 10**10 > B * B for a, b in combinations(Y, 2)
            )
            changing.add(v)
        else:
            assert len({tuple(y[v]) for y in Y}) == 1
    assert len(changing & set(index.values())) == 745
    induced = [t for t in triangles if set(t) <= present]
    assert {tuple(sorted(pair)) for t in induced for pair in combinations(t, 2)} == {
        (v, k) for v in present for k in links[v] & present if v < k
    }

    T = [[index[k] for k in f] for f in triangles if set(f) <= present]
    assert all(links[i] <= present for i in roots)
    assert (
        len(present) == 1562
        and len(T) == 2116
        and {v for t in T for v in t} == set(index.values())
    )
    print(
        "Refitted",
        len(replaced),
        "sites. Vertices",
        len(present),
        "faces",
        len(T),
        "depth",
        max(depth),
        flush=True,
    )
    print("385 shared, 560 private, 324 complete stars, 745 changing sites")
    return Y, Z, plan, normals, T, changing, index


def display(Y, plan, normals, T, changing, index, name="regrown.json"):
    # The 38 old copies are calculation aids. Only the new copies are drawn.
    def scaled(p):
        return [(x * 10**14 + B // 2) // B for x in p]

    ids = sorted(index)
    keep = [index[i] for i in ids]
    remap = {i: j for j, i in enumerate(keep)}
    doc = dict(
        ids=ids,
        keep=keep,
        marks=[[scaled(p) for p in y[617:]] for y in Y],
        order=[[i, pp, [scaled(p) for p in normals[i]]] for i, pp in plan if i >= 617],
        active=sorted(changing),
        T=[[remap[i] for i in t] for t in T],
        holes={
            i: sorted(links[i] - index.keys())
            for i in range(232, 617)
            if not links[i] <= index.keys()
        },
    )
    file = here.parents[2] / "explore" / name
    data = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data


def main():
    Y, Z, plan, normals, T, active, index = attach()
    display(Y, plan, normals, T, active, index)
    nine = read("nine")
    paths = []
    for row in nine["paths"]:
        p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
        c = make(p, Z, plan, normals)
        err = verify(c, Y, Z, normals, plan, speed_limit=70, error_limit=2 * 10**13)
        paths.append(c)
        print("Motion", len(paths), "error units 1e-18", err, flush=True)
    assert len(paths) == 9
    check_tubes(paths, T)
    from verify_fans import enclose

    groups, _ = enclose(
        [[path[index[i]] for i in range(617)] for path in paths],
        "rebuilt.json.gz",
        [(286, 1500), (328, 1500), (329, 50)],
    )
    assert set(groups) == {286, 328, 329} and all(
        not links[i] <= index.keys() for i in groups
    )


if __name__ == "__main__":
    main()
