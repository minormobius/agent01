"""Checks for order_count.md. Uses only integer and rational arithmetic."""

from fractions import Fraction as Q
from itertools import product
from random import Random

from rank import surface


def marks():
    rng = Random(379050)
    edges, _, _ = surface()
    count = 0
    # For a vertex use m on its k surviving markings. In units of
    # one seventh the mean is k*m. Compare all directed minima and
    # a witness per unmarked internal edge.
    for _ in range(1024):
        m = [rng.randrange(1, 64) for _ in range(12)]
        k = [rng.randrange(8) for _ in range(12)]
        mean = [a*b for a, b in zip(m, k)]
        cost = 0
        budget = 0
        for v, w in edges:
            pairs = k[v]*k[w]*min(m[v], m[w])
            assert pairs <= 7*min(mean[v], mean[w])
            if min(k[v], k[w]) and rng.randrange(2):
                cost += min(mean[v], mean[w])
                budget += min(m[v], m[w])
                count += 1
        assert cost <= 7*budget
    assert (7*10**6 - 4764940 + 2*503)**2 < 5*10**12
    print("1024 marking arrays, charged edges", count)


def degree():
    # k = 20 m^2 gives dimension slack 40m^4 + 30m^2 + 1 - 4m.
    for m in range(1, 1001):
        k = 20*m*m
        N = 2*m*k
        choose = (k+1)*(k+2)//2
        dim = (N+1)*(N+2)//2 - (N-4*m+1)*(N-4*m+2)//2
        assert dim <= 4*m*(N+1) < choose
        assert choose - 4*m*(N+1) == 40*m**4 + 30*m*m + 1 - 4*m
    # Match two transverse lines at distance one. The only real
    # horizontal or vertical tangencies of x^2+y^2=1 are on the axes.
    seen = set()
    for t in range(-100, 101):
        x, y = Q(1-t*t, 1+t*t), Q(2*t, 1+t*t)
        assert x*x+y*y == 1
        if not x*y:
            seen.add((x, y))
    seen.add((-1, 0))
    assert len(seen) == 4
    # A union of k lines with different nonzero slopes has exactly
    # k(k-1)/2 crossing points for these intercepts.
    for k in range(2, 33):
        points = {(-(i+j), -i*j) for i in range(1, k) for j in range(i+1, k+1)}
        assert len(points) == k*(k-1)//2
        for x, y in points:
            assert sum(i*x+i*i == y for i in range(1, k+1)) == 2
    print("1000 degree bounds, 4 tangencies, 31 arrangements")


def slopes():
    # Widths can differ across the moving selection threshold.
    # Use log base 2, exponents measured in hundredths.
    checks = 0
    for n, x, y in product(range(1, 21), range(51), range(51)):
        def neglog(t):
            return 18*t if t <= n else 22*t - 4*n
        assert max(neglog(x), neglog(y)) >= 17*max(x, y)
        checks += 1
    print("Smaller payment comparisons", checks)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    marks()
    degree()
    slopes()
