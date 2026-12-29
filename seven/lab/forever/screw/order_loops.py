"""Rational checks of the tests in order_loops.md. Uses the standard library."""

from fractions import Fraction as Q
from itertools import combinations
from random import Random

from rank import surface


def midpoint():
    # Generate two nonconstant curves at exactly unit distance. Use the
    # x coordinates at the two ends as the two different scalar charts.
    def pair(t):
        u = (1-t*t)/(1+t*t)
        v = 2*t/(1+t*t)
        assert u*u+v*v == 1
        return (2*t, t*t), (2*t+u, t*t+v)

    def sub(a, b):
        return [i-j for i, j in zip(a, b, strict=True)]

    def dot(a, b):
        return sum(i*j for i, j in zip(a, b, strict=True))

    def slope(a, b):
        return [v/(b[0]-a[0]) for v in sub(b, a)]

    samples = [pair(Q(i, 128)) for i in range(33)]
    count = 0
    for (x, y), (u, v) in combinations(samples, 2):
        B = [(a+b)/2 for a, b in zip(sub(y, x), sub(v, u), strict=True)]
        ratio = dot(B, slope(x, u))/dot(B, slope(y, v))
        assert ratio == (v[0]-y[0])/(u[0]-x[0]) > 0
        count += 1
    print("Exact unit-edge secant ratios", count)


def secants():
    # Distortion uses log ratios. Check its product and reciprocal
    # identities directly with positive rational slope ratios.
    def D(x, y):
        a, b, c = x
        d, e, f = y
        u, v = (e-d)/(b-a), (f-e)/(c-b)
        assert min(u, v) <= (f-d)/(c-a) <= max(u, v)
        return u/v

    rng = Random(379048)
    for _ in range(2048):
        x, y, z = [list(map(Q, sorted(rng.sample(range(200), 3)))) for _ in range(3)]
        assert D(x, z) == D(x, y)*D(y, z)
        assert D(x, y)*D(y, x) == 1

    # A contracting orbit accumulating on two fixed endpoints. Its
    # rational map in units of one interval is t -> a*t/(1+(a-1)*t).
    # The odds multiply by a in both time directions.
    triples = advances = 0
    for k in range(1, 41):
        length = Q(1, k**3)
        a = 1 + Q(1, k)
        step = length/k
        orbit = [Q(0)]
        for n in range(-8*k, 8*k+1):
            odds = a**n
            t = odds/(1+odds)
            w = a*t/(1+(a-1)*t)
            # Both slopes with the fixed endpoints straddle 1.
            assert D([Q(0), t, Q(1)], [Q(0), w, Q(1)]) == a
            assert 0 < (w-t)*length <= step
            orbit.append(t*length)
            triples += 1
        orbit.append(length)
        # Complete either tiny missing tail at mesh at most step.
        def fill(u, v):
            while v-u > step:
                u += step
                yield u

        pts = [Q(0), *fill(0, orbit[1]), *orbit[1:-1],
               *fill(orbit[-2], length), length]
        sampled = [pts[0]]
        for x, y in zip(pts, pts[1:]):
            assert 0 < y-x <= step
            if y-sampled[-1] > step:
                assert y-sampled[-1] <= 2*step
                sampled.append(y)
        assert 2*step*len(sampled) >= length
        advances += len(sampled)
    print("2048 composition checks, fixed-end triples", triples, "packed", advances)


def cuts():
    # Test (1) on a closed genus-two surface. The randomly selected
    # good graph consists of trees with at most one extra edge each.
    edges, _, _ = surface()
    rng = Random(379049)
    count = 0
    for _ in range(8):
        parts = [{i} for i in range(12)]
        cycles = set()
        kept = set()
        rng.shuffle(edges)
        for e in edges:
            i, j = e
            a, b = parts[i], parts[j]
            if a == b:
                if cycles & a:
                    continue
                cycles.add(i)
            else:
                if cycles & a and cycles & b:
                    continue
                merged = a | b
                for k in merged:
                    parts[k] = merged
            kept.add(e)
        assert len(kept) == 12
        for mask in range(1 << 12):
            a = {i for i in range(12) if mask >> i & 1}
            cut = sum((i in a) != (j in a) for i, j in edges)
            bad = sum(i in a and j in a for i, j in set(edges)-kept)
            assert (cut+2*bad)**2 >= 5*len(a)**2
            count += 1
    assert (2235060+2*503)**2 < 5*10**12
    print("Edge deletion counts", count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    midpoint()
    secants()
    cuts()
