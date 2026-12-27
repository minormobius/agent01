"""Reproduce the successful numerical search for the 18-star template.

The extra planar triangles are temporary optimization constraints.
They do not appear in the exact proof. Requires the dependencies of grow.py.
"""

import json
from fractions import Fraction

import casadi as ca
import numpy as np
from check import G, all_pairs, here, realize
from grow import P5, fit, moves, pack, subset
from strip import rim


def collar(X, h, block, point, omega, I, m):
    # Unroll one third of a turn. Each edge gets a free outer point.
    R = rim(block)
    cyc = []
    u = min(R)
    j = 0
    for _ in range(len(R)):
        cyc.append((u, j))
        u, k = R[u]
        j += k
    assert j == -2 and u == cyc[0][0]
    end = (u, j)
    n = len(cyc)
    angles = ca.SX.sym("a", n)

    def pp(p):
        a = -omega * p[2]
        return ca.vertcat(
            ca.cos(a) * p[0] - ca.sin(a) * p[1], ca.sin(a) * p[0] + ca.cos(a) * p[1]
        )

    def det(a, b):
        return a[0] * b[1] - a[1] * b[0]

    base = np.zeros(n)
    for l, (u, j) in enumerate(cyc):
        x, y, z = moves(h)(X[u], j)
        base[l] = np.arctan2(y, x) - omega * z
    good = np.where(np.isfinite(base))[0]
    base[good] = np.unwrap(base[good])
    a0 = np.interp(
        np.arange(n),
        np.r_[good[-1] - n, good, good[0] + n],
        np.r_[
            base[good[-1]] - 2 * np.pi / 3, base[good], base[good[0]] + 2 * np.pi / 3
        ],
    )
    a0 = (a0 + np.r_[a0[1:], a0[0] + 2 * np.pi / 3]) / 2

    def G(a):
        return 5.3 * ca.vertcat(ca.cos(a), ca.sin(a))

    for l, t in enumerate(cyc):
        p = point(t)
        endp = point(cyc[l + 1] if l + 1 < n else end)
        prev = angles[l - 1] if l else angles[-1] - 2 * np.pi / 3
        W = G(angles[l])
        V = G(prev)
        A = pp(p)
        I.append(angles[l] - prev - 0.02 * m)
        I.append(det(V - A, W - A) - m)
        # Exterior triangles enclose the arc between the two projected vertices.
        D = endp - p
        for y in (p, endp):
            T = D[:2] + omega * D[2] * ca.vertcat(y[1], -y[0])
            angle = omega * y[2]
            H = ca.vertcat(
                ca.cos(angle) * W[0] - ca.sin(angle) * W[1],
                ca.sin(angle) * W[0] + ca.cos(angle) * W[1],
            )
            I.append(det(H - y[:2], T) - m)
    return angles, a0


def search():
    data = json.loads((here / "partial.json").read_text())
    h = 1 / 500
    sel = set(data["extra"])
    X = np.full((len(P5), 3), np.nan)
    X[subset(sel)[1]] = [[u.grid() / G for u in p] for p in realize(data)[0]]
    # Accepted insertions from RNG seed 2. Failed attempts left X unchanged.
    schedule = [
        (None, 0.05, 0.0004, 0.22),
        (24, 0.022611263442447616, 0.0001, 0.7824188190011583),
        (39, 0.19258065523171375, 0.0001, 0.7844802199332859),
        (44, 0.020885676434328693, 0.0001, -0.3219492507013799),
    ]
    for t, reg, cap, step in schedule:
        if t is not None:
            sel.add(t)
        X, margin, error, _ = fit(
            X,
            h,
            sel,
            reg=reg,
            cap=cap,
            step=step,
            it=220 if t is None else 140,
            collar=collar,
        )
        print("types", len(sel), "margin", margin, "numerical error", error, flush=True)
        if error > 1e-7:
            raise RuntimeError("numerical fit failed")
    d = pack(X, sel, Fraction(1, 500))
    P, _, B, move, r = realize(d)
    saved = json.loads((here / "pulse.json").read_text())
    del saved["target"]
    print("Base guides match saved record:", saved == d, flush=True)
    all_pairs(P, B, move, r)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    search()
