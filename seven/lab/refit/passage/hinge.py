"""Sign test for two oriented triangles sharing an edge."""

from collections import Counter
from passage import here, stable_faces
from frontier import box
from seal import S, half, add, sub, mul, dot, cross
import json

focus = (519, 2065, 2066, 814)


def hinges(z):
    opposite = {}
    for a, b, c in stable_faces(z):
        for i, j, k in [(a, b, c), (b, c, a), (c, a, b)]:
            assert (i, j) not in opposite
            opposite[i, j] = k
    for a, b in sorted(opposite):
        if a < b and (b, a) in opposite:
            yield a, b, opposite[a, b], opposite[b, a]


def values(X, V, h):
    a, b, c, d = h
    e = sub(X[b], X[a])
    mid = mul(add(X[a], X[b]), half)
    s, t = sub(X[c], mid), sub(X[d], mid)
    delta = dot(e, cross(s, t))
    first = dot(V[a], t)
    # Eliminate the velocity at b using the edges ab and bd.
    second = dot(V[d], sub(X[d], X[b])) + half * dot(e, V[a])
    return dot(s, t), delta, first, second


def data(z, r):
    return [dict(zip(z["ids"], box(z[key], z["Q"], r))) for key in ("X", "V")]


def sign(v):
    return int(v.a > 0) - int(v.b < 0)


def census(z):
    X, V = data(z, 1)
    counts = Counter()
    shared = list(hinges(z))
    assert focus in shared
    for h in shared:
        cos, delta, p, q = values(X, V, h)
        if cos.a > 0:
            assert sign(delta) == sign(p) == sign(q) != 0, h
            counts["acute"] += 1
        elif cos.b < 0:
            counts["obtuse"] += 1
        else:
            counts["undecided"] += 1
        if h == focus:
            assert cos.a > 0 and sign(delta) == -1
    print("Hinges", sum(counts.values()), dict(counts))
    return counts


def trial():
    z = json.loads((here / "trial.json").read_text())
    assert tuple(z["ids"]) == focus
    X, V = data(z, S // 1000)
    cos, _, p, q = values(X, V, focus)
    assert cos.a > 0 and p.b < 0 < q.a
    print(
        "Rejected trial at radius 1e-3, bounds in millionths",
        cos.a * 10**6 // S,
        -((-p.b) * 10**6 // S),
        q.a * 10**6 // S,
    )
    return z


def exposure(z):
    """Local restrictions on a new triangle hinged at an existing edge."""
    from verify import triangulation
    from stages import load
    from frontier import inputs
    from band import orientation

    ids = {v: k for k, v in enumerate(z["ids"])}
    X, U = inputs(z, S // 1000)
    old = stable_faces(z)
    placed = {orientation(t) for t in old}
    opposite = {(i, j): k for f in old for i, j, k in (f, f[1:] + f[:1], f[2:] + f[:2])}
    counts = Counter()
    examples = []
    for f in triangulation(load("before")):
        if orientation(f) in placed or sum(v in ids for v in f) != 2:
            continue
        for a, b, c in (f, f[1:] + f[:1], f[2:] + f[:2]):
            if (b, a) not in opposite:
                continue
            i, j = ids[a], ids[b]
            d = opposite[b, a]
            t = sub(X[ids[d]], mul(add(X[i], X[j]), half))
            p = sign(dot(U[i], t))
            q = sign(dot(U[j], t))
            if p * q == -1:
                counts["acute excluded"] += 1
                examples.append((a, b, c, d))
            elif p or q:
                counts["one side only"] += 1
            else:
                counts["undecided"] += 1
    print("Possible acute folds at new tips, radius 1e-3", dict(counts))
    print("Opposite sign cases (a,b,c,d)", examples)
    return counts, examples


def step_test(step, new):
    from frontier import inputs

    assert (410, 1976, 2014, 409) in set(hinges(new))
    # The old triangle (409,1976,410) sits on the opposite side of 410--1976.
    assert (409, 1976, 410) in stable_faces(step) and 2014 not in step["ids"]
    for z, rad in [(step, S // 100), (new, S // 10000)]:
        i, j, d = (z["ids"].index(k) for k in (410, 1976, 409))

        def radial(radius):
            X, U = inputs(z, radius)
            t = sub(X[d], mul(add(X[i], X[j]), half))
            return dot(U[i], t), dot(U[j], t)

        floor = [a.a * 10**8 // S for a in radial(1)]
        print("Radial components at 410 and 1976, lower bounds in hundred-millionths", floor)
        p, q = radial(rad)
        assert p.a > 0
        if z is step:
            assert q.b < 0
        else:
            assert q.a > 0
        print(
            "Edge 410--1976, radius in ten-thousandths",
            10000 * rad // S,
            "signs",
            sign(p),
            sign(q),
        )
    X, U = data(new, 1)
    c, d, p, q = values(X, U, (410, 1976, 2014, 409))
    assert min(c.a, d.a, p.a, q.a) > 0
