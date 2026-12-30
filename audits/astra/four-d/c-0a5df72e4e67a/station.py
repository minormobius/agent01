"""Five-mark constrained contact, using the six quadratic cross-product components."""

from ast import literal_eval, parse, Assign
from pathlib import Path
from flint import arb_mat as M
from vec import R, zero, a, b, k, h, add, sub, cross, mul, frame, norm2
from itertools import product

edges = [(0, 1), (0, 2), (1, 2), (0, 3), (2, 3), (2, 4), (3, 4)]
half = R(".5")


def col(ell):
    ell = list(ell)
    return M(len(ell), 1, ell)


def flatten(y):
    return [u for p in y for u in p]


def parts(x):
    return [tuple(x[i : i + 3]) for i in range(0, 15, 3)]


def diagonal(v):
    d = M(len(v), len(v))
    for i, t in enumerate(v):
        d[i, i] = t
    return d


def bar(y):
    m = M(7, 15)
    for j, (u, v) in enumerate(edges):
        for i in range(3):
            m[j, 3 * u + i] = d = y[u][i] - y[v][i]
            m[j, 3 * v + i] = -d
    return m


def quadratic(v, w, i):
    # component i of a cross product is x^T A x / 2
    A = M(15, 15)
    for ell, r in product(range(2), repeat=2):
        for p, q in [(1, 2), (2, 1)]:
            j = 3 * v[ell] + (i + p) % 3
            m = 3 * w[r] + (i + q) % 3
            A[j, m] += (-1) ** (ell + r) * (q - p)
    return A + A.transpose()


forms = [(quadratic((1, 0), (2, 0), i), quadratic((4, 2), (3, 2), i)) for i in range(3)]


def psi(y, dy=None):
    x = col(flatten(y))
    value = R(0)
    grad = M(15, 1)
    H = M(15, 15)
    dH = M(15, 15)
    for A, B in forms:
        u = A * x
        v = B * x
        ell = (x.transpose() * u)[0, 0] / 2
        r = (x.transpose() * v)[0, 0] / 2
        value += ell * r
        grad += u * r + v * ell
        term = u * v.transpose()
        H += A * r + B * ell + term + term.transpose()
        if dy:
            z = col(flatten(dy))
            step = A * z * v.transpose() + u * (B * z).transpose()
            dH += (
                A * (v.transpose() * z)[0, 0]
                + B * (u.transpose() * z)[0, 0]
                + step
                + step.transpose()
            )
    factor = R(4) / 3
    return value * factor, grad * factor, H * factor, dH * factor


def stress(x):
    z = M(15, 15)
    for weight, (i, j) in zip(x[15:22], edges, strict=True):
        for d in range(3):
            u, v = 3 * i + d, 3 * j + d
            z[u, u] += weight
            z[v, v] += weight
            z[u, v] -= weight
            z[v, u] -= weight
    return z


def pos(y, x):
    return [add(p, mul(v, x[27])) for p, v in zip(y, parts(x), strict=True)]


def balls(x):
    W = M(5, 15)
    for i in range(15):
        W[i // 3, i] = x[i]
    return W


def mu(x):
    return diagonal([x[22 + i // 3] for i in range(15)])


def blocks(*rows):
    out = []
    for row in rows:
        t = [p.tolist() for p in row]
        out.extend([sum(p, []) for p in zip(*t, strict=True)])
    return M(out)


def system(y, x, free):
    v = col(x[:15])
    X = pos(y, x)
    phi, G, H, _ = psi(X)
    E = bar(X)
    W = balls(x)
    Z = stress(x) - H
    B = bar(parts(x)) * v * half
    grad = E.transpose() * col(x[15:22]) + W.transpose() * col(x[22:27]) - G
    f = (
        grad.entries()
        + (bar(y) * v + B * x[27]).entries()
        + [(t - 1) / 2 for t in (W * v).entries()]
        + [phi]
    )
    J = blocks(
        (mu(x) + Z * x[27], E.transpose(), W.transpose(), Z * v),
        (E, M(7, 12), B),
        (W, M(5, 13)),
        (G.transpose() * x[27], M(1, 12), G.transpose() * v),
    )
    if free:
        f[24] = x[24]
        for i in range(28):
            J[24, i] = int(i == 24)
    return col(f), J


def rhs(y, x, dy):
    _, g, H, _ = psi(pos(y, x))
    z = col(flatten(dy))
    return col(
        ((H - stress(x)) * z).entries()
        + (-bar(dy) * col(x[:15])).entries()
        + [0] * 5
        + [-(g.transpose() * z)[0, 0]]
    )


def newton(y, free=False, init=None):
    y = [tuple(p.mid() for p in z) for z in y]
    if init is None:
        # Project the objective gradient into the bar null space for a starting direction.
        E = bar(y)
        g = psi(y)[1]
        z = (E * E.transpose()).solve(E * g)
        v = parts((g - E.transpose() * z).entries())
        sizes = [norm2(u).sqrt() for u in v]
        x = flatten([mul(u, 1 / t) for u, t in zip(v, sizes)]) + z.entries() + sizes + [R(0)]
    else:
        x = init
    for _ in range(24):
        f, J = system(y, x, free)
        dx = J.solve(f).entries()
        x = [(a - v).mid() for a, v in zip(x, dx, strict=True)]
        if max(abs(v).upper() for v in dx) < R("1e-29"):
            return x
    raise AssertionError("Newton")


def certify(y, center, free=False, rad=".002", last=None, linear=None):
    # Krawczyk map. C is an exact dyadic matrix. Optionally use centered
    # parameter changes from their partials on the full parameter cell.
    scale = [R(rad)] * 27 + [R(last or rad)]
    z = [R(v, r) for v, r in zip(center, scale, strict=True)]
    f, J = system(y, z, free)
    C = J.mid().inv().mid()
    if linear is None:
        d = -C * system(y, center, free)[0]
    else:
        origin, terms = linear
        d = -C * system(origin, center, free)[0]
        for dy, t in terms:
            d += C * rhs(y, center, dy) * t
    E = diagonal([1] * 28) - C * J
    step = d + E * col([R(0, r) for r in scale])
    assert all(abs(q) < r for q, r in zip(step.entries(), scale, strict=True))
    return [(v + u) for v, u in zip(center, step.entries(), strict=True)]


def deriv(y, x, dy, free=False):
    return system(y, x, free)[1].solve(rhs(y, x, dy)).entries()


def template(r, s=R(0)):
    _, c, e, n = frame(R(".85"), r)
    L = (1 - c[2] * c[2]).sqrt()
    j = sub(c, b)
    ell = add(mul(j, half - h * c[2] / L), mul(k, h / L))
    m = cross(ell, j)
    p = add(ell, mul(j, -half))
    u = (1 - s * s).sqrt()
    D = add(mul(e, half), mul(p, u), mul(m, s))
    cp = (R(1), -half / h, -(r - half * c[1] / h) / c[2])
    Lp = -c[2] * cp[2] / L
    pp = add(
        mul(sub(k, mul(j, c[2])), -h * Lp / (L * L)), mul(add(mul(j, cp[2]), mul(cp, c[2])), -h / L)
    )
    mp = add(cross(pp, j), cross(p, cp))
    Dr = add(mul(cp, half), mul(pp, u), mul(mp, s))
    Ds = add(m, mul(p, -s / u))
    return (
        [zero, a, b, c, D],
        [zero, zero, zero, cp, Dr],
        [zero] * 4 + [Ds],
        L,
        Lp,
        m,
        mul(p, -1 / u**3),
    )


def original(path):
    data = next(
        literal_eval(t.value)
        for t in parse(Path(path).read_text()).body
        if isinstance(t, Assign) and t.targets[0].id == "POINTS"
    )
    return [tuple(R(u, 10**6) / 10**15 for u in data[j]) for j in (2, 1, 3, 4, 5, 0)]


def interval(x, places=10):
    den = 10**places
    return int((x * den).lower().floor().unique_fmpz()), int((x * den).upper().ceil().unique_fmpz())
