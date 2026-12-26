"""Uniform continuation of the nine paths across two complete annuli."""

import contextlib
import io
from math import isqrt

from collar import B, data, graph, knots
from fourth import cross
from inverse import cheb
from nine import Q, polynomial
from verify22 import clearance, dot, norm2, read, sub

G = 10**32
R = 10**18
N = 32


def make(P, Z, plan, normals):
    # Only a predictor. The proof below does not depend on the accuracy of
    # the cosine nodes, the discrete transform or the Newton iteration.
    nodes = [0]
    while len(nodes) < N:
        roots = [isqrt(G * (G + x) // 2) for x in nodes]
        nodes = roots + [-x for x in roots]
    samples = []
    for s in nodes:
        basis = [G, s]
        for _ in range(N - 2):
            basis.append(2 * s * basis[-1] // G - basis[-2])
        basis[0] = G // 2

        def value(a, scale, s=s):
            v = 0
            for x in reversed(a):
                v = v * s // G + x * G // scale
            return v

        inner = [value(a, Q) for a in zip(*P)]
        y = [inner[i : i + 3] for i in range(0, len(inner), 3)] + [(0, 0, 0)] * (
            len(Z[0]) - 85
        )
        for i, b in plan:
            z = [value(a, 16 * B) for a in zip(*(p[i] for p in Z))]
            m = [tuple(x * G // B for x in row) for row in normals[i]]
            v = z
            for _ in range(6):
                bars = [sub(v, y[j]) for j in b]
                a, c, d = bars + m
                p = cross(c, d)
                det = dot(a, p)
                r = [(norm2(w) - G * G) // 2 for w in bars] + [
                    dot(w, sub(v, z)) for w in m
                ]
                v = [
                    x - dot(u, r) // det
                    for x, u in zip(v, zip(p, cross(d, a), cross(a, c)))
                ]
            y[i] = v
        samples.append((basis, [x for p in y[85:] for x in p]))
    w, pts = zip(*samples)
    z = list(zip(*w))
    columns = [[2 * R * dot(a, c) // (N * G * G) for a in z] for c in zip(*pts)]
    den = Q << (len(P) - 1)
    coeff = [[R * x // den for x in a] + [0] * (N - len(P)) for a in zip(*cheb(P))]
    columns = coeff + columns
    return [columns[j : j + 3] for j in range(0, len(columns), 3)]


def bound(C):
    return isqrt(sum(sum(map(abs, a)) ** 2 for a in C)) + 1


def speed(C):
    # |T'_j| <= j^2 on the closed interval.
    return isqrt(sum(sum(j * j * abs(x) for j, x in enumerate(a)) ** 2 for a in C)) + 1


def sample(k, m):
    h = [1, k]
    for _ in range(N - 2):
        h.append(2 * k * h[-1] - m * m * h[-2])
    return [x * m ** (N - 1 - j) for j, x in enumerate(h)]


def evaluate(C, H):
    return [dot(a, H) for a in C]


def twice_square(C):
    # 2 T_k T_l = T_(k+l) + T_|k-l|.
    w = [0] * (2 * N - 1)
    for a in C:
        for j, x in enumerate(a):
            w[2 * j] += x * x
            w[0] += x * x
            for k in range(j):
                v = 2 * x * a[k]
                w[j + k] += v
                w[j - k] += v
    return w


def lower(rows):
    # For a three-row matrix, sigma_min >= 2 |det| / squared Frobenius norm.
    def sigma(a, b, c):
        return 2 * abs(dot(a, cross(b, c))) // (norm2(a) + norm2(b) + norm2(c))

    m = [tuple(a[0] for a in r) for r in rows]
    delta = isqrt(sum(bound([a[1:] for a in r]) ** 2 for r in rows)) + 1
    h = sigma(*m) - delta
    if h < R // 20:
        f = isqrt(sum(speed(r) ** 2 for r in rows)) + 1
        h = (
            min(
                sigma(*(evaluate(r, H) for r in rows)) // (16 ** (N - 1))
                for H in midpoints
            )
            - f // 16
            - 1
        )
    assert h > R // 100, h
    return h - 10  # allow rounding the three fixed normal components


midpoints = [sample(k, 16) for k in range(-15, 16, 2)]


def verify(C, Y, Z, normals, plan, *, speed_limit=17, error_limit=10**12, edge_bounds=False):
    assert max(map(speed, C)) < speed_limit * R // 100
    for k, y in zip(knots, Y):
        H = sample(k, 3)
        for p, q in zip(C, y, strict=True):
            assert (
                norm2([x * B - v * R * 3 ** (N - 1) for x, v in zip(evaluate(p, H), q)])
                * 10**22
                < (R * B * 3 ** (N - 1)) ** 2
            )
    error = [R // 10**13] * 85 + [0] * (len(C) - 85)
    for i, b in plan:
        rows = [
            [[x - y for x, y in zip(a, t, strict=True)] for a, t in zip(C[i], C[j])]
            for j in b
        ]
        errors = []
        for row, j in zip(rows, b):
            w = twice_square(row)
            w[0] -= 2 * R * R
            residual = sum(map(abs, w)) // (4 * R) + 1
            length = bound(row)
            assert length < 2 * R
            # The §15 estimate uses 2. For deeper chains retain the actual
            # coefficient bound on the predictor length, rounded outwards.
            linear = (length * error[j] + R - 1) // R if edge_bounds else 2 * error[j]
            errors.append(residual + linear + 1 + error[j] ** 2 // R)
        for normal in normals[i]:
            z = [dot(normal, p[i]) for p in Z]
            target = [4 * z[0] + 2 * z[2], 4 * z[1] + 3 * z[3], 2 * z[2], z[3]] + [
                0
            ] * (N - 4)
            errors.append(
                sum(
                    abs(64 * B * dot(normal, t) - v * R)
                    for t, v in zip(zip(*C[i]), target)
                )
                // (64 * B * B)
                + 1
            )
            rows.append([[x * R // B] + [0] * (N - 1) for x in normal])
        lo = lower(rows)
        error[i] = 11 * R * (isqrt(norm2(errors)) + 1) // (10 * lo) + 1
        assert error[i] < error_limit, (i, error[i])
    return max(error)


def difference(C, ref):
    return max(
        bound([[x - y for x, y in zip(a, b, strict=True)] for a, b in zip(p, q)])
        for p, q in zip(C, ref)
    )


def check():
    _, plan, active, t, _, _ = graph()
    Y, Z, normals = data(plan)
    nine = read("nine")
    ref = None
    from shutter import lock

    for k, r in enumerate(nine["paths"]):
        P = polynomial(nine, r, set(range(85)) & active | set(r["moves"]))
        C = make(P, Z, plan, normals)
        error = verify(C, Y, Z, normals, plan)
        print(
            "Edge 536-329 blocked within 0.0001, maximum denominator",
            lock(C, t, R, sample, evaluate),
        )
        if ref is None:
            ref = C
        dist = difference(C, ref)
        assert dist < 7 * R // 10000, dist
        print(
            "Ring five, path",
            k + 1,
            "error units of 1e-18",
            error,
            "reference distance below 0.0007",
        )
    for k in range(-63, 64, 2):
        H = sample(k, 64)
        X = [evaluate(p, H) for p in ref]
        with contextlib.redirect_stdout(io.StringIO()):
            clearance({"Q": R * 64 ** (N - 1), "X": X}, t, 10400, 10400)
    print("64 separated midpoints, nine lifts, separation above 0.003")


if __name__ == "__main__":
    check()
