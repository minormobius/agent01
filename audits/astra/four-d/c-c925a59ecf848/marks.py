"""Full bordered systems with three and four active balls, and independent sensitivity solves."""

from fractions import Fraction as F
from flint import arb as B, arb_mat as M
from optimizer import bars, row
from station import col, diagonal, parts, blocks, interval
from vec import dot, add, mul, sub, det, norm2, h, frame, a, b, zero as origin
from tube import scale, cell
from curve import solve, assemble, c, R, W
from sweep import tangent, quadratic
from types import SimpleNamespace as Data


def system(y, k, p):
    n = len(p) - 22
    E = bars(y)
    Wm = M(n, 15)
    for j in range(3 * n):
        Wm[j // 3, 15 - 3 * n + j] = p[15 - 3 * n + j]
    D = diagonal([B(0)] * (15 - 3 * n) + [v for v in p[22:] for _ in range(3)])
    g = row(y, (3, 2)) - row(y, (1, 4)) * k
    v = col(p[:15])
    J = blocks((D, E.transpose(), Wm.transpose()), (E, M(7, 7 + n)), (Wm, M(n, 7 + n)))
    res = (
        (D * v + E.transpose() * col(p[15:22]) - g).entries()
        + (E * v).entries()
        + [(q - 1) / 2 for q in (Wm * v).entries()]
    )
    return col(res), J, g


def stationary(y, k, count):
    m = [tuple(x.mid() for x in w) for w in y]
    # Solve the minimum norm linear bar equations first.
    E = bars(m)
    G = row(m, (3, 2)) - row(m, (1, 4)) * k.mid()
    z = (E * E.transpose()).solve(E * G)
    a0 = parts((G - E.transpose() * z).entries())
    p = (
        [t for pt in a0 for t in mul(pt, 1 / norm2(pt).sqrt())]
        + z.entries()
        + [norm2(pt).sqrt() for pt in a0[2:]]
    )
    for n in range(3, count + 1):
        if n == 4:
            p.insert(22, B(0))
        for i in range(24):
            residual, J, _ = system(m, k.mid(), p)
            p = (col(p) - J.solve(residual)).mid().entries()
            if max(abs(t) for t in residual.entries()) < B("1e-30"):
                break
        assert max(abs(t) for t in residual.entries()) < B("1e-20")
    identity = diagonal([1] * len(p))
    A = J.inv().mid()
    delta = A * system(y, k, p)[0]
    eps = max(abs(v).upper() for v in delta.entries()) * 2 + B("1e-33")
    full = [B(t, eps) for t in p]
    for i in range(5):
        err = identity - A * system(y, k, full)[1]
        if not i:
            assert max(sum(map(abs, j)) for j in err.tolist()) < B(".5")
        change = err * (col(full) - col(p)) - delta
        full = (col(p) + change).entries()
    assert min(full[-3:]) > B(".1")
    assert abs(det(*(sub(y[i], y[0]) for i in (2, 3, 4)))) > 0
    assert abs(det(*(sub(y[i], y[1]) for i in (0, 2, 3)))) > 0
    return full


def mark(r, w, k, k2, count, detail=False):
    o, C, *_ = frame(w, r)
    y = [origin, a, b, o, C]
    p = stationary(y, k, count)
    _, J, G = system(y, k, p)
    v = col(p[:15])
    V = parts(p)
    oc = (B(0), 1 / h, -o[1] / (h * o[2]))
    cc = (B(1), -1 / (2 * h), -(C[0] - C[1] / (2 * h)) / C[2])

    def dA(vec):
        return dot(V[1], vec.entries()[3:6])

    ca = row(y, (1, 4))
    drift = -(ca.transpose() * v)[0, 0]
    lam = (G.transpose() * v)[0, 0]
    rhs = row(V, (3, 2)) - row(V, (1, 4)) * k - ca * (k2 * drift)
    beta = (((rhs - bars(V).transpose() * col(p[15:22])).transpose() * v)[0, 0]) / 2
    dw = dot(oc, sub(V[3], V[2]))
    for i in range(2):
        dw -= p[18 + i] * dot(oc, sub(V[3], V[i]))
    gamma = beta + lam * dw
    z = origin
    out = Data(
        g=(norm2(V[1]) - 1) / 2, U2=norm2(V[0]), B=V[2], mu=p[22], drift=drift, lam=lam, gamma=gamma
    )
    if not detail:
        return out

    def read(dy, eps):
        db = bars(dy)
        dk = -(ca.transpose() * col([q for pt in dy for q in pt]))[0, 0] * k2
        F = row(dy, (3, 2)) - row(dy, (1, 4)) * k - ca * dk - db.transpose() * col(p[15:22])
        h0 = -db * v + bars(V) * v * (B(eps) / 2)
        return dA(J.solve(col(F.entries() + h0.entries() + [0] * count)))

    out.D = dA(J.solve(col([0] * 3 + list(V[1]) + [0] * (len(p) - 6))))
    out.gr = read([z, z, z, mul(oc, k), cc], 0)
    out.ge = read(V[:3] + [add(V[3], mul(oc, lam)), V[4]], 1)
    out.sigma = -out.ge / out.gr
    out.jump = out.gr**2 / out.D
    return out


def ball(p):
    return B(p.c[0], p.rad) / scale


def angles(y, g):
    v = tangent(g)
    return v[W], -quadratic(g.L, v, v) * g.a[W].inv()


def metrics(y, g, n, detail=False):
    return mark(*map(ball, (y[R], y[W], *angles(y, g))), n, detail)


def report():
    for name, r in [("T", "-.3998693752"), ("U", "-.385334915")]:
        y, _ = solve(c(r), name)
        print(name, "r w", *(q.endpoints(17) for q in (y[R], y[W])))
        ks = []
        for mode in ("inside", "active") if name == "T" else ("active", "free"):
            g = assemble(y, mode)
            k, k2 = angles(y, g)
            m = metrics(y, g, 4)
            assert m.mu > 0 and m.U2 < 1
            print(
                mode,
                "slope curvature Lambda drift Gamma",
                *[interval(e, 13) for e in (ball(k), ball(k2), m.lam, m.drift, m.gamma)],
            )
            ks.append(k2)
        print("curvature jump", (ks[1] - ks[0]).endpoints(13))
    for r in ["-.372530645671", "-.372530645670"]:
        y, g = solve(c(r), "free")
        m = metrics(y, g, 3, True)
        print("A excess", r, interval(m.g, 17))
    # Newton proposal on the A excess. Final enclosure uses endpoint signs.
    r0 = B(r) - m.g / m.gr
    center = int((r0 * 10**22).mid().floor().unique_fmpz())
    z0, z1 = [c(center + i, 10**22) for i in (-100, 100)]
    ends = [metrics(*solve(z, "free"), 3).g for z in (z0, z1)]
    assert ends[0] > 0 > ends[1]
    y, g = solve(cell(F(center - 100, 10**22), F(center + 100, 10**22)), "free", "1e-29")
    m = metrics(y, g, 3, True)
    print("A r w", y[R].endpoints(18), y[W].endpoints(15))
    print(
        "A g_r g_eta D drift jump cubic",
        *[
            interval(v, 11)
            for v in (m.gr, m.ge, m.D, m.sigma, m.jump, m.jump * (2 + m.sigma) ** 2 / 2)
        ],
    )


if __name__ == "__main__":
    report()
