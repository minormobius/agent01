"""Exact tests for the ramified loop argument. Jets have zero constant."""

from fractions import Fraction as Q
from itertools import product


def identity(n):
    return [0, 1] + [0]*(n-1)


def compose(f, g):
    """f(g(t)) modulo t^(n+1)."""
    n = len(f)-1
    assert len(f) == len(g) and f[0] == g[0] == 0
    out = [0]*(n+1)
    terms = [(i, v) for i, v in enumerate(g) if v]
    for a in reversed(f):
        tmp = [a] + [0]*n
        for j, x in enumerate(out):
            if x:
                for i, v in terms:
                    if i+j <= n:
                        tmp[i+j] += x*v
        out = tmp
    return out


def inverse(f):
    n = len(f)-1
    assert f[1] == 1
    g = identity(n)
    for i in range(2, n+1):
        g[i] = -compose(f, g)[i]
    assert compose(f, g) == compose(g, f) == identity(n)
    return g


def depth(f):
    assert f[:2] == [0, 1]
    return next((i-1 for i, a in enumerate(f) if i > 1 and a), len(f)-1)


def test():
    n = 17
    jets = []
    for a, b in product(range(1, 8), (-2, 1)):
        f = identity(n)
        f[a+1] = b
        f[a+2] = -1
        jets.append((f, inverse(f)))
    count = 0
    for (f, inv_f), (g, inv_g) in product(jets, repeat=2):
        a, b = depth(f), depth(g)
        c = compose(compose(f, g), compose(inv_f, inv_g))
        assert depth(c) >= a+b
        assert c[1+a+b] == (a-b)*f[a+1]*g[b+1]
        count += 1
    print(count, "commutator orders and leading coefficients through degree", n)

    (f, inv_f), (g, _) = jets[1], jets[3]
    # t = x^(1/q). Start with depth 2, lose no leading term.
    for k in range(2, 16):
        assert depth(g) == k
        assert all((Q(q+k, q) >= Q(4, 3)) == (3*k >= q) for q in range(1, 101))
        g = compose(compose(f, g), compose(inv_f, inverse(g)))
    assert depth(g) == 16
    print("Nested commutator depth 2 to 16, 1400 ramification tests")

    # One tangency at t=0. The first point moves vertically,
    # the second horizontally by the analytic amount s=1-sqrt(1-t²).
    # In the second test both tangents vanish axially.
    for i in range(1, 257):
        u = Q(i, 1024)
        t, s = 2*u/(1+u*u), 2*u*u/(1+u*u)
        assert (1-s)**2+t*t == 1
        assert Q(1, 2) < s/(t*t) < Q(3, 5)
        # X=(t²,t,0), Y=(1,0,s) gives s²=t²-t⁴.
        v = t*(1-s)
        assert (1-t*t)**2+t*t+v*v == 1 and v > 0
    print("512 exact matched pairs including a square-root inverse")

    # Faces abc, abd share unmarked ab. Record which of a,b
    # meet a second unmarked edge in each incident triangle.
    allowed = []
    for a, b, c, d in product((0, 1), repeat=4):
        if not ((a or b) and (c or d)):
            continue  # a lone unmarked side is impossible
        if a*c or b*d:
            continue  # no common nonzero normal
        allowed.append((a, b, c, d))
    assert allowed == [(0, 1, 1, 0), (1, 0, 0, 1)]
    print("Two alternating transitions out of 16 patterns")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    test()
