"""Bilateral, integer-index coordinates and an independent finite-ball check for P13–15."""

from math import isqrt
from functools import lru_cache, total_ordering
from fractions import Fraction as F

assert __debug__


@total_ordering
class K:
    """a+b sqrt(5) ordered by integer comparisons."""

    def __init__(self, a=0, b=0):
        if isinstance(a, K):
            self.a, self.b = a.a, a.b
        else:
            self.a, self.b = F(a), F(b)

    def __add__(self, o):
        o = K(o)
        return K(self.a + o.a, self.b + o.b)

    __radd__ = __add__

    def __neg__(self):
        return K(-self.a, -self.b)

    def __sub__(self, o):
        return self + (-o)

    def __rsub__(self, o):
        return o + (-self)

    def __mul__(self, o):
        o = K(o)
        return K(self.a * o.a + 5 * self.b * o.b, self.b * o.a + self.a * o.b)

    __rmul__ = __mul__

    def __truediv__(self, o):
        o = K(o)
        n = o.a * o.a - 5 * o.b * o.b
        return self * K(o.a / n, -o.b / n)

    def __rtruediv__(self, o):
        return K(o) / self

    def __pow__(self, n):
        if n < 0:
            return (1 / self) ** (-n)
        r = K(1)
        for _ in range(n):
            r = r * self
        return r

    def __eq__(self, o):
        o = K(o)
        return self.a == o.a and self.b == o.b

    def __lt__(self, o):
        z = self - o
        a, b = z.a, z.b
        if b >= 0:
            return a < 0 and a * a > 5 * b * b
        return a <= 0 or a * a < 5 * b * b

    def __repr__(self):
        return f"({self.a},{self.b})"


root = K(0, 1)
alpha = (3 - root) / 2
t = 1 - alpha
lam = 1 / alpha


@lru_cache(None)
def base(k):
    # floor(k alpha) on *both* sides of zero
    s = isqrt(5 * k * k)
    return (3 * k - (s + 1 if k > 0 else -s)) // 2


def phase(k):
    return k * alpha - base(k)


def start(k):
    return 3 * k - base(k)


def shared(k):
    return base(k + 1) != base(k)


def neighbors(u):
    h, i = u
    j = base(i)
    v = {(h, i - 1), (h, i + 1), (h - 1, j)}
    if shared(i):
        v.add((h - 1, j + 1))
    v.update((h + 1, k) for k in range(start(i) - 1, start(i + 1)))
    assert len(v) == 7
    return v


def step(i, r):
    for _ in range(r):
        i = start(i)
    return i


def layers(i, r, window=None):
    frontier = {(0, i)}
    seen = frontier.copy()
    for n in range(r):
        new = set()
        for u in frontier:
            sites = neighbors(u)
            if window is not None:
                lo, hi = window
                for h, j in sites:
                    assert step(lo, r + h) <= j < step(hi, r + h)
            new.update(sites)
        frontier = new - seen
        seen.update(frontier)
        assert len(frontier) == [7, 21, 56, 147, 385, 1008, 2639, 6909][n]
        yield frontier


def ring(i, r):
    return list(layers(i, r))[-1]


def windows(r):
    # The rotation cuts enumerate all words. Choose one concrete occurrence
    # of each for the BFS, with room on both sides.
    w = 2 * r + 1
    cuts = sorted(phase(-k) for k in range(w + 1)) + [K(1)]
    words = set()
    for a, b in zip(cuts, cuts[1:]):
        i = next(k for k in range(1, 300) if a <= phase(k) < b)
        word = tuple(shared(j) for j in range(i, i + w))
        assert word not in words
        words.add(word)
        yield i, i + w


def kind(i):
    j = base(i)
    if not shared(i):
        return "Q" if shared(j) else "P"
    return "S" if shared(j) or shared(j + 1) else "R"


def R(k):
    # The kth A (zero based) is at floor(k/t) in the grandparent word.
    assert k >= 0
    a = 2 * k - base(k) - int(k > 0)
    assert not shared(a)
    i = start(start(a) + 1) - 1
    assert kind(i) == "R"
    return i


def run(k):
    points = [j for j in range(R(k) + 1, R(k + 1)) if shared(j)]
    assert len(points) in (2, 4) and all(kind(p) == "S" for p in points)
    return points


def finite(nmax):
    # Build actual concentric rings. No asymptotic level model used here.
    adj = [set() for _ in range(8)]
    levels = [[0], list(range(1, 8))]

    def join(i, j):
        adj[i].add(j)
        adj[j].add(i)

    for i in levels[1]:
        join(i, 0)
        join(i, i % 7 + 1)
    for _ in range(2, nmax + 1):
        row = levels[-1]
        new = []
        counts = [5 - len(adj[i]) for i in row]
        for k, i in enumerate(row):
            assert counts[k] in (1, 2)
            for j in range(counts[k] + 1):
                a = len(adj)
                adj.append(set())
                new.append(a)
                join(i, a)
                if j == counts[k]:
                    join(row[(k + 1) % len(row)], a)
        for j, v in enumerate(new):
            join(v, new[j - 1])
        levels.append(new)
    assert all(len(adj[i]) == 7 for i in range(levels[-1][0]))
    return levels, adj


def lower_counts():
    levels, G = finite(11)
    # Include a spare layer for paths via the exterior of the chosen set.
    for n in range(4, 9):
        N = levels[n + 1][0]
        part = set(range(N))
        inner = set(levels[n])
        part.update(i for i in levels[n + 1] if len(G[i] & inner) == 2)
        assert len(part) == N + len(inner)
        pairs = [0, 0, 0]
        partial = 0
        for i in part:
            f = G[i]
            g = set.union(*(G[a] for a in f)) - f - {i}
            partial += len(g & part)
            if i < N:
                e = set.union(*(G[a] for a in g)) - g - f - {i}
                assert len(e) == 56
                for j, layer in enumerate((f, g, e)):
                    pairs[j] += sum(v < N for v in layer)
        print(n, "ball", N, "directed counts", *pairs, "ball plus shared", len(part), partial)
        if n <= 7:
            assert (len(part), partial) == [
                (379, 3500),
                (1002, 9366),
                (2633, 24724),
                (6903, 64932),
            ][n - 4]
