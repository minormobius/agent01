"""Refit a pair of neighboring stars without losing any of the previous 324."""

import json
from itertools import combinations
from refit_fans import (
    attach,
    here,
    triangles,
    links,
    B,
    norm2,
    sub,
    gauges,
    determinant,
    weights,
    read,
    polynomial,
    make,
    verify,
    check_tubes,
    display,
)
from verify_fans import enclose
from fans import orientation, D, faces, bars
from carry import R, bound, speed, evaluate, sample


def joined():
    Y, _, plan, _, _, active, base = attach()
    data = json.loads((here / "pair286.json").read_text())
    order = data["order"]
    labels = {v for v, _ in order}
    assert len(labels) == len(order) == 29 and labels - base.keys() == {1235}
    assert min(labels) >= 232 and len(labels & set(range(617))) == 8
    index = {i: j for i, j in base.items() if i not in labels}
    change = set(active)
    for pos, (v, pp) in enumerate(order, len(Y[0])):
        assert (
            len(pp) == len(set(pp))
            and len(pp) in (2, 3)
            and set(pp) == links[v] & index.keys()
        )
        index[v] = pos
        plan.append((pos, [index[k] for k in pp]))
    Z0 = len(Y[0])
    Y = [y + pts for y, pts in zip(Y, data["marks"], strict=True)]
    assert all(len(y) == Z0 + len(order) for y in Y)
    Z = [
        [[sum(t * x for t, x in zip(w, c)) for c in zip(*pts)] for pts in zip(*Y)]
        for w in weights
    ]
    normals = gauges(plan, Z[0])
    depth = [0] * len(Y[0])
    for i, b in plan:
        depth[i] = 1 + max(depth[j] for j in b)
        if i < Z0:
            continue
        for y in Y:
            assert len(y[i]) == 3 and all(
                type(x) is int and abs(x) < 7 * B for x in y[i]
            )
            rows = [sub(y[i], y[j]) for j in b]
            assert all(abs(norm2(r) - B * B) * 10**76 < B * B for r in rows)
            matrix = rows + normals[i]
            assert (
                sum(map(norm2, matrix)) < 4 * B * B
                and abs(determinant(matrix)) * 50 > B**3
            )
        if change.intersection(b):
            assert all(
                norm2(sub(a[i], c[i])) * 10**10 > B * B for a, c in combinations(Y, 2)
            )
            change.add(i)
        else:
            assert len({tuple(y[i]) for y in Y}) == 1
    present = set(index)
    print(
        "Joint refit, depth",
        max(depth),
        "changing sites",
        len(change & set(index.values())),
        flush=True,
    )
    assert max(depth) <= 11
    assert present == set(base) | {1235}
    induced = [t for t in triangles if set(t) <= present]
    assert {tuple(sorted(pair)) for t in induced for pair in combinations(t, 2)} == {
        (v, k) for v in present for k in links[v] & present if v < k
    }
    T = [[index[k] for k in t] for t in induced]
    assert len(T) == 2118 and len(present) == 1563
    assert all(links[i] <= present for i in [286, 287, 327])
    assert sum(links[i] <= present for i in range(232, 617)) == 325
    assert len(change & set(index.values())) == 746
    assert base[534] == index[534] and base[1409] != index[1409]
    assert (534, 1409) in bars and (105, 286, 468) in faces
    return Y, Z, plan, normals, T, change, index, base[1409]


def collision(paths, index, old):
    # Restore the old position of 1409 only. Edge 534--1409 then pierces
    # the interior of the new face at 105,286,468 throughout every path.
    ids = [index[534], old, index[105], index[286], index[468]]
    assert D % R == 0
    g = D // R
    m = 512
    sense = set()
    for path in paths:
        velocities = [speed(path[i]) for i in ids]
        for k in range(1 - m, m, 2):
            basis = sample(k, m)
            den = m ** (len(basis) - 1)
            balls = [
                (
                    tuple(z * g // den for z in evaluate(path[i], basis)),
                    g * (2 * 10**13 + (v + m - 1) // m) + 2,
                )
                for i, v in zip(ids, velocities)
            ]
            for d in range(5):
                sense.add(
                    (-1) ** d
                    * (1 if d < 2 else -1)
                    * orientation(*(balls[:d] + balls[d + 1 :]))
                )
    assert len(sense) == 1
    print("Old edge 534--1409 crosses new face 105,286,468 on all nine paths")


def main():
    Y, Z, plan, normals, T, change, index, old = joined()
    display(Y, plan, normals, T, change, index, "paired.json")
    nine = read("nine")
    paths = []
    for row in nine["paths"]:
        p = polynomial(nine, row, (set(range(85)) & change) | set(row["moves"]))
        c = make(p, Z, plan, normals)
        err = verify(c, Y, Z, normals, plan, speed_limit=70, error_limit=2 * 10**13)
        paths.append(c)
        print("Joint fit", len(paths), "error units 1e-18", err, flush=True)
    assert len(paths) == 9
    check_tubes(paths, T)
    collision(paths, index, old)
    enclose(
        [[path[index[i]] for i in range(617)] for path in paths],
        "rebuilt.json.gz",
        [(328, 1500), (329, 50)],
    )


if __name__ == "__main__":
    main()
