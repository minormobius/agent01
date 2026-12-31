"""Exact cap tests, full piecewise-linear circle returns, and both endpoint laws."""

from exact import F, height
from math import gcd
from cycles import cycles
from concurrent.futures import ProcessPoolExecutor

a, R, d = F(1, 4), F(2), F(1, 16)
vf = (R - 1) / (R - a)
y0 = (R - 1) * (1 - a) / (1 - a + d * (R - 1))


def lower(v):
    return max(a * v, R * v + 1 - R)


def high(v, y):
    return max(a * v + d * y, R * v + 1 - R + y)


def parameters(M, K):
    return [[(a, F(0), bit * d), (R, 1 - R, F(bit))] for bit in range(2)], [
        (M, -bit / K) for bit in range(2)
    ]


def compare(word, M, K, y):
    # At fixed y compose all lower bounds from one unknown terminal
    # state, intersect the caps immediately and close the cycle.
    upper = M
    low = F(0)
    neutral = False
    terms = {F(1): F(0)}
    for bit in word[::-1]:
        new = {}
        for slope, h in terms.items():
            upper = min(upper, (M - bit * y / K - h) / slope)
            for s, v in [(a, bit * d * y), (R, 1 - R + bit * y)]:
                r = s * slope
                value = s * h + v
                if r not in new or new[r] < value:
                    new[r] = value
        terms = new
    for r, v in terms.items():
        if r == 1:
            if v > 0:
                return -1
            if v == 0:
                neutral = True
        elif r > 1:
            upper = min(upper, v / (1 - r))
        else:
            low = max(low, v / (1 - r))
    if low > upper:
        return -1
    # Every terminal line contains a high and increases strictly with y.
    if neutral or low == upper:
        return 0
    return 1


def inverseG(x, y):
    return min((x - d * y) / a, (x - 1 + R - y) / R)


def rotation(u, y, n, k):
    # Use physical states on the clipped image interval [G(F(u)),G(u)].
    # The omitted part of a full turn is a flat of the inverse.
    low = lower(u)
    start, end = high(low, y), high(u, y)

    def back(v):
        return min(v / a, (v - 1 + R) / R)

    assert 0 < low < u and lower(end) <= start <= end < 1

    def inverse_lift(w):
        j = -((-w) // 1)
        v = u + (w - j) * (u - low)
        while v < start:
            v = back(v)
            j -= 1
        while lower(v) >= start:
            v = lower(v)
            j += 1
        # v now represents w-j. A gap clips to the right endpoint.
        x = inverseG(min(v, end), y)
        assert low <= x <= u
        return j + (x - u) / (u - low)

    for i in range(9):
        w = F(-i, 9)
        z = w
        for count in range(1, 4 * k + 1):
            z = inverse_lift(z)
            assert abs(z - w + F((n - k) * count, k)) <= 1
            if count == k:
                assert z <= w - (n - k)
                if start == lower(end) and n % 3 == 0:
                    assert z == w - (n - k)


def circle(n, k, M, K, y):
    T = inverseG(1, y)
    cap = min(M - y / K, inverseG(min(1, M), y))
    vg = (R - 1 + (d - 1) * y) / (R - a)

    def comm(x):
        return high(lower(x), y) - lower(high(x, y))

    points = sorted(
        {0, T, *[x for x in [vf, vg, inverseG(vf, y), min(vg / a, (vg - 1 + R) / R)] if 0 < x < T]}
    )
    for s, t in zip(points, points[1:]):
        if comm(s) > 0 >= comm(t):
            root = s + (t - s) * comm(s) / (comm(s) - comm(t))
            break
    else:
        raise AssertionError("no crossing")
    u = min(root, cap)
    rotation(u, y, n, k)
    if comm(u) > 0:
        return "cap", 0
    left, right = lower(u), high(u, y)
    width = right - left
    assert width > 0 and high(left, y) == lower(right)

    # Lift the entire return. Split EVERY segment at every crossed seam or corner.
    def lift(x):
        turn = (x - left) // width
        z = x - width * turn
        return turn * width + (high(z, y) if z <= u else lower(z) + width)

    graph = [(left, left), (right, right)]
    for _ in range(n):
        cuts = sorted(
            set(
                v + turn * width
                for v in [left, u, vg, vf]
                if left <= v < right
                for turn in range((graph[0][1] - left) // width, (graph[-1][1] - left) // width + 1)
            )
        )
        more = []
        for (x, w), (xx, ww) in zip(graph, graph[1:]):
            more.append((x, lift(w)))
            for p in cuts:
                if w < p < ww:
                    more.append((x + (p - w) * (xx - x) / (ww - w), lift(p)))
        graph = more + [(right, lift(graph[-1][1]))]
    error = [v - x - (n - k) * width for x, v in graph]
    assert min(error) <= 0 <= max(error)
    identity = all(e == 0 for e in error)
    assert identity == (n % 3 == 0), (n, k, y, identity)
    return ("identity" if identity else "strict"), len(graph) - 1


def even(n, k):
    return tuple(int(j in {i * n // k for i in range(k)}) for j in range(n))


def exhaustive(args):
    M, K = args
    limits = {}
    counts = dict(cap=0, identity=0, strict=0)
    pieces = 0
    for n in range(1, 8):
        for k in range(1, n + 1):
            w = even(n, k)
            h = height(*parameters(M, K), w)
            assert compare(w, M, K, h) == 0
            limits[n, k] = h
            if k < n and gcd(n, k) == 1:
                mode, m = circle(n, k, M, K, h)
                counts[mode] += 1
                pieces += m
    count = 0
    for word in cycles(7):
        assert compare(word, M, K, limits[len(word), sum(word)]) <= 0
        count += 1
    return f"M={M} K={K}, {count} necklaces, 2/5 height {limits[5, 2]}, {counts}, {pieces} return segments"


def endpoints():
    # Tests at and on both sides of the floor threshold, without logarithms.
    for k in [*range(1, 27), 60, 61, 62, 92]:
        w = (1,) + (0,) * k
        j = (2 * k - 1) // 3
        z = R * vf * a ** (k - j) + (1 - vf) / R**j
        for M in (F(4, 3), F(2)):
            assert compare(w, M, F(3, 2), R - z) == 0
        assert compare(w, F(4, 5), F(3, 2), F(6, 5) - F(3, 5 * (2 * 4**k - 1))) == 0
        if k >= 3:
            m, i = divmod(k, 3)
            e = F(252, 169 * (4 + 6 * 2**i) * 4**m - 1456)
            assert compare((0,) + (1,) * k, F(3), F(2), y0 + e) == 0
    print(
        "One low (k>=3) and one high, k=1..26 and 60,61,62,92. All exact caps tight or return bounds tight."
    )


if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=2) as pool:
        for line in pool.map(exhaustive, [(F(3), F(2)), (F(11, 20), F(2))]):
            print(line, flush=True)
    endpoints()
