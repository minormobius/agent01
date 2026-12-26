"""Replay the rim extension and the exclusions at all four marked placements."""

import json
import sys
from itertools import combinations

from bounds import (
    B,
    fan,
    folder,
    full,
    links,
    load,
    norm2,
    obstruction_table,
    patch,
    sub,
)
from count import check_cost
from joint import check_joint
from carry import make, polynomial, read, verify
from clearance import clearance
from collar import determinant, gauges, weights
from tube import check_tubes


def check_step(y, v, parents, normals):
    assert len(y[v]) == 3 and all(type(z) is int and abs(z) < 7 * B for z in y[v])
    rows = [sub(y[v], y[k]) for k in parents]
    assert all(abs(norm2(row) - B * B) * 10**76 < B * B for row in rows)
    matrix = rows + normals
    assert len(matrix) == 3 and abs(determinant(matrix)) * 50 > B**3
    assert sum(map(norm2, matrix)) < 4 * B * B


def extension(Y, plan, active, tri, common):
    data = load("qadd")
    present = {v for f in tri for v in f}
    added = [v for v, _ in data["order"]]
    assert len(added) == len(set(added)) == 34 and present.isdisjoint(added)
    for y, points in zip(Y, data["marks"], strict=True):
        for v, p in zip(added, points, strict=True):
            y[v] = p
    Z = [
        [[sum(t * x for t, x in zip(w, c)) for c in zip(*pts)] for pts in zip(*Y)]
        for w in weights
    ]
    normals = gauges(data["order"], Z[0])
    changing = active & present
    depth = [0] * len(Y[0])
    for v, parents in plan:
        depth[v] = 1 + max(depth[p] for p in parents)
    for v, parents in data["order"]:
        assert len(parents) == len(set(parents)) and set(parents) == links[v] & present
        depth[v] = 1 + max(depth[p] for p in parents)
        for y in Y:
            check_step(y, v, parents, normals[v])
        if changing.intersection(parents):
            assert all(
                norm2(sub(a[v], b[v])) * 10**8 > B * B for a, b in combinations(Y, 2)
            )
            changing.add(v)
        else:
            assert len({tuple(y[v]) for y in Y}) == 1
        present.add(v)
    assert max(depth) <= 11 and len(changing) == 688
    plan.extend(data["order"])
    T = [f for f in full if set(f) <= present]
    assert len(T) == 1974 and {v for t in T for v in t} == present
    closed = {i for i in range(232, 617) if links[i] <= present}
    assert len(closed) == 289
    assert {i for i in closed if links[i].intersection(added)} == common
    print(
        "Continuous construction",
        len(present),
        "vertices,",
        len(T),
        "faces,",
        len(closed),
        "complete stars on ring five, depth",
        max(depth),
    )
    return Z, gauges(plan, Z[0]), T, changing


def check_last(Y, T, allowed, common):
    present = {v for t in T for v in t}
    for y, ok, pts, parent in zip(
        Y, allowed, load("last"), [429, 429, 402, 402], strict=True
    ):
        assert ok - common == {parent}
        a, j, k, b, _, _ = fan(parent, present)
        z = y.copy()
        z[j], z[k] = pts
        assert links[j] & present == {parent, a} and links[k] & present == {parent, b}
        check_step(z, j, [parent, a], gauges([(j, [parent, a])], z)[j])
        check_step(z, k, [parent, b, j], [])
        cover = present | {j, k}
        faces = [f for f in full if set(f) <= cover]
        assert (
            len(faces) == 1977
            and sum(links[i] <= cover for i in range(232, 617)) == 290
        )
        clearance({"Q": B, "X": z}, faces, 400, 400)
    print("Exactly 18 additional complete stars at each mark, 17 in common")


def display(Y, plan, normals, T, changing, original):
    ids = original + [v for v, _ in plan[-34:]]
    index = {v: k for k, v in enumerate(ids)}

    def scaled(p):
        return [(x * 10**14 + B // 2) // B for x in p]

    last = []
    for parent, row in zip((429, 429, 402, 402), load("last"), strict=True):
        a, j, k, b, _, _ = fan(parent, set(ids))
        last.append(
            dict(
                parent=parent,
                ids=[j, k],
                P=[scaled(pt) for pt in row],
                T=[[parent, a, 1455], [parent, 1455, 1456], [parent, 1456, b]],
            )
        )
    return dict(
        last=last,
        ids=ids[-34:],
        marks=[[scaled(y[v]) for v in ids[-34:]] for y in Y],
        order=[
            [index[v], [index[k] for k in pp], [scaled(p) for p in normals[v]]]
            for v, pp in plan[-34:]
        ],
        active=sorted(index[v] for v in changing if index[v] >= 1421),
        T=[[index[v] for v in t] for t in T if any(index[v] >= 1421 for v in t)],
        cover=load("joint")["all"],
    )


def main():
    Y, _, _, plan, active, tri, _ = patch()
    guards, allowed = obstruction_table(Y, tri)
    check_cost(Y, tri, guards)
    check_joint(Y, tri, guards)
    sys.path.insert(0, str(folder.parent))
    from repair_trial import screen

    for y in Y:
        assert screen(y, set(load("cost")["solution"]), tri) == (17, {})
    print("The 81-site cover survives 17 individual reflection checks at every mark")
    common = set.intersection(*allowed)
    Z, normals, T, changing = extension(Y, plan, active, tri, common)
    check_last(Y, T, allowed, common)
    original = sorted({v for f in tri for v in f})
    web = folder.parents[2] / "explore/closure.json"
    compact = (
        json.dumps(
            display(Y, plan, normals, T, changing, original), separators=(",", ":")
        )
        + "\n"
    )
    if "--write" in sys.argv:
        web.write_text(compact)
    if web.exists():
        assert web.read_text() == compact
    if "--marks" in sys.argv:
        print("Only the marked placements checked. Omit --marks for the full paths.")
        return
    nine = read("nine")
    paths = []
    for k, row in enumerate(nine["paths"], 1):
        p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
        c = make(p, Z, plan, normals)
        err = verify(c, Y, Z, normals, plan, speed_limit=70, error_limit=2 * 10**13)
        print("Path", k, "maximum error bound in units of 1e-18", err, flush=True)
        paths.append(c)
    assert len(paths) == 9
    check_tubes(paths, T)


if __name__ == "__main__":
    main()
