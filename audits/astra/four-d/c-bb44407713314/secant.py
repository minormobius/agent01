"""Displacement constraints. Pivot last at P. Differentiate through the vector solves."""

from boxes import rat, box, unit, add, sub, mul, cross, dot, norm2
from paths07 import normal
from itertools import combinations_with_replacement as pairs

zero = rat(0)
one = rat(1)
dim = 5


# Linear and quadratic Taylor coefficients on selected coordinate directions.
class Series:
    def __init__(self, v, d, dd):
        self.v = v
        self.d = d
        self.dd = dd

    def __add__(s, t):
        if isinstance(t, int):
            return Series(s.v + t, s.d, s.dd)
        return Series(s.v + t.v, add(s.d, t.d), add(s.dd, t.dd))

    __radd__ = __add__

    def __neg__(s):
        return s * (-1)

    def __sub__(s, t):
        return s + (-t)

    def __rsub__(s, t):
        return t + (-s)

    def __mul__(s, t):
        if isinstance(t, int):
            return Series(s.v * t, mul(s.d, t), mul(s.dd, t))
        a, b = s.v, t.v
        return Series(
            a * b, add(mul(s.d, b), mul(t.d, a)), add(mul(s.dd, b), mul(t.dd, a), mix(s.d, t.d))
        )

    __rmul__ = __mul__

    def inv(s):
        # Solve s*q=1 coefficient by coefficient
        q = s.v.inv()
        d = mul(s.d, -q * q)
        return Series(q, d, mul(add(mul(s.dd, q), mix(s.d, d)), -q))

    def sqrt(s):
        # Solve q*q=s
        q = s.v.sqrt()
        f = (2 * q).inv()
        d = mul(s.d, f)
        return Series(q, d, mul(sub(s.dd, mix(d, d)), f))


def mix(d, f):
    return tuple(d[i] * f[j] if i == j else d[i] * f[j] + d[j] * f[i] for i, j in columns)


def series(domain, linear, second):
    global columns
    columns = list(pairs(second, 2))
    return tuple(
        Series(t, tuple(one if i == j else zero for j in linear), (zero,) * len(columns))
        for i, t in enumerate(domain)
    )


def geometry(domain):
    u, t, w, r, z = domain
    v = r * 0
    half = (v + 2).inv()
    h = (v + 3).sqrt() * half
    a = (v + 1, v, v)
    b = (half, h, v)
    y = (w - half * half) * h.inv()
    o = (half, y, (h * h - y * y).sqrt())
    d = (1 - r) * (2 * h).inv()
    c = (r, d, (1 - r * r - d * d).sqrt())
    N = cross(b, c)

    def tip(x, y, s):
        # midpoint of equal products, then move off the span
        D = dot(x, y)
        if hasattr(D, "lo"):
            assert D.hi < unit
        mid = mul(add(x, y), (2 + 2 * D).inv())
        scale = ((1 - dot(mid, mid)) * (1 - D * D).inv()).sqrt()
        return add(mid, mul(cross(x, y), s * scale))

    p = tip(c, o, -1)
    f = mul(add(b, c, mul(N, 2 * u)), (1 + u * u).inv())
    G = add(b, tip(sub(a, b), sub(f, b), -1))
    end = add(c, tip(sub(p, c), sub(f, c), 1))
    g, ell = sub(G, a), sub(o, a)
    e = cross(ell, g)

    # Rodrigues in a basis of the spoke circle
    def ro(axis, radial, q):
        return add(
            mul(axis, half),
            mul(add(mul(radial, 1 - q * q), mul(cross(axis, radial), 2 * q)), (1 + q * q).inv()),
        )

    R = ro(ell, mul(add(a, o), -half), t)
    J = ro(g, mul(cross(e, g), h * norm2(e).sqrt().inv()), -z)
    T = tip(R, J, -1)
    origin = (v, v, v)
    return dict(
        A=a,
        B=b,
        U=origin,
        O=o,
        C=c,
        P=p,
        F=f,
        G=G,
        L=end,
        R=add(a, R),
        T=add(a, T),
        J=add(a, J),
        S=b,
        Z=c,
        D=origin,
        I=p,
        V=f,
        E=c,
    )


def dual(x, y, z):
    # Columns of the inverse
    v = cross(y, z)
    d = dot(x, v).inv()
    return tuple(mul(q, d) for q in (v, cross(z, x), cross(x, y)))


def combine(M, rhs):
    return add(*(mul(v, k) for v, k in zip(M, rhs, strict=True)))


rows = "D UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b0 AORA AORR ATJJ".split()


def operator(X):
    # First recover every velocity except for one scalar (U along o-a/2).
    # For that scalar propagate one unit change. Close the loop at UPOP.
    a, o, c, b = X["A"], X["O"], X["C"], X["B"]
    k = a[0] * 0
    h = b[1]
    N = cross(b, c)
    axis = sub(o, mul(a, o[0]))
    n0 = cross(o, a)
    A = dual(mul(a, -1), n0, normal(X, "AOR"))
    lift = mul(n0, (h * h).inv())

    def build(label, edges, extra=()):
        bar = [(sub(X[label], X[u]), u) for u in edges]
        co = dual(*[v for v, u in bar], *extra)

        def apply(Y, *rhs):
            terms = [dot(v, Y[i]) for v, i in bar]
            Y[label] = combine(co, terms + list(rhs))

        return apply

    stepO = build("O", "UA", [n0])
    B = build("B", "UA", [normal(X, "BGF")])
    Z = dual(c, sub(c, b), cross(c, X["P"]))
    P = build("P", "UOZ")
    C = build("C", "UB", [mul(normal(X, "CLV"), -1)])
    F = build("F", "BE", [normal(X, "BGF")])
    G = build("G", "ABF")
    R = build("R", "AO", [normal(X, "AOR")])
    J = build("J", "AG", [normal(X, "ATJ")])
    T = build("T", "ARJ")

    def chain(U, A, mo, mb, mz, strain):
        Y = dict(U=U, A=A)
        stepO(Y, mo)
        B(Y, mb)
        Y["Z"] = combine(Z, [dot(c, U), dot(sub(c, b), Y["B"]) + strain, mz])
        P(Y)
        return Y

    change = chain(axis, X["U"], k, k, k, k)
    po = normal(X, "UPO")
    scale = dot(po, change["P"]).inv()

    def act(inps=None):
        if inps is None:
            inp = [k] * 14
            va = mul(sub(o, a), 2)
            vu = mul(a, -1)
        else:
            inp = inps
            va = combine(A, [inp[0], inp[3], inp[11]])
            vu = sub(mul(lift, inp[1]), mul(a, inp[0]))
        Y = chain(vu, va, inp[2], inp[6], inp[4], inp[10])
        r = (inp[5] - dot(Y["P"], po)) * scale
        for key, v in change.items():
            if key != "A":
                Y[key] = add(Y[key], mul(v, r))
        C(Y, inp[8])
        Y["E"] = add(Y["C"], mul(N, inp[9]))
        F(Y, inp[7])
        G(Y)
        R(Y, inp[12])
        J(Y, inp[13])
        T(Y)
        return Y

    return act


def function(domain, linear=range(5), second=range(4)):
    X = geometry(series(domain, linear, second))
    Y = operator(X)()
    result = dot(normal(X, "ART"), Y["T"])
    result.H = {
        (linear[i], linear[j]): v * (2 if i == j else 1)
        for (i, j), v in zip(columns, result.dd, strict=True)
    }
    result.g = dict(zip(linear, result.d, strict=True))
    return result


def output(v, d=10**12):
    return v.lo * d // unit, -(-v.hi * d // unit)


def sheet(domain):
    X = geometry(domain)
    act = operator(X)
    a, j = normal(X, "ART"), normal(X, "AJG")
    V = [act([one if i == n else zero for i in range(14)]) for n in range(14)]
    return X, [dot(a, v["T"]) for v in V], [dot(j, v["A"]) for v in V]


r0 = rat(-372359, 10**6)
seed = tuple(rat(v, 10**12) for v in (341683934331, 466961401795, 858877961911)) + (r0, zero)
region = (
    box(".341384", ".341984", 1),
    box(".462", ".472", 2),
    box(".858875", ".858900"),
    box("-.37235901", "-.37235899"),
    box("-.002", ".002", 3),
)


def branch(domain):
    X, aa, jj = sheet(domain)
    v = normal(X, "AGB")
    o = X["O"]
    assert o[2].lo * 2 > unit
    assert v[0].hi < 0 < v[2].lo and (v[1] * o[1] + v[2] * o[2]).hi < 0
    for i, k in ("UR", "OT", "RJ", "TG", "JB"):
        assert norm2(sub(X[i], X[k])).lo > 0
    H = mul(normal(X, "CLV"), -1)
    assert dot(H, normal(X, "UBC")).lo > 0 and dot(H, sub(X["B"], X["C"])).lo > 0
    e = cross(sub(o, X["A"]), sub(X["G"], X["A"]))
    assert (4 * X["B"][1] * norm2(e).sqrt() - 2 * (1 + domain[4] * domain[4])).lo > 0
    assert max(v.hi for v in aa[1:]) < 0
    assert jj[3].hi < 0 and jj[11].hi < 0


def signs():
    from boxes import cover
    from fractions import Fraction

    branch(region)
    domain = (*region[:2], box(".858875", ".8589", 3))

    def concave(u, t, w, _):
        h = function((u, t, w, region[3], zero), (0, 1), (0, 1)).H
        a, b, c = h.values()
        assert a.hi < 0 and (a * c - b * b).lo > 0

    print("Hessian cells", cover(domain, concave, (16, 1)), flush=True)
    total = 0
    for i in range(-4, 4):
        z = box(Fraction(i, 2000), Fraction(i + 1, 2000))

        def monotone(u, t, w, _):
            f = function((u, t, w, region[3], z), (2, 4), ())
            assert all(d.hi < 0 for d in f.d)

        total += cover(domain, monotone, (16, 1))
    print("Monotonicity cells", total, flush=True)


if __name__ == "__main__":
    signs()
