"""Paper 22. A triangle on every edge of the five-ring rim."""

import json
import sys
from itertools import combinations

from carry import make, polynomial, speed, verify
from collar import B, data, determinant, force, gauges, graph, weights
from remaining import test
from tube import check_tubes
from verify22 import edges, here, norm2, prev, read, sub


def patch():
    _, plan, active, T, h, L = graph()
    grid = read("bridges")
    old, _, _ = data(plan)
    refit = grid["refit"]
    assert len(set(refit)) == len(refit) == 20 and set(refit) <= set(range(85, 617))
    assert all(i in refit or not set(b) & set(refit) for i, b in plan)
    children = sorted(
        j
        for j in range(617, len(h))
        if len({i for i in L[j] if i is not None and h[i] == 5}) == 2
    )
    assert children == list(range(617, 1002))
    tri = [f for f in prev.disk(6)[1] if max(f) < 1002]
    assert len(tri) == 1232 and [f for f in tri if max(f) < 617] == T
    rim = {e for e in edges(T) if all(h[j] == 5 for j in e)}
    assert {
        tuple(sorted(i for i in f if i < 617)) for f in tri if max(f) >= 617
    } == rim and len(rim) == 385
    for i in children:
        b = sorted(j for j in L[i] if j is not None and j < 617)
        assert len(b) == 2 and ((i in active) == bool(active.intersection(b)))
        plan.append((i, b))
    assert sorted(tuple(sorted((i, j))) for i, b in plan for j in b) == [
        e for e in edges(tri) if max(e) >= 85
    ]
    private = grid["private"]
    assert (
        sorted(set(private)) == private
        and len(private) == 419
        and set(private) <= set(range(1002, len(h)))
    )
    present = set(range(1002)) | set(private)
    for i in private:
        b = sorted(set(L[i]) & present & set(range(i)))
        assert len(b) in (2, 3) and (i in active or not active.intersection(b))
        plan.append((i, b))
    tri = [f for f in prev.disk(6)[1] if set(f) <= present]
    assert len(tri) == 1923 and {v for f in tri for v in f} == present
    assert len(active & present) == 665 and len(present) == 1421
    assert sum(set(L[i]) <= present for i in range(232, 617)) == 272
    assert sorted(tuple(sorted((i, j))) for i, b in plan for j in b) == [
        e for e in edges(tri) if max(e) >= 85
    ]
    depth = [0] * len(h)
    for i, b in plan:
        depth[i] = 1 + max(depth[j] for j in b)
    print("Depth", max(depth))
    assert max(depth) <= 11
    Y = [y.copy() + [[0, 0, 0]] * (len(h) - 617) for y in old]
    for y, row in zip(Y, grid["marks"], strict=True):
        for i, r in zip(refit + children + private, row, strict=True):
            assert len(r) == 3 and all(type(x) == int and abs(x) < 7 * B for x in r)
            y[i] = r
    Z = [
        [[sum(v * x for v, x in zip(w, c)) for c in zip(*p)] for p in zip(*Y)]
        for w in weights
    ]
    normals = gauges(plan, Z[0])
    for i, p in enumerate(zip(*Y)):
        if i in active and i in present:
            assert all(
                norm2(sub(u, v)) * 10**8 > B**2 for u, v in combinations(p, 2)
            ), i
        else:
            assert len(set(map(tuple, p))) == 1, i
    assert len(active.intersection(range(1002))) == 469
    for y in Y:
        for i, b in plan:
            rows = [sub(y[i], y[j]) for j in b]
            assert all(abs(norm2(r) - B**2) * 10**76 < B**2 for r in rows), i
            m = rows + normals[i]
            assert sum(map(norm2, m)) < 4 * B**2 and abs(determinant(m)) * 50 > B**3, i
    for d in (4, 5):
        force(Y, active, h, L, d)
    print(
        "385 shared children, 185 changing, 200 quiet. 419 private children, 1421 vertices, 1923 faces"
    )
    return Y, Z, normals, plan, active, tri, refit


def display(Y, plan, normals, active, tri, refit, missing):
    ids = sorted({v for f in tri for v in f})
    index = {i: j for j, i in enumerate(ids)}

    def scaled(v):
        return [(x * 10**14 + B // 2) // B for x in v]

    doc = {
        "marks": [[scaled(y[i]) for i in ids[85:]] for y in Y],
        "ids": ids,
        "order": [
            [index[i], [index[k] for k in b], [scaled(v) for v in normals[i]]]
            for i, b in plan
        ],
        "T": [[index[i] for i in f] for f in tri],
        "active": [index[i] for i in ids if i in active],
        "extra": sorted(missing),
        "holes": {str(i): [j, a, b, not any(r)] for i, (j, a, b, r) in missing.items()},
        "refit": refit,
    }
    view = json.dumps(doc, separators=(",", ":")) + "\n"
    file = here / "rim.json"
    if "--write" in sys.argv:
        file.write_text(view)
    else:
        assert file.read_text() == view


def check():
    Y, Z, normals, plan, active, tri, refit = patch()
    missing = test(Y, tri)
    display(Y, plan, normals, active, tri, refit, missing)
    nine = read("nine")
    paths = []
    for k, r in enumerate(nine["paths"]):
        P = polynomial(nine, r, set(range(85)) & active | set(r["moves"]))
        C = make(P, Z, plan, normals)
        print("Speed upper units of 1e-18", max(map(speed, C)), flush=True)
        err = verify(C, Y, Z, normals, plan, speed_limit=70, error_limit=2 * 10**13)
        print("Shared children, path", k + 1, "error units of 1e-18", err, flush=True)
        paths.append(C)
    check_tubes(paths, tri)


if __name__ == "__main__":
    check()
