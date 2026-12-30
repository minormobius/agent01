"""Solve the full 25 equations without reducing to the BC bar."""

from flint import arb_mat as M
from vec import R, sub, mul, norm2, det, dot, h
from station import col, flatten, parts, diagonal, blocks, interval
from boxes import unit
from secant import geometry, operator
from locus import locus

edges = [(0, 1), (0, 2), (1, 2), (0, 3), (1, 3), (0, 4), (2, 4)]


def row(y, e):
    i, j = e
    w = sub(y[i], y[j])
    return col(flatten([mul(w, int(a == i) - int(a == j)) for a in range(5)]))


def bars(y):
    return M([row(y, e).entries() for e in edges])


def system(y, k, p):
    B = bars(y)
    W = M(3, 15)
    for i in range(9):
        W[i // 3, i + 6] = p[i + 6]
    Z = diagonal([R(0)] * 6 + [v for v in p[22:] for _ in range(3)])
    G = row(y, (3, 2)) - row(y, (1, 4)) * k
    v = col(p[:15])
    J = blocks((Z, B.transpose(), W.transpose()), (B, M(7, 10)), (W, M(3, 10)))
    err = col(
        (Z * v + B.transpose() * col(p[15:22]) - G).entries()
        + (B * v).entries()
        + [(z - 1) / 2 for z in (W * v).entries()]
    )
    return err, J, G


def solve(y, k):
    m = [tuple(t.mid() for t in v) for v in y]
    B = bars(m)
    G = row(m, (3, 2)) - row(m, (1, 4)) * k.mid()
    z = (B * B.transpose()).solve(B * G)
    v = parts((G - B.transpose() * z).entries())
    p = (
        flatten([mul(w, 1 / norm2(w).sqrt()) for w in v])
        + z.entries()
        + [norm2(w).sqrt() for w in v[2:]]
    )
    for i in range(9):
        res, J, _ = system(m, k.mid(), p)
        p = (col(p) - J.solve(res)).mid().entries()
    A = system(m, k.mid(), p)[1].inv().mid()
    residual = A * system(y, k, p)[0]
    width = R(".0001")
    q = [R(v, width) for v in p]
    for i in range(4):
        err = A * system(y, k, q)[1] - diagonal([1] * 25)
        r = residual + err * (col(q) - col(p))
        assert all(abs(v) < width for v in r.entries())
        # first pass strict inclusion, subsequent passes just narrow a known root
        if i == 0:
            assert all(sum(map(abs, row)) < 1 for row in err.tolist())
        q = (col(p) - r).entries()
    assert min(q[22:]) > R(".1")
    assert (
        abs(det(*(sub(y[i], y[0]) for i in (2, 3, 4)))) > 0
        and abs(det(*(sub(y[i], y[1]) for i in (0, 2, 3)))) > 0
    )
    return q


def variation(y, k, k2):
    p = solve(y, k)
    _, J, g = system(y, k, p)
    v = col(p[:15])
    u, a, b, o, c = parts(p)
    t0 = (g.transpose() * v)[0, 0]
    drift = -(row(y, (1, 4)).transpose() * v)[0, 0]
    oc = y[3]
    cc = y[4]
    ow = (R(0), 1 / h, -oc[1] / (h * oc[2]))
    cr = (R(1), -1 / (2 * h), -(cc[0] - cc[1] / (2 * h)) / cc[2])

    def grad(dy, dk):
        db = bars(dy)
        dg = row(dy, (3, 2)) - row(dy, (1, 4)) * k - row(y, (1, 4)) * dk
        dv = J.solve(
            col((dg - db.transpose() * col(p[15:22])).entries() + (-db * v).entries() + [0] * 3)
        )
        return (dg.transpose() * v + g.transpose() * col(dv.entries()[:15]))[0, 0]

    z = y[0]
    dw = grad([z, z, z, ow, z], R(0))
    dl = grad([z, z, z, mul(ow, k), cr], k2)
    # Differentiate stationarity and feasibility in tolerance at fixed w.
    V = parts(p)
    H = row(V, (3, 2)) - row(V, (1, 4)) * k - row(y, (1, 4)) * (drift * k2)
    db = bars(V)
    dp = J.solve(
        col(
            (H - db.transpose() * col(p[15:22])).entries()
            + [(-t / 2) for t in (db * v).entries()]
            + [0] * 3
        )
    )
    beta = (g.transpose() * col(dp.entries()[:15]) + H.transpose() * v * R(".5"))[0, 0]
    envelope = ((H - db.transpose() * col(p[15:22])).transpose() * v)[0, 0] / 2
    beta = beta.intersection(envelope)
    return [norm2(u), norm2(a), t0, drift, dw, dl, beta, beta + t0 * dw], b


def inspect(q, k, k2):
    X = geometry(q)
    Y = operator(X)()
    n = 64
    allcells = []
    for j in range(n):

        def B(v):
            rad = v.width - abs(v.x) + (abs(v.x) + n - 1) // n + 1
            center = v.c + v.x * (2 * j + 1 - n) // n
            return R(center, rad) / unit

        def convert(v):
            return tuple(map(B, v))

        y = [convert(X[i]) for i in "UABOC"]
        results, vb = variation(y, B(k), B(k2))
        p = dot(convert(Y["B"]), vb)
        assert p < -3
        allcells.append(results + [p])
    print("Five-mark optimizer on", n, "closed cells (1e-9)")
    tests = [
        (450000000, 451000000),
        (999120000, 999140000),
        (1340689600, 1340689900),
        (1306377000, 1306380000),
        (-3286859000, -3286857000),
        (-4781690000, -4781450000),
        (-921000000, -919000000),
        (-5326680000, -5326510000),
        (-3100000000, -3000000000),
    ]
    for (low, high), name, values in zip(
        tests,
        "U2 A2 Lambda drift dw Lambda' beta Gamma B-projection".split(),
        zip(*allcells, strict=True),
        strict=True,
    ):
        bounds = [interval(v, 9) for v in values]
        assert all(low < x < y < high for x, y in bounds)
        print(name, min(x for x, y in bounds), max(y for x, y in bounds))


if __name__ == "__main__":
    inspect(*locus())
