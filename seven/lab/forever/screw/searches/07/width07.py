"""Exact rational plateau endpoints with and without a binding cap."""

from fractions import Fraction as Q
from itertools import pairwise
from math import gcd

from even07 import Model, ceiling, even, inverse_lift

WIDE = Model(Q(1, 4), Q(2), Q(1, 16), Q(3), Q(2))
TIGHT = WIDE._replace(M=Q(11, 20))
SMALL = Model(Q(1, 100), Q(2), Q(53, 20000), Q(503, 1000), Q(199427, 100000))


def piece(a, R, x):
    return max(a * x, R * x + 1 - R)


def convert(model, omega):
    a, R, d, _, _ = model
    f = (R - 1) / (R - a)
    h = (1 - f) * (a / d if omega <= f else R)
    return (R - 1) * h / (h + f - omega)


def base(model, n, k):
    """Return m, b and normalized lengths from the orbit through zero."""
    assert 0 < k < n and gcd(n, k) == 1 and model.d * model.R < model.a
    a, R = model.a, model.R
    m = 0
    b = R ** (1 - n)
    while b < a:
        b *= R / a
        m += 1
    if b == a:
        b = R
        m += 1
    assert 0 <= m < n and a < b <= R
    w = [Q(0)] * n
    w[0] = Q(1)
    i = 0
    for j in range(n):
        t = w[i] * (a if i < m else b if i == m else R)
        i = (i - k) % n
        if j == n - 1:
            assert t == 1 and i == 0
        else:
            w[i] = t
    scale = sum(w)
    return m, b, [x / scale for x in w]


def rotations(model, n, k):
    a, R = model.a, model.R
    m, b, w = base(model, n, k)
    v = sum(w[: n - k])
    width = (1 - a / b) * (R - b) / (R - a) / sum(1 / x for x in w)
    assert sum(w[:m]) + w[m] * (R - b) / (R - a) == (R - 1) / (R - a)
    return v, v + width


def uncapped(model, n, k):
    return tuple(convert(model, v) for v in rotations(model, n, k))


def slow_bounds(model, n, k, side):
    """Generate the cap bounds in clip.md, side 0 lower and 1 upper."""
    a, R, d, M, K = model
    for length in range(n, 0, -1):
        slope = Q(1)
        tilt = constant = Q(0)
        i = k - side
        for _ in range(n):
            contracted = (i - k) % n < length
            s = a if contracted else R
            slope *= s
            tilt = s * tilt + (d if contracted else 1) * (i < k)
            constant = s * constant + (0 if contracted else 1 - R)
            i = (i - k) % n
        if slope >= 1:
            break
        yield ((1 - slope) * M - constant) / (tilt + (1 - slope) / K)


def follow(first, second):
    """Triples code slope, constant and coefficient of y, in that order."""
    l, b, e = first
    m, c, d = second
    return m * l, m * b + c, m * e + d


def rows(model, n, k, side):
    """Compose in time order, switching a single spatial position at a time."""
    a, R, d, _, _ = model
    start = k - side
    step = pow(n - k, -1, n)
    base = 1 << (n - 1).bit_length()
    tree = [(Q(1), Q(0), Q(0))] * (2 * base)

    def leaf(i):
        return base + (i - start) * step % n

    for i in range(n):
        tree[leaf(i)] = (a, Q(0), d * (i < k))
    for i in range(base - 1, 0, -1):
        tree[i] = follow(tree[2 * i], tree[2 * i + 1])
    for length in range(n, 0, -1):
        slope, b, e = tree[1]
        if slope >= 1:
            return
        yield slope, b, e
        i = (k + length - 1) % n
        pos = leaf(i)
        tree[pos] = (R, 1 - R, Q(i < k))
        while pos > 1:
            pos //= 2
            tree[pos] = follow(tree[2 * pos], tree[2 * pos + 1])


def bounds(model, n, k, side):
    for slope, b, e in rows(model, n, k, side):
        yield ((1 - slope) * model.M - b) / (e + (1 - slope) / model.K)


def states(model, n, k, y):
    top = max((b + e * y) / (1 - slope) for slope, b, e in rows(model, n, k, 1))
    a, R, d, _, _ = model
    i = k - 1
    v = [None] * n
    t = top
    for _ in range(n):
        v[i] = t
        t = max(a * t + d * y * (i < k), R * t + 1 - R + y * (i < k))
        i = (i - k) % n
    assert t == top
    assert all(u < w for u, w in pairwise(v))
    assert v[k] == max(
        (b + e * y) / (1 - slope) for slope, b, e in rows(model, n, k, 0)
    )
    return v


def multiplier(model, n, k, y, left):
    a, R, d, _, _ = model
    product = Q(1)
    for i, t in enumerate(states(model, n, k, y)):
        diff = a * t + d * y * (i < k) - (R * t + 1 - R + y * (i < k))
        product *= a if diff > 0 or (diff == 0 and left) else R
    return product


def heights(model, n, k):
    return tuple(
        min(v, min(bounds(model, n, k, side)))
        for side, v in enumerate(uncapped(model, n, k))
    )


def orbit(model, z, omega, n):
    for _ in range(n):
        i = z // 1
        z = i + piece(model.a, model.R, z - i) + omega
    return z


def check(model, n, k):
    a, R = model.a, model.R
    f = (R - 1) / (R - a)
    low, high = rotations(model, n, k)
    p = n - k
    assert (1 - a) * f < low <= high < 1
    assert orbit(model, Q(0), low, n) == p
    assert orbit(model, f, high, n) == p + f
    lo, hi = uncapped(model, n, k)
    u = ((model.d * lo / a if lo <= R - 1 else lo / R) - (1 - R + lo)) / (R - a)
    assert states(model, n, k, lo)[k] == u
    b = base(model, n, k)[1]
    assert multiplier(model, n, k, hi, True) == a / b
    assert multiplier(model, n, k, hi, False) == R / b
    y, z = heights(model, n, k)
    assert model.mean < y <= z < min(model.K * model.M, R)
    assert z == ceiling(model, even(n, k)), (
        model,
        n,
        k,
        y,
        z,
        ceiling(model, even(n, k)),
    )
    for side, h in enumerate((y, z)):
        assert list(bounds(model, n, k, side)) == list(slow_bounds(model, n, k, side))
        v = states(model, n, k, h)
        assert v[k - side] <= model.M - h / model.K
        if h < (lo, hi)[side]:
            assert v[k - side] == model.M - h / model.K
            assert multiplier(model, n, k, h, side == 1) < 1
        N, jump = inverse_lift(model, h)
        errors = []
        for j in range(9):
            start = Q(j, 9)
            w = start
            for _ in range(k):
                w = N(w)
            errors.append(w - start + p)
        assert min(errors) >= 0 if side == 0 else max(errors) <= 0, (
            model,
            n,
            k,
            h,
            errors,
        )
        if side == 0 or v[k - side] == model.M - h / model.K:
            assert errors[0] == 0
        if side == 1:
            assert (y == z) == (not jump and high == low)
    return y, z


CONTACT = WIDE._replace(K=Q(3, 2), M=Q(15, 14))
STRADDLE = WIDE._replace(K=Q(3, 2), M=Q(27, 25))


def approach():
    assert heights(WIDE, 5, 2) == (Q(15, 11), Q(39, 28))
    assert heights(TIGHT, 5, 2) == (Q(2037, 1930), Q(17, 16))
    assert heights(STRADDLE, 5, 2) == (Q(681, 500), Q(39, 28))
    for model, exponents in [(WIDE, (2, 2)), (CONTACT, (3, 3)), (TIGHT, (12, 21))]:
        lo, hi = heights(model, 5, 2)
        if model == CONTACT:
            assert states(model, 5, 2, hi)[1] == model.M - hi / model.K
            assert hi == uncapped(model, 5, 2)[1]
        if model == TIGHT:
            assert multiplier(model, 5, 2, hi, True) == Q(1, 16)
            assert multiplier(model, 5, 2, lo, False) == Q(1, 128)
        for j in (6, 12, 18, 36, 60):
            left = heights(model, 5 * j + 3, 2 * j + 1)[1] - hi
            right = lo - heights(model, 5 * j + 2, 2 * j + 1)[1]
            x = left * 2 ** (exponents[0] * j // 3)
            y = right * 2 ** (exponents[1] * j // 3)
            assert Q(1, 10000) < min(x, y) <= max(x, y) < Q(1, 10)
        print(
            "scaled approach at j=60, lower endpoints / 10^9",
            int(x * 10**9),
            int(y * 10**9),
        )
    _, b, w = base(WIDE, 3, 1)
    assert b == WIDE.R
    slope = 9 / sum(1 / u for u in w)
    for j in (10, 20, 40, 80):
        for sign in (-1, 1):
            n = 3 * j + sign
            gap = abs(rotations(WIDE, n, j)[1] - rotations(WIDE, 3, 1)[1])
            step = Q(1, 3 * n)
            assert abs(gap - step * slope) < 5 * step * step
    print("resonant derivative", slope)


def endpoints(model):
    a, R, d, _, _ = model
    f = (R - 1) / (R - a)
    origin = (1 - a) * f
    assert convert(model, origin) == model.mean
    assert convert(model, Q(1)) == R
    v = model.center
    for y, P in (
        (model.mean, d * model.mean / a),
        (R - 1, d * (R - 1) / a),
        (R - 1, (R - 1) / R),
        (R, Q(1)),
    ):
        u = (P + R - 1 - y) / (R - a)
        out = a * u + P
        assert convert(model, (out - u) / P) == y
        assert max(a * u + d * y, R * u + 1 - R + y) == out
        assert max(a * a * u + d * y, R * a * u + 1 - R + y) == piece(a, R, out)
        if y == model.mean:
            assert u == (1 - origin) * v / a > v
            assert out == (1 - a * origin) * v / a < f


def geometry():
    import band
    import fourth
    import profile07
    from arc07 import ZERO, P, segment

    r = segment(-395085685647, -395085685646, 10**12)
    box = band.check((*band.predictor(r, True), r, ZERO), True, P // 10**21)[0]
    v = profile07.check(box)
    C, G, M, D, E, rho, c4, gamma, F, J, L, j = [
        v[k]
        for k in ("C", "G", "M", "D", "E", "rho", "c4", "gamma", "F", "J", "L", "H")
    ]
    b = F * D.reciprocal()
    ratio = M * (C * gamma - G * c4) * ((C * E - G * D) * rho).reciprocal()
    scale = -G * (J - L * b) * rho * (j * M).reciprocal()
    fourth.bounds("first floor distance / q", scale, 2128223995, 2128223996, 10**10)
    fourth.bounds(
        "second floor distance / (q f)", scale * ratio, 1138980559, 1138980560, 10**10
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for model in (WIDE, TIGHT, SMALL, CONTACT, STRADDLE):
        endpoints(model)
        count = 0
        for n in range(2, 14):
            for k in range(1, n):
                if gcd(n, k) != 1:
                    continue
                check(model, n, k)
                count += 1
        print(count, "reduced frequencies, M =", model.M, "2/5", heights(model, 5, 2))
    approach()
    geometry()
