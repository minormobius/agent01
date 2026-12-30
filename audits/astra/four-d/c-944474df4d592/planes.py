"""Search for new separating directions and separately test the supplied ones."""

from fractions import Fraction as F
from itertools import combinations, product
from inverse import dot, one, sub


def cross(u, v):
    a, b, c = u
    d, e, f = v
    return (b * f - c * e, c * d - a * f, a * e - b * d)


def feasible(rows, edge, target):
    # Cut the unit cube by half spaces. Seek an extreme point by exact 3x3 solves.
    cuts = [(r, target) for r in rows]
    for k, s in product(range(3), (-1, 1)):
        cuts.append((tuple(s * int(i == k) for i in range(3)), -1))
    fixed = [] if edge is None else [(edge, 0)]
    for active in combinations(cuts, 3 - len(fixed)):
        (a, p), (b, q), (c, r) = fixed + list(active)
        det = dot(a, cross(b, c))
        if not det:
            continue
        v = tuple(
            (p * i + q * j + r * k) * (1 if det > 0 else -1)
            for i, j, k in zip(cross(b, c), cross(c, a), cross(a, b))
        )
        if max(map(abs, v)) > abs(det):
            continue
        if all(dot(x, v) >= target * abs(det) for x in rows):
            assert edge is None or dot(edge, v) == 0
            return True
    return False


def check(D, Q, P, U, T, rho, M, delta, err):
    order = {(i, j): c for i, j, *c in D["order"]}
    apart = {(i, j): c for i, j, *c in D["apart"]}
    assert len(order) == len(D["order"]) == 864 and len(apart) == len(D["apart"]) == 3138

    def sides(f):
        return [sub(P[a], P[b]) for a, b in combinations(f, 2)]

    def normal(f):
        a, b, _ = sides(f)
        return cross(a, b)

    def gap(n, f, g):
        return min(dot(n, P[b]) for b in g) - max(dot(n, P[a]) for a in f)

    speed = min(dot(normal(f), U[x]) for f in T for x in f)
    assert F(speed, Q**3) > F(30, 1000) > 30 * rho * M + 4 * delta
    piv = F(1)
    dist = F(1)
    sep = F(1)
    ct = [0, 0, 0]
    for i, j in combinations(range(len(T)), 2):
        f, g = T[i], T[j]
        com = sorted(set(f) & set(g))
        if not com:
            ct[0] += 1
            axis = apart.pop((i, j))
            dist = min(dist, F(gap(axis, f, g), Q * one(axis)))
            normals = [normal(f), normal(g)]
            normals.extend(cross(a, b) for a, b in product(sides(f), sides(g)))
            # No proposed axes are needed for this search.
            best = max(F(max(gap(n, f, g), gap(n, g, f)), Q * one(n)) for n in normals if one(n))
            sep = min(sep, best)
            continue
        o = P[com[0]]
        e = None if len(com) == 1 else sub(P[com[1]], o)
        for a, b in ((i, j), (j, i)):
            ct[len(com)] += 1
            rows = (
                [sub(o, P[k]) for k in T[a] if k not in com]
                + [sub(P[k], o) for k in T[b] if k not in com]
                + [U[k] for k in com]
            )
            assert feasible(rows, e, 178 * Q // 10000)
            n = order.pop((a, b))
            if e is not None:
                # Eliminate the component along e with integer arithmetic.
                n = tuple(x * dot(e, e) - y * dot(n, e) for x, y in zip(n, e))
                assert dot(n, e) == 0
            piv = min(piv, F(min(dot(r, n) for r in rows), Q * max(map(abs, n))))
    assert ct == [3138, 648, 216] and not order and not apart
    assert piv > F(178, 10000) > err and dist > F(9999, 100000) > 2 * rho and sep > 2 * rho
    assert sep > F(138, 1000) and dist < F(1, 10) and piv < F(179, 10000)
    assert F(speed, Q**3) > F(3043, 100000)
    print("disjoint, directed vertex, directed edge", ct)
    print("least raw normal rate", float(F(speed, Q**3)))
    print("directed margin: data", float(piv), "fresh solves >= 0.0178")
    print("gap / L1: data", float(dist), "independent axes", float(sep))
