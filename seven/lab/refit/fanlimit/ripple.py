"""Nine continuous lifts and propagation of a change through a folded disk."""

import json, sys
from itertools import combinations
from math import isqrt
from paired import (
    joined,
    links,
    bars,
    faces,
    B,
    here,
    sub,
    norm2,
    gauges,
    determinant,
    weights,
    triangles,
    display,
    read,
    polynomial,
    make,
    verify,
    check_tubes,
    orientation,
)
from gate import gate
from carry import R, speed, evaluate, sample, twice_square


def append_rows(Y, plan, active, base, data, *, distance_scale):
    order = data["order"]
    labels = {v for v, _ in order}
    index = {k: v for k, v in base.items() if k not in labels}
    assert len(order) == len(labels) and min(labels) >= 85
    old = len(Y[0])
    for pos, (v, pp) in enumerate(order, old):
        assert (
            len(pp) == len(set(pp))
            and len(pp) in (2, 3)
            and set(pp) == links[v] & index.keys()
        )
        index[v] = pos
        plan.append((pos, [index[p] for p in pp]))
    Y = [y + pts for y, pts in zip(Y, data["marks"], strict=True)]
    assert all(len(y) == old + len(order) for y in Y)
    change = set(active)
    Z = [
        [[sum(t * x for t, x in zip(w, c)) for c in zip(*pts)] for pts in zip(*Y)]
        for w in weights
    ]
    normals = gauges(plan, Z[0])
    depth = [0] * len(Y[0])
    for i, b in plan:
        depth[i] = 1 + max(depth[j] for j in b)
        if i < old:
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
                norm2(sub(a[i], c[i])) * distance_scale > B * B
                for a, c in combinations(Y, 2)
            )
            change.add(i)
        else:
            assert len({tuple(y[i]) for y in Y}) == 1
    print(
        "depth", max(depth), "changing", len(change & set(index.values())), flush=True
    )
    return Y, Z, plan, normals, change, index, max(depth)


def apply(Y, plan, active, base, data, *, stage=338):
    Y, Z, plan, normals, change, index, depth = append_rows(
        Y, plan, active, base, data, distance_scale=10**12
    )
    order = data["order"]
    labels = {v for v, _ in order}
    present = set(index)
    assert depth == 12
    assert stage in (338, 339, 341)
    if stage == 341:
        assert len(labels) == 14 and labels - base.keys() == {1117, 1465}
        assert labels & set(range(617)) == {422, 555}
        for i in (422, 555):
            assert set(dict(order)[i]) == links[i] & set(range(617))
    elif stage == 339:
        assert len(labels) == 19 and labels - base.keys() == {1280}
        assert labels & set(range(617)) == {495}
        assert order[0] == [495, [185, 303, 496]]
        assert links[495] & set(range(617)) == {185, 303, 496}
    else:
        assert len(labels) == 118 and len(labels - base.keys()) == 14
        assert {k for k in labels if k < 232} == {121, 200, 201}
        assert len(labels & set(range(232, 617))) == 19
    assert len(change & set(index.values())) == (764 if stage == 341 else 763)
    assert len(present) == len(set(index.values())) == 1577 + (stage - 338)
    assert present == set(base) | labels and set(range(1002)) <= present
    assert {
        tuple(sorted(e))
        for t in triangles
        if set(t) <= present
        for e in combinations(t, 2)
    } == {(v, w) for v in present for w in links[v] & present if v < w}
    complete = {v for v in range(232, 617) if links[v] <= present}
    before = {v for v in range(232, 617) if links[v] <= base.keys()}
    assert complete - before == (
        {422, 555}
        if stage == 341
        else (
            {297}
            if stage == 339
            else {
                294,
                296,
                328,
                329,
                433,
                508,
                536,
                537,
                538,
                542,
                553,
                567,
                598,
            }
        )
    )
    assert before <= complete and len(complete) == stage
    T = [[index[k] for k in t] for t in triangles if set(t) <= present]
    print(
        "sites",
        len(index),
        "faces",
        len(T),
        "stars",
        sum(links[k] <= present for k in range(232, 617)),
        flush=True,
    )
    assert len(T) == 2145 + 2 * (stage - 338)
    return Y, Z, plan, normals, T, change, index


def reachable(starts, edges):
    dist = dict.fromkeys(starts, 0)
    front = set(starts)
    while front:
        fresh = set().union(*(edges[i] for i in front)) - dist.keys()
        dist.update(dict.fromkeys(fresh, 1 + dist[next(iter(front))]))
        front = fresh
    return dist


def separation(u, v):
    w = twice_square(
        [[x - y for x, y in zip(a, b, strict=True)] for a, b in zip(u, v, strict=True)]
    )
    e = sum(map(abs, w[1:]))
    return isqrt(max(0, (w[0] - e) // 2)), isqrt((w[0] + e) // 2) + 1


def exclude(u, v, target, margin):
    lo, hi = separation(u, v)
    if lo > target + margin or hi < target - margin:
        return True
    diff = [
        [x - y for x, y in zip(a, b, strict=True)] for a, b in zip(u, v, strict=True)
    ]
    V = speed(diff)

    def test(k, m):
        h = sample(k, m)
        n = isqrt(norm2([x // m ** (len(h) - 1) for x in evaluate(diff, h)]))
        if abs(n - target) > margin + 3 + (V + m - 1) // m:
            return True
        return m < 512 and test(2 * k - 1, 2 * m) and test(2 * k + 1, 2 * m)

    return test(0, 1)


def cascade(paths, index, base, labels):
    # Neighborhoods of radius 0.0005 around the exact old and new positions.
    # Add the verified 0.000001 predictor correction at each endpoint.
    tol = 501 * R // 10**6
    assert len(paths) == 9
    added = set(index) - base.keys()
    changed = labels - added
    assert len(changed) == 104
    arrows = {}
    for i in sorted(labels):
        if i in changed:
            assert all(exclude(c[index[i]], c[base[i]], 0, 2 * tol) for c in paths), i
        arrows[i] = {
            j
            for j in links[i] & changed
            if all(exclude(c[index[i]], c[base[j]], R, 2 * tol) for c in paths)
        }
    groups = []
    for seed, n in [(121, 49), (282, 16), (855, 3)]:
        dist = reachable([seed], arrows)
        part = set(dist)
        assert len(part) == n
        reverse = reachable(
            [seed], {i: {j for j in part if i in arrows[j]} for i in part}
        )
        assert part == set(reverse)
        assert not any(part & g for g in groups)
        groups.append(part)
        print("Mutually forced", seed, n)
    assert all(set(reachable([i], arrows)) == groups[0] | {i} for i in [1413, 1416])
    local = set(reachable(added, arrows))
    assert local == labels - groups[1] - groups[2]
    print("Forced by unit distances alone", len(local - added))
    for part, (edge, face, gap, pad) in zip(
        groups[1:],
        [
            ((1213, 1214), (328, 535, 870), 11, 20000),
            ((855, 1387), (329, 536, 872), 6, 125000),
        ],
        strict=True,
    ):
        assert set(edge) <= part and set(face) <= groups[0]
        assert edge in bars and face in faces
        dist = reachable(face, links)
        assert gap == min(dist[i] for i in edge)
        slots = [base[i] for i in edge] + [index[i] for i in face]
        depth = 0
        for path in paths:
            V = [speed(path[i]) for i in slots]

            def test(k, m):
                nonlocal depth
                depth = max(depth, m)
                h = sample(k, m)
                balls = [
                    (
                        tuple(t // m ** (len(h) - 1) for t in evaluate(path[i], h)),
                        ((pad + 1) * R // 10**6 if i in slots[:2] else tol)
                        + (v + m - 1) // m
                        + 2,
                    )
                    for i, v in zip(slots, V)
                ]
                try:
                    s = {
                        (-1) ** d
                        * (1 if d < 2 else -1)
                        * orientation(*(balls[:d] + balls[d + 1 :]))
                        for d in range(5)
                    }
                except AssertionError:
                    assert m < 2048
                    test(2 * k - 1, 2 * m)
                    test(2 * k + 1, 2 * m)
                    return
                assert len(s) == 1

            test(0, 1)
        print("edge", edge, "face", face, "denominator", depth)

    print("Forced with crossings", len(changed))
    layers = reachable([121], arrows)
    trace = dict(
        layers=[
            sorted(i for i, d in layers.items() if d == k)
            for k in range(max(layers.values()) + 1)
        ],
        remote=[sorted(g) for g in groups[1:]],
        added=sorted(added),
        changed=sorted(changed),
    )
    file = here.parents[2] / "explore" / "trace.json"
    if "--write" in sys.argv:
        file.write_text(json.dumps(trace, separators=(",", ":")) + "\n")
    if file.exists():
        assert json.loads(file.read_text()) == trace


def main():
    Y, _, plan, _, _, active, base, _ = joined()
    data = json.loads((here / "ripple.json").read_text())
    Y, Z, plan, normals, T, change, index = apply(Y, plan, active, base, data)
    display(Y, plan, normals, T, change, index, "wave.json")
    # All original variables remain in the triangular order. Check both
    # physical disks on their respective subsets of the same analytic lift.
    old_faces = T
    patch = json.loads((here / "lever.json").read_text())
    Y, Z, plan, normals, T, change, final = apply(
        Y, plan, change, index, patch, stage=339
    )
    display(Y, plan, normals, T, change, final, "lever.json")
    lever_faces = T
    add = json.loads((here / "twins.json").read_text())
    Y, Z, plan, normals, T, change, last = apply(Y, plan, change, final, add, stage=341)
    display(Y, plan, normals, T, change, last, "twins.json")
    nine = read("nine")
    paths = []
    for row in nine["paths"]:
        p = polynomial(nine, row, (set(range(85)) & change) | set(row["moves"]))
        c = make(p, Z, plan, normals)
        err = verify(
            c, Y, Z, normals, plan, speed_limit=70, error_limit=10**12, edge_bounds=True
        )
        assert err < 6 * 10**10
        paths.append(c)
        print("Path", len(paths), "error in units of 1e-18", err, flush=True)
    cascade(paths, index, base, {v for v, _ in data["order"]})
    check_tubes(paths, old_faces, radius_limit=R // 500)
    gate(paths, index, Y, change)
    assert all(index[i] == final[i] for i in range(617) if i != 495)
    assert all(exclude(c[final[495]], c[index[495]], 0, 81 * R // 100) for c in paths)
    print("Only R495 changes through ring five, displacement above 0.80")
    check_tubes(paths, lever_faces, radius_limit=R // 500)
    for i in (422, 555):
        assert all(exclude(c[final[i]], c[last[i]], 0, R // 100) for c in paths)
    check_tubes(paths, T, radius_limit=R // 500)


if __name__ == "__main__":
    main()
