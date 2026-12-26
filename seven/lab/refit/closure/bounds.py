"""Additional necessary conditions for closing the P22 rim. No optimizer."""

import json
import sys
from collections import Counter
from itertools import combinations, product
from math import isqrt
from pathlib import Path

folder = Path(__file__).resolve().parent
sys.path.insert(0, str(folder.parents[2] / "papers/p22"))
from double import arcs, circle, halves, check_double
from remaining import B, D, cross, dot, norm2, obstacle, sub, test
from rim import patch
from verify22 import edges, prev, stars


def load(name):
    return json.loads((folder / (name + ".json")).read_text())


def volume(a, b, c, d):
    return dot(sub(b, a), cross(sub(c, a), sub(d, a)))


def setup():
    n, full, h = prev.disk(6)
    return full, [set(row) - {None} for row in stars(n, full)[0]]


full, links = setup()
bars = set(edges(full))
faces = {tuple(sorted(f)) for f in full}


def fan(i, present):
    a, b = sorted(v for v in links[i] if 617 <= v < 1002)
    (j,) = (links[i] & links[a]) - present
    (k,) = (links[i] & links[b]) - present
    (l,) = [v for v in links[a] if v < 617 and v != i]
    (r,) = [v for v in links[b] if v < 617 and v != i]
    assert {j, k} == links[i] - present and j != k
    for f in [(i, a, l), (i, b, r), (i, a, j), (i, j, k), (i, k, b)]:
        assert tuple(sorted(f)) in faces
    return a, j, k, b, l, r


def exclusion(y, i, present, trees, support, counts):
    a, j, k, b, l, r = fan(i, present)
    support.update([a, b])
    left, right = circle(y, i, a, l), circle(y, i, b, r)
    x = [tuple(v * D // B for v in p) for p in y]

    def visit(A, C, tree):
        if isinstance(tree, list) and len(tree) == 4:
            for (u, v), t in zip(product(halves(A), halves(C)), tree, strict=True):
                visit(u, v, t)
            return
        pairs = [
            (left(u), right(v), u[0] == u[1] and not u[2], v[0] == v[1] and not v[2])
            for u, v in product(A, C)
        ]
        if tree == 0:
            gap = [2 * dot(sub(p, x[i]), sub(q, x[i])) - D**2 for p, q, _, _ in pairs]
            assert min(gap) * 10**12 > D**2 or max(gap) * 10**12 < -(D**2)
            counts["length"] += 1
            return

        def inspect(t):
            assert len(set(t)) == len(t) == 5 and set(t) & {j, k}
            assert tuple(sorted(t[:2])) in bars and tuple(sorted(t[2:])) in faces
            assert set(t) <= present | {j, k}
            support.update(z for z in t if z in present and z >= 617)
            # Signed cofactors of the affine dependence, with the face
            # coefficients reversed. A common sign forces contact.
            signs = []
            for d in range(5):
                ids = t[:d] + t[d + 1 :]
                orient = (-1) ** d * (1 if d < 2 else -1)
                seq = tuple(sorted(ids))
                orient *= (-1) ** sum(u > v for u, v in combinations(ids, 2))
                values = []
                for p, q, at_l, at_r in pairs:
                    # These zero controls can contribute only non-strictly.
                    # A valid placement cannot have j=l or k=r.
                    if (at_l and {j, l} <= set(ids)) or (at_r and {k, r} <= set(ids)):
                        counts["exact zeros"] += 1
                        continue
                    x[j], x[k] = p, q
                    values.append(orient * volume(*(x[h] for h in seq)))
                assert values
                sign = (
                    1
                    if min(values) * 10**12 > D**3
                    else -1
                    if max(values) * 10**12 < -(D**3)
                    else 0
                )
                signs.append((sign, seq, orient))
            for side in (1, -1):
                bad = [
                    (seq, side * orient) for sign, seq, orient in signs if sign != side
                ]
                if len(bad) <= 1:
                    return bad
            raise ValueError((i, t, signs))

        if len(tree) == 5:
            assert not inspect(tree)
            counts["single"] += 1
        else:
            t, u = tree
            ((seq, orient),) = inspect(t)
            assert inspect(u) == [(seq, -orient)]
            counts["switch"] += 1

    for (A, C), tree in zip(product(arcs, repeat=2), trees, strict=True):
        visit(A, C, tree)


def chain38(Y, present):
    # 782 may stay put or reflect. Either way there is no room for 1269.
    assert {781, 782, 1270} <= present and 1269 not in present
    assert links[782] == {294, 481, 1270, 1269}
    assert links[1269] == {294, 781, 782}
    fixed = [f for f in full if max(f) < 617]
    add = [f for f in full if 1269 in f]
    for y in Y:
        x = [tuple(v * D // B for v in p) for p in y]
        a, b, c = 294, 481, 1270
        normal = cross(sub(y[b], y[a]), sub(y[c], y[a]))
        u, v = dot(sub(y[782], y[a]), normal), norm2(normal)
        assert v * 10**6 > B**4
        other = tuple(
            (t * v - 2 * u * h) * D // (B * v) for t, h in zip(y[782], normal)
        )
        for center in [x[782], other]:
            x[782] = center
            p, q = sub(center, x[a]), sub(x[781], x[a])
            h = D**2 + dot(p, q)
            w = cross(p, q)
            assert h * 10 > 6 * D**2 and norm2(w) * 100 > D**4
            scale = 10**40
            factor = isqrt((2 * h - D**2) * scale**2 * D**4 // (2 * h * norm2(w)))
            for s in (-1, 1):
                x[1269] = tuple(
                    z + (p0 + q0) * D**2 // (2 * h) + s * t * factor // (D * scale)
                    for z, p0, q0, t in zip(x[a], p, q, w)
                )
                assert all(
                    abs(norm2(sub(x[1269], x[f])) - D**2) * 10**19 < D**2
                    for f in links[1269]
                )
                assert 1269 in obstacle(x, add, fixed)
    print("Chain 38, all 16 choices cross the inner disk")
    return {781, 1270}


def obstruction_table(Y, tri):
    present = {v for f in tri for v in f}
    source = check_double(Y, tri, test(Y, tri))
    guards = {int(i): set(g) for i, g in source["sets"].items()}
    guards[999] = chain38(Y, present)
    blocked = [set(map(int, source["sets"])) for _ in Y]
    counts = Counter()
    for key, rows in (load("blocks") | load("more")).items():
        key = int(key)
        i = key % 1000
        assert 232 <= i < 617
        support = set()
        for m, (y, tree) in enumerate(zip(Y, rows, strict=True)):
            if tree is not None:
                exclusion(y, i, present, tree, support, counts)
                blocked[m].add(i)
        if all(rows):
            assert key not in guards and support <= present
            guards[key] = support
    open_stars = {i for i in range(232, 617) if links[i] - present}
    allowed = [open_stars - b for b in blocked]
    assert len(open_stars) == 113 and all(
        b <= open_stars and len(b) == 95 for b in blocked
    )
    print("Additional controls", dict(counts))
    print(
        "Available by mark",
        [len(s) for s in allowed],
        "common",
        len(set.intersection(*allowed)),
    )
    return guards, allowed


if __name__ == "__main__":
    Y, _, _, _, _, tri, _ = patch()
    guards, allowed = obstruction_table(Y, tri)
    print(allowed)
