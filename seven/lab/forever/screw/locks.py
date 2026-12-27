"""Exhaust the last three triangles at each of three blocked stars in pulse.json."""

import json

from check import I, Q, add, cross, dot, here, norm2, one, rat, realize, scale, sub, two
from strip import rim, shifted

MOVING = {74, 102, 103, 104}
DEPTH = 9


def volume(a, b, c, d):
    return dot(cross(sub(b, a), sub(c, a)), sub(d, a))


def signs(face, edge):
    a, b, c = face
    p, q = edge
    return (
        volume(a, b, c, p),
        volume(a, b, c, q),
        volume(p, q, a, b),
        volume(p, q, b, c),
        volume(p, q, c, a),
    )


def pierces(bounds):
    a, b, c, d, e = bounds
    return (a.hi < 0 < b.lo or b.hi < 0 < a.lo) and (
        min(c.lo, d.lo, e.lo) > 0 or max(c.hi, d.hi, e.hi) < 0
    )


def control(x, y, z):
    return I(min(x.lo, y.lo, z.lo), max(x.hi, y.hi, z.hi))


def pad(q, padsize):
    return tuple(I(v.lo - padsize, v.hi + padsize) for v in q)


def surviving(start, end, obstacles, X, block, move, padsize):
    assert start not in MOVING and end[0] not in MOVING and end[1] == 0
    p, q = pad(X[start], padsize), pad(X[end[0]], padsize)
    k = sub(q, p)
    mid = scale(add(p, q), rat(1, 2))
    u = cross(k, (rat(0), rat(0), one))
    u = scale(u, (rat(3, 4) * norm2(u).inv()).root())
    v = cross(k, u)
    # Affine forms in the free apex. The fixed faces cannot move during a pulse.
    tests = []
    for shift, index, which in obstacles:
        f = block[index]
        assert all(t not in MOVING for t, j in f)
        old = [pad(move(X[t], j + shift), padsize) for t, j in f]

        def forms(x, which=which, old=old):
            if which < 3:
                return signs([p, q, x], [old[which], old[(which + 1) % 3]])
            return signs(old, [(p, q)[which - 3], x])

        C = forms(mid)
        A = sub(forms(add(mid, u)), C)
        B = sub(forms(add(mid, v)), C)
        tests.append((C, A, B))

    cells = []

    def cover(left, right, s, depth):
        # Early exit on whole subarcs. Failed intervals are subdivided.
        for C, A, B in tests:

            def coeff(t, r, C=C, A=A, B=B):
                return add(
                    scale(C, one + t * r),
                    add(scale(A, s * (one - t * r)), scale(B, s * (t + r))),
                )

            if pierces(
                [
                    control(*xyz)
                    for xyz in zip(
                        coeff(left, left), coeff(left, right), coeff(right, right)
                    )
                ]
            ):
                return
        if depth == 0:
            t = I(left.lo, right.hi)
            cells.append(
                add(
                    mid,
                    scale(
                        add(scale(u, one - t * t), scale(v, two * t)),
                        s * (one + t * t).inv(),
                    ),
                )
            )
            return
        split = (left + right) * rat(1, 2)
        cover(left, split, s, depth - 1)
        cover(split, right, s, depth - 1)

    for s in (-one, one):
        cover(-one, one, s, DEPTH)
    return cells


def run():
    X, _, block, move, _ = realize(json.loads((here / "pulse.json").read_text()))
    obstacles = json.loads((here / "obstacles.json").read_text())
    R = rim(block)
    used = set()
    for t in (22, 25, 29):
        padsize = Q * (15 if t == 29 else 40) // 10**6
        prev = next(v for v, (u, j) in R.items() if u == t)
        assert sum(u == t for f in block for u, j in f) == 4
        support = {(prev, 0), (t, 0), R[t]}
        for start in (prev, t):
            for d, i, _ in obstacles[str(start)]:
                support.update(shifted(block[i], d))
        types = {v for v, _ in support}
        shifts = {j for _, j in support}
        assert not types & (used | MOVING)
        assert shifts <= {-6, 0, 3, 6}
        used.update(types)
        maximum = max(sum(v == u for v, j in support) for u in types)
        assert maximum <= (3 if t == 22 else 4)
        print("types", sorted(types), "support", len(support), "max uses", maximum)
        left, right = [
            surviving(i, R[i], obstacles[str(i)], X, block, move, padsize)
            for i in (prev, t)
        ]
        below = 0
        margin = Q * 10
        for a in left:
            for b in right:
                delta = norm2(sub(a, b)) - one
                assert delta.hi < 0 or delta.lo > 0, (t, delta.lo / Q, delta.hi / Q)
                below += int(delta.hi < 0)
                margin = min(margin, max(-delta.hi, delta.lo))
        print(
            t,
            "arcs",
            len(left),
            len(right),
            "pairs below",
            below,
            "above",
            len(left) * len(right) - below,
            "squared gap in thousandths",
            margin * 1000 // Q,
            flush=True,
        )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    run()
