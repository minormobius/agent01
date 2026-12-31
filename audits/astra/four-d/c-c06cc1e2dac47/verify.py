"""Exact checks in the tetrahedron basis. No imports from either proof."""

from fractions import Fraction as Q
from itertools import product, combinations, permutations


def pair_tests():
    # One side can shut by q=b at either B or C. The opposite side
    # then cannot have a return at either end, by the AX bar.
    def lists(pc, re, A):
        for q, s in product("be-", "bc-"):
            may = (True, q == "b", pc, q == "e", s == "c", re, s == "b")
            for bits in product((1, -1), repeat=6):
                f = (1,) + bits
                changes = {j for j in range(7) if f[j] != f[j - 1]}
                if any(not may[j] or not ({(j - 1) % 7, (j + 1) % 7} & changes) for j in changes):
                    continue
                # The complete A star must continue a change away from open AX.
                if A in changes and may[2 if A == 3 else 5]:
                    continue
                yield (q == "b", s == "b", q == "e", s == "c", f)

    n = 0
    for pc, re, A in product((0, 1), (0, 1), (3, 4)):
        for left, right in product(lists(pc, re, A), repeat=2):
            if left[-1][-1] != right[-1][-1]:
                continue
            if any(t[0] for t in (left, right)) and any(t[1] for t in (left, right)):
                continue
            if left[-1][-1] < 0 and any(left[j] and right[j] for j in (0, 1)):
                continue
            for qb, sb, qe, sc, f in (left, right):
                assert f[-1] == 1
                if not pc:
                    assert f[1:3] == (1, 1)
                if not re:
                    assert f[4:6] == (1, 1)
                if f[3] < 0:
                    assert not (pc and re) and (pc or qe) and (re or sc)
                if pc and not re and sb:
                    assert f[3] == 1
            n += 1
    print("paired sign/return lists (superset)", n)

    # Heights of left, middle, right faces in copies 1 and 2
    def chain(left, m, r):
        return (left - m) * (m - r) > 0

    orders = []
    for a, b, c, d, e, f in permutations(range(6)):
        if chain(a, b, c) and chain(d, e, f) and b < e and a > d and c > f:
            orders.append((a, b, c, d, e, f))
            assert (a > b) == (d > e)
            for old, new in [(a, d), (c, f)]:
                assert (new > e and old > new) or (old < b and new < old)
    assert orders
    print("monotone height orders with prescribed signs", len(orders))


def dot(v, w):
    return Q(sum(x * y for x, y in zip(v, w)) + sum(v) * sum(w), 2)


def reflect(v):
    x, y, z = v
    return -x - y - z, y, z


def geometry():
    # Coefficients relative to b,c,e. h = 2 sqrt(2) n, on the two generating rays.
    k = (-1, -1, 3)
    for i, j in [(1, 0), (0, 1)]:
        h = (-i - 3 * j, j - i, 3 * i + j)
        assert dot(h, (0, 1, 0)) == dot(h, (i, 0, j)) == 0
        assert dot(h, h) == 6 and dot(k, h) == 2 * (3 * i + j)
        # -h is in the open cone from the projection of b to that of -e.
        x, y, z = h
        assert -x > 0 and z > 0 and x + 2 * y + z == 0
        # 2 sqrt(2) times the inward normals on the two faces at ce.
        nb = (3, -1, -1)
        nc = reflect(nb)
        assert dot(nb, h) == 2 * (-i - 3 * j)
        assert dot(nc, h) == 2 * (j - i)
        assert dot(nb, reflect(h)) == dot(nc, h)
        assert dot(nc, reflect(h)) == dot(nb, h)
    # Intersection at C, in basis (-b,c-b,e-b). q is k in original coordinates.
    t = reflect(k)
    assert t == (-1, -1, 3) and dot(t, t) == 6 and dot(k, nc) == -2
    for fixed in (2, 3, 4):
        r, s, h = -t[0], fixed + t[1], t[2]
        assert min(r, s, h) > 0
    print("exit rays, reflection, C crossing", t, "free coefficient > 1")


def vertices(d, rows):
    # Half-spaces (constant, coefficients) >= 0.
    for choice in combinations(rows, d):
        a = [list(map(Q, r[1:] + (-r[0],))) for r in choice]
        for i in range(d):
            p = next((j for j in range(i, d) if a[j][i]), None)
            if p is None:
                break
            a[i], a[p] = a[p], a[i]
            a[i] = [x / a[i][i] for x in a[i]]
            for j in range(d):
                if j != i:
                    a[j] = [x - a[j][i] * y for x, y in zip(a[j], a[i])]
        else:
            v = tuple(r[-1] for r in a)
            if all(r[0] + sum(x * y for x, y in zip(v, r[1:])) >= 0 for r in rows):
                yield v


def bounds():
    # Closed relaxation at B. u>=w, (1), and w+2x >= 7/8.
    B = [(0, 0, 1), (0, 1, -1), (3, -2, -3), (-15, 16, 16)]
    # C has x<=0, w+x >= 7/8.
    C = [(0, 1, 0), (0, 0, 1), (1, -2, -1), (-11, 8, 12)]
    xb = min(u + (w - 1) / 2 for u, w in vertices(2, B))
    xc = max((1 - w) / 2 - u for u, w in vertices(2, C))
    kc = min((2 - u - w) / 2 for u, w in vertices(2, C))
    # beta=1. c_B motion coefficients A,G,Z, with Z eliminated by BP.
    # 2H=2-u-w, 2E=u-1+2w, Z=2H-2A-G. Enforce z.Vc >= 2E.
    rows = [r + (0, 0) for r in B] + [(0, 0, 0, 1, 0), (0, 0, 0, 0, 1), (6, -4, -6, -3, -1)]
    maxima = []
    for sign in (-1, 1):
        half = tuple(sign * t for t in (2, -1, -1, -2, -1))
        vals = []
        for u, w, A, G in vertices(4, rows + [half]):
            Z = 2 - u - w - 2 * A - G
            V = (A, G, Z)
            assert dot(V, (0, 0, 1)) >= u - 1 + 2 * w
            # lambda*w*D contribution bounded above by max(0,Z/2).
            vals.append(dot(V, (0, 1, 0)) + max(0, Z / 2))
        maxima.append(max(vals))
    print("xB min, -xC max, K/chi min, K/beta ceilings by sign", xb, xc, kc, *maxima)
    assert xc / xb == Q(8, 39) < Q(3, 14) < kc / max(maxima) == Q(16, 53)
    print("incompatible ratios even with weak bounds", xc / xb, kc / max(maxima))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    pair_tests()
    geometry()
    bounds()
