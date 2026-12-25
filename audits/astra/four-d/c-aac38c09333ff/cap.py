"""A min-weighted column on P15's exact fixed disk, plus a face limit."""

from fractions import Fraction as F
from pathlib import Path
import json
import sys

assert __debug__
path = Path(sys.argv[1]) / "seven/papers/p15/disk4.json"
z = json.loads(path.read_bytes())
Q, V, W = z["Q"], z["V"], z["W"]
assert Q == 10**220
assert {v for t in z["T"] if 0 in t for v in t} == set(range(8))
assert set(z["slow"]) & set(range(8)) == {1, 2, 6, 7}
# q=10^-16. Bound errors of corrected V + q W by 10^-100 per
# coordinate (see the P15 rank proof), using a wider 10^-60 here.
scale = 10**16
D = Q * scale
pad = D // 10**60
bounds = []
for i in range(8):
    v = [abs(scale * a + b) for a, b in zip(V[i], W[i], strict=True)]
    bounds.append((sum(max(0, x - pad) ** 2 for x in v), sum((x + pad) ** 2 for x in v)))
    assert bounds[-1][0] > 0


def root(x):
    # Enclose min(1,x^(1/40)) with a rational grid (s=1/20).
    if x >= 1:
        return F(1), F(1)
    d = 10**14
    lo, hi = 0, d
    c = x.numerator * d**40
    while hi - lo > 1:
        m = (lo + hi) // 2
        if m**40 * x.denominator <= c:
            lo = m
        else:
            hi = m
    return F(lo, d), F(hi, d)


def value(k):
    low = high = F(0)
    zl = zh = F(0)
    for u, v in bounds[1:]:
        a, b = F(u, bounds[0][1]), F(v, bounds[0][0])
        w0, w1 = min(1, k * root(a)[0]), min(1, k * root(b)[1])
        terms = [w * (x - 1) / (x + 1) for w in (w0, w1) for x in (a, b)]
        low += min(terms)
        high += max(terms)
        zl += w0
        zh += w1
    assert high - low < F(1, 10**12)
    print(
        "k",
        k,
        "edge sum",
        format(float((low + high) / 2), ".10f"),
        "sum Z",
        format(float(zl), ".10f"),
    )
    return low, high, zl, zh


a, b, c, d = value(1)
for k in range(2, 10):
    value(k)
e, f, g, h = value(10)
assert a > F(19, 10) and f < -1 and g == h == 7
# Adding .01 times the growth column cannot reverse either conclusion.
assert a - F(7, 100) > 0 and f + F(3, 100) < 0
print("sign reversal certified, including with growth coefficient 1/100")


# Face speeds (1,epsilon^a,epsilon^b), s->0 and epsilon=s^2.
# tanh(log(epsilon^w)/c) -> -sign(w) for c>0.
def sign(x):
    return (x > 0) - (x < 0)


def contribution(a, b):
    return sign(a) * sign(2 * b - a) + sign(b) * sign(2 * a - b)


assert [contribution(2, b) for b in [1, 2]] == [1, 2]
print("unit limiting weights, ts*th3 face sum", contribution(2, 1), "or", contribution(2, 2))
