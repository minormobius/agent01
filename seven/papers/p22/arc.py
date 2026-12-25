"""Contraction certificates for two explicit paths with seven and 29 pins."""

import contextlib
import io

from verify22 import (
    D,
    clearance,
    disk,
    dot,
    height,
    independent,
    keep,
    norm2,
    pins,
    read,
    row,
    sub,
)

U = 10**18


def matvec(a, v):
    return [dot(r, v) for r in a]


def columns(p, edges, live):
    pos = {k: 3 * i for i, k in enumerate(live)}
    cols = [[] for _ in range(3 * len(live))]
    for j, (a, b) in enumerate(edges):
        for i, k in [(a, b), (b, a)]:
            if i in pos:
                for h, x in enumerate(sub(p[i], p[k])):
                    cols[pos[i] + h].append((j, x))
    return cols


def product_bound(a, p, edges, live, scale, limit):
    # Frobenius norm of R times the restricted length derivative.
    cols = columns(p, edges, live)
    v = sum(sum(u * r[j] for j, u in c) ** 2 for r in a for c in cols)
    assert v * 100 < (limit * scale * U) ** 2


def certificate(short=False):
    _, labels, E, T, active = disk()
    assert (0, 1, 2) in T and (0, 2, 3) in T
    data = read("short" if short else "arc")
    # The half-interval is 1/n. Product bounds except R have units of 0.1.
    if short:
        n, rmax, ymax, av, ay, vy, yymax = (
            2000,
            15000,
            1330,
            10410,
            130000,
            31000,
            670000,
        )
    else:
        n, rmax, ymax, av, ay, vy, yymax = 25, 125, 39, 113, 180, 42, 96
    n2 = n * n
    x, v, R = data["x"], data["v"], data["inverse"]
    assert len(x) == len(v) == 85 and all(
        len(r) == 3 and max(map(abs, r)) < 100 * D for r in x + v
    )
    assert {i for i, w in enumerate(v) if any(w)} == active
    assert max(map(norm2, v)) * 10**6 < (1009 * D) ** 2
    assert max(map(norm2, v)) * 10**8 > ((9999 if short else 10001) * D) ** 2
    assert min(norm2(v[i]) for i in active) * 10**8 > D**2
    assert norm2(v[0]) * 10**10 > (450 if short else 61) ** 2 * D**2
    fixed = keep if short else {i for i in labels if labels[i] in pins}
    live = sorted(set(range(85)) - fixed)
    F = [e for e in E if any(i in live for i in e)]
    assert (len(live), len(F)) == ((56, 156) if short else (78, 194))
    assert len(R) == 3 * len(live) and all(len(r) == len(F) for r in R)
    jac = []
    for e in E:
        i, j = e
        b, c = sub(x[i], x[j]), sub(v[i], v[j])
        assert abs(n2 * (norm2(b) - D**2) + norm2(c)) * 10**90 < D**2
        assert abs(dot(b, c)) * 10**90 < D**2
        jac.append(
            {k: n2 * a for k, a in row(x, e, set(range(85))).items()}
            | row(v, e, active, 255)
        )
    for e in E:
        if set(e) & active:
            jac.append(
                {
                    k: n2 * a
                    for k, a in (
                        row(v, e, set(range(85))) | row(x, e, active, 255)
                    ).items()
                }
            )
    assert independent(jac, n2 * D, 1000) == 327
    assert sum(map(norm2, R)) < (rmax * U) ** 2
    ins = {i: 3 * j for j, i in enumerate(live)}
    defect = 0
    for k, (i, j) in enumerate(F):
        a = sub(x[i], x[j])
        for m in range(len(F)):
            v0 = sum(
                f * b * R[ins[g] + h][m]
                for g, f in [(i, 1), (j, -1)]
                if g in ins
                for h, b in enumerate(a)
            )
            defect += (v0 - (k == m) * U * D) ** 2
    assert defect * 10**22 < (U * D) ** 2
    # y has denominator S and is exactly the quadratic predictor on the grid.
    S = 2 * U * D**2
    yy = matvec(R, [norm2(sub(v[i], v[j])) for i, j in F])
    y = [yy[ins[i] : ins[i] + 3] if i in ins else [0] * 3 for i in range(85)]
    assert norm2(yy) * 100 < (ymax * S) ** 2
    product_bound(R, v, F, live, D, av)
    product_bound(R, y, F, live, S, ay)
    for p, den, bound in [(v, D, vy), (y, S, yymax)]:
        c = matvec(R, [dot(sub(p[i], p[j]), sub(y[i], y[j])) for i, j in F])
        assert norm2(c) * 100 < (bound * U * den * S) ** 2
    print(
        len(F), "edges on", len(live), "free sites. Right inverse defect below 1e-11."
    )
    print("Norm bounds verified for R, Y and both derivatives.")
    denq = 8 * n
    for k in range(-8, 9):
        # q = k/(8n). P = X+qV+(64-k^2)Y/(8n)^2.
        P = [
            [
                a * (S // D) * denq**2 + k * b * (S // D) * denq + (64 - k * k) * c
                for a, b, c in zip(A, B, C, strict=True)
            ]
            for A, B, C in zip(x, v, y, strict=True)
        ]
        with contextlib.redirect_stdout(io.StringIO()):
            clearance({"X": P, "Q": denq**2 * S}, T, 38000, 38000)
    print("17 predictor samples have separation above 0.038.")
    # At q=0 iterate in edge coordinates. The rounded edge coefficients
    # still give an exact element of the column space of R.
    d = 10**36
    grid = 2 * U * d * D
    coeff = [(norm2(sub(v[i], v[j])) * d) // (2 * n2 * D**2) for i, j in F]
    for turn in range(14):
        rv = matvec(R, coeff)
        P = [
            [
                x[i][h] * (grid // D)
                + (rv[ins[i] + h] if i in ins else 0) * (grid // (d * U))
                for h in range(3)
            ]
            for i in range(85)
        ]
        residual = [norm2(sub(P[i], P[j])) - grid**2 for i, j in F]
        coeff = [
            a - b * d // (2 * grid**2) for a, b in zip(coeff, residual, strict=True)
        ]
    assert norm2(residual) * 10**36 < grid**4
    assert (
        norm2([a * S - b * (d // n2) * U for a, b in zip(rv, yy, strict=True)])
        * (10**12 if short else 10**8)
        < ((1 if short else 3) * d * U * S) ** 2
    )
    excursions = [
        norm2(sub(P[i], x0))
        for i, x0 in enumerate([[a * (grid // D) for a in r] for r in x])
        if i in ins and i not in active
    ]
    assert (
        len(excursions) == (14 if short else 36)
        and min(excursions) * (10**18 if short else 10**12) > grid**2
    )
    print(len(excursions), "nonzero returns verified at the midpoint.")
    from verify22 import transpose, wing

    core = active - wing
    for sign in [-1, 1]:
        pose = [
            [n * a + sign * b for a, b in zip(A, B, strict=True)]
            for A, B in zip(x, v, strict=True)
        ]
        if short:
            assert (0, 3, 4) in T and (0, 6, 7) in T
            assert height(pose, v, 0, 3, 4, 0) * 2000 < -n2 * D**3
            assert height(pose, v, 0, 6, 7, 0) * 1000 > n2 * D**3
        else:
            assert height(pose, v, 0, 1, 2, 2) * 1000 > n2 * D**3
            assert height(pose, v, 0, 2, 3, 2) * 1000 < -n2 * D**3
        rows = [row(pose, e, core) for e in E if set(e) & core and not set(e) & wing]
        assert independent(list(transpose(rows).values()), n * D, 1) == 102
    print("Both arc endpoint cores have column rank 102.")


if __name__ == "__main__":
    certificate()
    certificate(True)
