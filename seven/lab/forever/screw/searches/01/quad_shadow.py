"""Integer bounds for quad_shadow.md. From here run python3 -BS quad_shadow.py."""
from bisect import bisect_left
from collections import Counter
from fractions import Fraction as Fr
from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from shadow import ratio_table

if not __debug__:
    raise RuntimeError("Run with assertions enabled")


def charges():
    """Repeat shadow.py's face bound, keeping the two largest charges too."""
    low, ratio = ratio_table()
    n, m = 128, 512
    pair = triple = 0
    for i in range(n):
        den = 4 * (3*n*n + i*i)
        # Ordered upper bounds on the three squared cosines, denominator den.
        c = (12*n*n, 3*(n+i+1)**2, 3*(n-i)**2)
        assert c[0] >= c[1] >= c[2]
        for j in range(3*m//4):
            a = []
            for k in c:
                b = 4*(j+1)*den + 4*(3*m-4*j)*k
                root = 1 + isqrt(10**12*b // (3*m*den))
                z = 1 + 10**12*(j+1)*b // (3*m*m*den)
                a.append(2 * root * ratio[bisect_left(low, z)])
            pair = max(pair, sum(a[:2]))
            triple = max(triple, sum(a))
    assert pair < 7*10**12 and triple < 91*10**11
    # Constants for the two-triangle replacement in section 4.
    pi_lo, pi_hi = Fr(314159, 100000), Fr(314160, 100000)
    C, K = Fr(445, 100), 7
    assert C**2 > 2*pi_hi**2
    assert K*K-C*(K-C) < (2*pi_lo-Fr(K, 50))**2
    print("two and three corner bounds, denominator 10^12", pair, triple)


Q = 1 << 32
ONE = (Q, Q)


# Each pair represents inclusive bounds with denominator Q.
def add(a, b):
    return a[0]+b[0], a[1]+b[1]


def sub(a, b):
    return a[0]-b[1], a[1]-b[0]


def scale(k, a):
    assert k >= 0
    return k*a[0], k*a[1]


def mul(a, b):
    p = a[0]*b[0], a[0]*b[1], a[1]*b[0], a[1]*b[1]
    return min(p)//Q, -(-max(p)//Q)


def sq(a):
    l, h = a
    return (0 if l <= 0 <= h else min(l*l, h*h)//Q), -(-max(l*l, h*h)//Q)


def root(a):
    l, h = a
    assert 0 <= l <= h
    return isqrt(l*Q), isqrt(h*Q)+1


def half(a):
    return a[0]//2, -(-a[1]//2)


def cosine(x, p, q):
    # Dot product of consecutive F images. x is squared half-sum length,
    # p,q are squared projected half-sum and half-difference components.
    r, s = mul(sub(ONE, x), p), mul(x, q)
    base = sub(scale(2, x), ONE)
    return sub(add(base, scale(16, sub(r, s))), scale(32, mul(sub(p, q), add(r, s))))


def costs(x, p, y, z):
    # Each result costs at most this much to subtract from pi/2.
    # Return both the odd-fan cost and the cost if either parity is allowed.
    for d in (add(y, z), sub(y, z)):
        l, h = cosine(x, p, sq(d))
        h = min(Q, h)
        yield max(h*1000, h*1571), min(Q, max(-l, h))*1571


def cover():
    # C=c^2, T=1-w_z^2, S=a^2-b^2, U=w_x^2/T. All in [0,1].
    pending = [((0, Q),)*4 + (0,)]
    totals = Counter()
    depth = 0
    # Units Q*10^5 below. 0.46/18.2 > 1/40.
    pi = Q*314159
    while pending:
        c, t, s, u, d = pending.pop()
        depth = max(depth, d)
        if c[0]+s[0] > Q:
            totals["empty"] += 1
            continue
        rem = sub(ONE, c)
        # f^2 = ((1-C)^2 - S^2) (1-T), decreasing in C,S,T.
        area = isqrt(((Q-c[0])**2-s[0]**2)*(Q-t[0])//Q) + 1
        target = 1820000*area + 46000*Q
        if 4*pi > target:
            totals["area"] += 1
            continue
        a = half(add(rem, s))
        b = (max(0, half(sub(rem, s))[0]), half(sub(rem, s))[1])
        p = mul(a, mul(t, u))
        q = mul(b, mul(t, sub(ONE, u)))
        z = root(mul(c, sub(ONE, t)))
        rows = list(costs(a, p, root(q), z)) + list(costs(b, q, root(p), z))
        odd = 6*pi - 100*sum(r[0] for r in rows)
        any_parity = 7*pi - 100*sum(r[1] for r in rows)
        if min(odd, any_parity) > target:
            totals["angles"] += 1
            continue
        box = [c, t, s, u]
        weights = (10*Q, 10*Q, 3*Q, 6*t[1])
        i = max(range(4), key=lambda k: (box[k][1]-box[k][0])*weights[k])
        l, h = box[i]
        mid = (l+h)//2
        assert l < mid < h
        for child in ((l, mid), (mid, h)):
            box[i] = child
            pending.append((*box, d+1))
        totals["splits"] += 1
    assert sum(totals.values()) == 2*totals["splits"]+1
    print("cover", dict(totals), "maximum depth", depth)


if __name__ == "__main__":
    charges()
    cover()
