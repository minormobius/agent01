"""Alternative interval cover in aspect ratio and larger squared radius. python-flint 0.9.0."""

from flint import arb, ctx
from itertools import product

assert __debug__
ctx.prec = 112
Z, ONE = arb(0), arb(1)
A, B = ONE / 4, 3 * ONE / 4
alpha0 = 2 * arb.pi() / 7


def enclosure(lo, h):
    # Positive and negative endpoint cases for the odd power, 4/5 <= d <= 1.
    assert lo <= h
    L = lo if lo >= 0 else -(((-lo) ** 4).root(5))
    U = h if h <= 0 else (h**4).root(5)
    return L.union(U)


def run(smallx):
    todo = [(Z, ONE, Z, B if smallx else A, 0)]
    out = depth = passed = 0
    least = ONE
    while todo:
        k, K, w, W, d = todo.pop()
        i, j = k * k * w, K * K * W
        if smallx and i > A:
            out += 1
            continue
        if smallx:
            x, X, y, Y = i, min(A, j), w, W
            f, F, g, G = k, K, ONE, ONE
        else:
            x, X, y, Y = w, W, i, j
            f, F, g, G = ONE, ONE, k, K
        assert all(q.is_exact() for q in (x, X, y, Y))
        r, R = (B - Y).sqrt(), (B - y).sqrt()
        s, S = (A - X).sqrt(), (A - x).sqrt()
        c, C = (A + y).sqrt(), (A + Y).sqrt()
        e, E = (B + x).sqrt(), (B + X).sqrt()
        # alpha, beta are in the first quadrant. If dependencies in a wide
        # box give (0,0), use the corresponding trivial one-sided bound.
        lon = 2 * arb.atan2(f, G)
        al = arb.pi() / 2 if g == 0 else arb.atan2(F * R, g * e)
        be = Z if F == 0 else arb.atan2(g * s, F * C)
        a = max(Z, (r * e + s * c).lower())
        b = max(-ONE, (r * e - S * C).lower())
        P = enclosure(a, min(ONE, (R * E + S * C).upper()))
        Q = enclosure(b, min(ONE, (R * E - s * c).upper()))

        # Replace angles using the true ordered powers P>=|Q| BEFORE
        # enclosing each linear coefficient independently.
        def test(u, v):
            return lon - alpha0 + ((u - 938 * (al - be)) * P + (v - 938 * (al + be)) * Q) / 1000

        choices = [test(-403, 543)] if b <= 0 else [test(40, 403), test(-40, 543)]
        if all(t.is_finite() and t > ONE / 50000 for t in choices):
            least = min(least, *(t.lower() for t in choices))
            passed += 1
            depth = max(depth, d)
            continue
        assert d < 27, (d, k, w, choices)
        t = (k + K) / 2
        v = (w + W) / 2
        for (lo, h), (m, n) in product([(k, t), (t, K)], [(w, v), (v, W)]):
            todo.append((lo, h, m, n, d + 1))
    assert least > ONE / 50000
    print("x<=y" if smallx else "y<=x", passed, out, depth, least.str(15))


run(True)
run(False)
