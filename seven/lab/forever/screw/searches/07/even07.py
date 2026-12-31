"""Exact checks for even.md and dense.md. No floating point comparisons."""

from fractions import Fraction as Q
from itertools import product
from math import ceil, floor, gcd
from typing import NamedTuple


class Model(NamedTuple):
    a: Q
    R: Q
    d: Q
    M: Q
    K: Q

    @property
    def mean(self):
        return (self.R - 1) * (1 - self.a) / (1 - self.a + self.d * (self.R - 1))

    @property
    def center(self):
        return self.d * self.mean / (1 - self.a)


def constraints(model, word, y, exhaustive=False):
    """Return valid inequalities T t + E y <= C, exact as a test at y.

    t is the state entering the last step. Each line (p, e, c)
    has value p t + e y - c. For fixed y, equal slopes need only
    the largest intercept. Every retained inequality is valid even
    if the trial y later changes.
    """
    a, R, d, M, K = model
    lines = [(Q(1), Q(0), Q(0))]
    yield -1, 0, 0
    yield 1, 0, 1
    for bit in reversed(word):
        new = []
        for p, e, c in lines:
            yield p, e + bit / K, M + c
            new.append((a * p, a * e + d * bit, a * c))
            new.append((R * p, R * e + bit, R * c + R - 1))
        if exhaustive:
            lines = new
        else:
            keep = {}
            for p, e, c in new:
                keep[p] = max(keep.get(p, ()), (e * y - c, e, c))
            lines = [(p, e, c) for p, (_, e, c) in keep.items()]
    for p, e, c in lines:
        yield p - 1, e, c


def cut(rows, y):
    """Return a strictly smaller upper bound or a feasible witness t."""
    lo = hi = None
    for t, e, c in rows:
        assert e >= 0
        if t == 0:
            if e * y > c:
                return c / e, None
        elif t > 0:
            b, k = Q(c, t), Q(e, t)
            hi = min(hi or (b - k * y, b, k), (b - k * y, b, k))
        else:
            b, k = Q(c, t), Q(e, -t)
            lo = max(lo or (b + k * y, b, k), (b + k * y, b, k))
    if lo[0] <= hi[0]:
        return y, lo[0]
    return (hi[1] - lo[1]) / (hi[2] + lo[2]), None


def ceiling(model, word, exhaustive=False):
    # Start from the expanding row evaluated at zero at any high.
    y = model.R
    while True:
        upper, t = cut(constraints(model, word, y, exhaustive), y)
        if t is not None:
            a, R, d, M, K = model
            x = t
            for bit in reversed(word):
                assert 0 <= x <= min(1, M - bit * y / K)
                x = max(a * x + d * bit * y, R * x + 1 - R + bit * y)
            assert x <= t
            return y
        assert model.mean <= upper < y
        y = upper


def even(n, k):
    positions = {i * n // k for i in range(k)}
    return tuple(int(i in positions) for i in range(n))


def inverse_lift(model, y):
    """The continuous N of even (4) on rational arguments."""
    a, R, d, M, K = model
    assert y > model.mean

    def F(x):
        return max(a * x, R * x + 1 - R)

    def Fi(x):
        return min(x / a, (x + R - 1) / R)

    def G(x):
        return max(a * x + d * y, R * x + 1 - R + y)

    def Gi(x):
        return min((x - d * y) / a, (x + R - 1 - y) / R)

    def compose(f, g):
        return [(p * r, p * s + q) for p, q in f for r, s in g]

    low = [(a, 0), (R, 1 - R)]
    high = [(a, d * y), (R, 1 - R + y)]
    roots = (
        (s - q) / (p - r)
        for p, q in compose(high, low)
        for r, s in compose(low, high)
        if p != r
    )
    T = Gi(1)
    zero = min(x for x in roots if 0 < x < T and G(F(x)) == F(G(x)))
    u = min(zero, M - y / K, Gi(min(M, 1)))
    assert 0 < u < T

    def X(z):
        i = ceil(z)
        v = u + (z - i) * (u - F(u))
        for _ in range(abs(i)):
            v = Fi(v) if i > 0 else F(v)
        return v

    def Z(v):
        assert 0 < v < 1
        i = 0
        while v > u:
            v = F(v)
            i += 1
        while v < F(u):
            v = Fi(v)
            i -= 1
        return i + (v - u) / (u - F(u))

    left, right = Z(G(F(u))), Z(G(u))
    assert left < right <= left + 1

    def N(w):
        i = floor(w - left)
        z = w - i
        return i if z >= right else i + Z(Gi(X(z)))

    return N, right < left + 1


def words(model):
    assert 0 < model.a < 1 < model.R and 0 < model.d < 1
    assert model.center + model.mean / model.K < model.M
    count = distinct = 0
    for n in range(1, 11):
        best = {}
        for word in product((0, 1), repeat=n):
            k = sum(word)
            if not k:
                continue
            count += 1
            if any(word[j:] + word[:j] < word for j in range(1, n)):
                continue
            distinct += 1
            value = ceiling(model, word)
            if n <= 7:
                assert value == ceiling(model, word, True)
            best[k] = max(best.get(k, 0), value)
        for k in range(1, n + 1):
            value = ceiling(model, even(n, k))
            assert value == best[k]
            assert (value == model.mean) == (k == n)
            if k < n:
                N, jump = inverse_lift(model, value)
                w = Q(0)
                for i in range(1, 25):
                    w = N(w)
                    assert abs(w + Q(i * (n - k), k)) <= 1
                if model.d * model.R < model.a and gcd(n, k) == 1:
                    flat = (
                        any(model.a**j * model.R ** (n - j) == 1 for j in range(n + 1))
                        and not jump
                    )
                    # The return exponent must use the reduced period.
                    errs = []
                    for j in range(12):
                        z = Q(j, 12)
                        w = z
                        for _ in range(k):
                            w = N(w)
                        errs.append(w - z + n - k)
                    assert max(errs) <= 0 and ((min(errs) == 0) == flat)
    assert count == 2036
    print(
        "cyclic words",
        count,
        "up to rotation",
        distinct,
        "2/5",
        ceiling(model, even(5, 2)),
    )


def run_rows(model, k):
    # Independent exact reduction with one low. Caps never bind here.
    a, R, d, M, K = model
    assert M >= 1 + R / K
    yield -1, 0, 0
    yield 1, 0, 1
    for j in range(k + 1):
        s = a**j
        t = R ** (j - k)
        charge = d * (1 - s) / (1 - a) + (1 - t) / (R - 1)
        yield s * a - t, charge, (1 - t)
        yield s * R - t, charge, (1 - t) + s * (R - 1)


def run_ceiling(model, k):
    y = model.R
    while True:
        u, t = cut(run_rows(model, k), y)
        if t is not None:
            return y
        assert model.mean < u < y
        y = u


def dense(model):
    for k in range(1, 17):
        assert run_ceiling(model, k) == ceiling(model, (0,) + (1,) * k)
    for k in [*range(3, 20), 90, 91, 92]:
        excess = run_ceiling(model, k) - model.mean
        m, i = divmod(k, 3)
        assert excess == Q(252, 169 * (4 + 6 * 2**i) * 4**m - 1456)
    print("one low, exact formula through k=19 and at k=90,91,92")


def sparse(wide):
    edge = wide._replace(K=Q(3, 2), M=Q(4, 3))
    for k in range(1, 20):
        word = (1,) + (0,) * k
        j = (2 * k - 1) // 3
        loss = Q(8, 7) * edge.a ** (k - j) + Q(3, 7) * edge.R ** (-j)
        assert ceiling(edge, word) == 2 - loss == ceiling(wide, word)
        assert ceiling(edge._replace(M=Q(4, 5)), word) == Q(6, 5) - Q(
            3, 5 * (2 * 4**k - 1)
        )
    print("one high on both sides of the floor threshold through k=19")


def geometry():
    import band
    import fourth
    import profile07
    from arc07 import ZERO, P, segment

    # Same interval and branch as profile07.narrow(..., "C").
    r = segment(-395085685647, -395085685646, 10**12)
    box = band.check((*band.predictor(r, True), r, ZERO), True, P // 10**21)[0]
    v = profile07.check(box)
    C, G, M, D, E, rho, c4, gamma = [
        v[k] for k in ["C", "G", "M", "D", "E", "rho", "c4", "gamma"]
    ]
    x = M * (C * gamma - G * c4) * ((C * E - G * D) * rho).reciprocal()
    fourth.bounds("d R / a at the limiting switch", x, 5351788920, 5351788922, 10**10)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    wide = Model(Q(1, 4), Q(2), Q(1, 16), Q(3), Q(2))
    for data in (
        wide,
        wide._replace(M=Q(11, 20)),
        Model(Q(1, 100), Q(2), Q(53, 20000), Q(503, 1000), Q(199427, 100000)),
        Model(Q(2, 3), Q(7, 6), Q(4, 5), Q(4, 3), Q(1)),
    ):
        words(data)
    for model, pair in (
        (wide, (Q(39, 28), Q(17, 14))),
        (wide._replace(M=Q(11, 20)), (Q(17, 16), Q(469, 480))),
    ):
        assert pair == (ceiling(model, even(5, 2)), ceiling(model, (1, 1, 0, 0, 0)))
    dense(wide)
    sparse(wide)
    geometry()
