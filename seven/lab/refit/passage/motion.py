"""Test a one-tip gap using only two outer directions and three positions.

All radii in this test are Euclidean. Use the paper's integer intervals
to bound both possible locations of the unconstrained tip.
"""

from itertools import product

from passage import links, stable_faces
from band import orientation
from stages import load
from verify import triangulation
from frontier import inputs, tipdata
from seal import S, I, one, two, half, add, sub, mul, cross, dot


def size(x):
    return dot(x, x).root()


def upper(u, v, U, k, h, l, r):
    # Linear part in the three positions and one unit vector.
    W = add(mul(cross(u, v), k), add(mul(u, h), mul(v, l)))
    P = add(mul(cross(v, U), k), mul(U, h))
    Q = add(mul(cross(U, u), k), mul(U, l))
    linear = size(P) + size(Q) + size(add(P, Q)) + size(W)
    # Keep the actual unit direction on the term du x dv.
    a = max(abs(h.a), abs(h.b)) + max(abs(l.a), abs(l.b))
    higher = k * (two * two + two * (size(u) + size(v))) + two * I(a, a)
    return (dot(W, U) + r * linear + r * r * higher).b


def test(X, U, i, a, b, r):
    u, v = sub(X[a], X[i]), sub(X[b], X[i])
    d = size(sub(v, u))
    left, right = d.a - 2 * r.b, d.b + 2 * r.b
    if left > 0 and left**2 > 3 * S * S:
        return "distance"
    if left <= 0 or right**2 >= 3 * S * S:
        return None
    # The two coefficients lie in a rectangle. For fixed perturbed
    # vectors the corner expression is affine in the coefficients.
    D = [I(t, t) for t in (left, right)]
    C = [one - half * d * d for d in D]
    K = [half * d * (one + two - d * d).root().inv() for d in D]
    bounds = []
    for q in [-one, one]:
        corners = list(product(K, C))
        first = max(upper(u, v, U[a], k, q * c, -q, r) for k, c in corners)
        second = max(upper(u, v, U[b], k, -q, q * c, r) for k, c in corners)
        if min(first, second) >= 0:
            return None
        bounds.append((first, second))
    return bounds


def triples(z):
    fans = links(z)
    placed = {orientation(t) for t in stable_faces(z)}
    wanted = {orientation(t) for t in triangulation(load("before"))}
    ids = z["ids"]
    for i in range(232, 617):
        f = fans[i]
        if len(f) != 7:
            continue
        _, tips = tipdata(fans, i)
        if len(tips) != 1:
            continue
        l = tips[0]
        a, b = (f[-1], f[1]) if f[0] == l else (f[-2], f[0])
        assert all(len(fans[k]) > 2 for k in (i, a, b))
        patch = {orientation(tuple(ids[j] for j in t)) for t in [(i, a, l), (i, l, b)]}
        closing = orientation((ids[i], ids[f[-1]], ids[f[0]]))
        assert closing in wanted and patch - placed == {closing} and len(patch) == 2
        yield i, a, b


def cases(z, X, U, groups, pct):
    used = set()
    r = I(pct * S // 100, pct * S // 100)
    for i, a, b in groups:
        ids = tuple(z["ids"][k] for k in (i, a, b))
        if not used.isdisjoint(ids):
            continue
        result = test(X, U, i, a, b, r)
        if result:
            used.update(ids)
            yield ids, result


def motion(z):
    X, U = inputs(z, 1)
    groups = list(triples(z))
    assert len(groups) == 67
    for pct in [1, 4, 6, 10]:
        proven = []
        metric = []
        for ids, result in cases(z, X, U, groups, pct):
            i = ids[0]
            if result == "distance":
                metric.append(ids[0])
            if pct == 4 and i == 251:
                assert ids == (251, 410, 1829) and result[0][0] < 0 and result[1][1] < 0
                print(
                    "251 upper bounds in millionths, minus at 410 and plus at 1829",
                    [-((-x) * 10**6 // S) for x in (result[0][0], result[1][1])],
                )
            proven.append(ids)
        print(
            "Euclidean radius in hundredths",
            pct,
            "disjoint triples",
            len(proven),
            "distance cases",
            metric,
        )
        print(proven if pct == 4 else [i for i, a, b in proven])
        assert len(proven) == {1: 43, 4: 26, 6: 18, 10: 9}[pct]
        if pct == 4:
            assert (251, 410, 1829) in proven


if __name__ == "__main__":
    from passage import frames

    motion(frames()[-1])
