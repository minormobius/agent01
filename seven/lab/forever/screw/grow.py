"""Search the fifth band of the screw strip. Requires NumPy and CasADi/IPOPT.
Use check.py to verify any output independently.
"""

import argparse
import json
from fractions import Fraction
from pathlib import Path

import casadi as ca
import numpy as np
from check import all_pairs, here, realize
from strip import build, rim


def moves(h):
    c = -(1 + 2 * h * h) / (2 * (1 - h * h))
    s = np.sqrt(1 - c * c)
    rot = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])

    def move(y, j):
        return y @ np.linalg.matrix_power(rot, j).T + np.array([0.0, 0.0, j * h])

    return move


def q0(h):
    return np.array([-0.5, -np.sqrt(3) / 6, 0]) * (1 - h * h)


B4, P4 = build(4)
B5, P5 = build(5)
rim4 = rim(B4)


def subset(sel):
    full = set(range(55))
    for f in B5[len(B4) :]:
        if f[0][0] in sel and f[2][0] >= 55:
            full.update(t for t, i in f)
    block = [f for f in B5 if all(t in full for t, i in f)]
    return block, sorted(full)


def fit(
    X,
    h,
    sel,
    reg=0.002,
    cap=0.005,
    step=0.22,
    rad=True,
    it=105,
    signs=False,
    beta=0.0,
    collar=None,
):
    block, full = subset(sel)
    v = ca.SX.sym("p", 3, len(full) - 1)
    m = ca.SX.sym("m")
    q = {t: v[:, i] for i, t in enumerate(full[1:])}
    q[0] = ca.DM(q0(h))
    c = -(1 + 2 * h * h) / (2 * (1 - h * h))
    s = (1 - c * c) ** 0.5
    omega = (np.arccos(c) - 2 * np.pi / 3) / h

    def point(a):
        t, i = a
        x, y, z = (q[t][j] for j in range(3))
        b = s if i > 0 else -s
        for _ in range(abs(i)):
            x, y = c * x - b * y, b * x + c * y
        return ca.vertcat(x, y, z + h * i)

    eq = []
    I = []
    for t in full[1:]:
        J = [q[t] - point(y) for y in P5[t]]
        for d in J:
            eq.append(ca.dot(d, d) - 1)
        if len(J) == 3 and signs:
            Y = [X[t] - moves(h)(X[u], j) for u, j in P5[t]]
            sg = np.sign(np.linalg.det(Y))
            I.append(sg * ca.dot(ca.cross(J[0], J[1]), J[2]) - 0.0008)
    for face in block[1:]:
        A, B, C = map(point, face)
        N = ca.cross(B - A, C - A)
        for y in (A, B, C):
            I.append(N[2] + omega * (y[0] * N[1] - y[1] * N[0]) - m)
    if collar is not None:
        angles, a0 = collar(X, h, block, point, omega, I, m)
    elif rad:
        for t, b in rim(block).items():
            A = q[t]
            C = point(b)
            for y in (A, C):
                I.append(
                    ca.cross(A, C)[2]
                    - omega * (C[2] - A[2]) * ca.dot(y[:2], y[:2])
                    - beta * ca.dot(y[:2], (C - A)[:2])
                    - 0.1 * m
                )
    z0 = X[full[1:]].ravel()
    weight = np.where(np.isfinite(z0), 1.0, 0.01)
    prev = np.nan_to_num(z0)
    for j, t in enumerate(full[1:]):
        if not np.isfinite(z0[3 * j]):
            a, b = P5[t][:2]
            x = 0.5 * sum(
                moves(h)(prev[3 * (full.index(u) - 1) : 3 * full.index(u)], l)
                for u, l in (a, b)
            )
            prev[3 * j : 3 * j + 3] = x + [
                0.38 * x[0] / np.linalg.norm(x[:2]),
                0.38 * x[1] / np.linalg.norm(x[:2]),
                step,
            ]
    cost = reg * ca.dot(ca.vec(v) - prev, weight * (ca.vec(v) - prev)) - m
    if collar is not None:
        cost += 0.00005 * ca.sumsqr(angles - a0)
        z = ca.vertcat(ca.vec(v), angles, m)
        initial = np.r_[prev, a0, 0.0001]
        lower = np.r_[np.full(len(prev), -10.0), a0 - 0.58, 0.000001]
        upper = np.r_[np.full(len(prev), 10.0), a0 + 0.58, cap]
    else:
        z = ca.vertcat(ca.vec(v), m)
        initial = np.r_[prev, 0.0001]
        lower = np.r_[np.full(len(prev), -10.0), 0.00001]
        upper = np.r_[np.full(len(prev), 10.0), cap]
    g = ca.vertcat(*eq, *I)
    opts = {
        "print_time": False,
        "ipopt.print_level": 0,
        "ipopt.sb": "yes",
        "ipopt.max_iter": it,
        "ipopt.tol": 1e-10 if signs else 1e-8,
        "ipopt.acceptable_tol": 2e-7,
        "ipopt.acceptable_iter": 4,
        "ipopt.bound_push": 1e-7,
        "ipopt.bound_frac": 1e-7,
        "ipopt.mu_strategy": "adaptive",
        "ipopt.bound_relax_factor": 0,
    }
    sol = ca.nlpsol("s", "ipopt", {"x": z, "g": g, "f": cost}, opts)
    z = sol(
        x0=initial,
        lbx=lower,
        ubx=upper,
        lbg=0,
        ubg=[0.0] * len(eq) + [100.0] * len(I),
    )
    x = z["x"].full().ravel()
    g = z["g"].full().ravel()
    Y = X.copy()
    Y[full[1:]] = x[: len(prev)].reshape(-1, 3)
    return Y, x[-1], max(-min(g), max(abs(g[: len(eq)]))), sol.stats()["iter_count"]


def winding(P, h, sel, beta):
    B, _ = subset(sel)
    R = rim(B)
    cyc = [min(R)]
    for _ in range(len(R)):
        u, _ = R[cyc[-1]]
        cyc.append(u)
    x = P[cyc, :]
    a = (
        np.arctan2(x[:, 1], x[:, 0])
        - beta * np.log(np.linalg.norm(x[:, :2], axis=1))
        - (np.arccos(-(1 + 2 * h * h) / (2 * (1 - h * h))) - 2 * np.pi / 3)
        * x[:, 2]
        / h
    )
    return round(np.sum(np.diff(a) * 3 % (np.pi * 2)) / (np.pi * 2), 4)


def pack(X, sel, rise):
    _, active = subset(sel)
    choices = []
    den = 10**14
    for i in active[1:]:
        a = P5[i]
        if len(a) == 2:
            choices.append(np.rint(X[i] * den).astype(int).tolist())
        else:
            t, r, s = [moves(float(rise))(X[u], j) for u, j in a]
            choices.append(int(np.sign((X[i] - t) @ np.cross(r - t, s - t))))
    return {
        "rings": 4,
        "extra": sorted(map(int, sel)),
        "rise": [rise.numerator, rise.denominator],
        "grid": den,
        "choices": choices,
    }


def grow(args):
    if not __debug__:
        raise RuntimeError("enable assertions")
    data = json.loads(args.start.read_text())
    if data["rings"] != 4:
        raise ValueError("use a four-ring start")
    X = np.full((len(P5), 3), np.nan)
    sel = set(data.get("extra", []))
    original = realize(data)[0]
    X[subset(sel)[1]] = np.array([[a.grid() / 1e15 for a in p] for p in original])
    rng = np.random.default_rng(args.seed)
    rise = args.rise or Fraction(*data["rise"])
    if not 0 < rise < Fraction(1, 2):
        raise ValueError("require 0 < rise < 1/2")
    h = float(rise)
    if args.rise or args.beta != -0.14:
        X, m, e, _it = fit(X, h, sel, reg=0.002, cap=0.015, it=170, beta=args.beta)
        if e > 1e-6 or winding(X, h, sel, args.beta) != 1:
            raise RuntimeError("could not refit at requested rise")
    for phase in range(args.passes):
        misses = [v for v in rim4 if v not in sel and (not args.only or v in args.only)]
        for v in rng.permutation(misses):
            trial = sel | {int(v)}
            Y, m, e, _it = fit(
                X,
                h,
                trial,
                reg=10 ** rng.uniform(-3.7, -1),
                cap=rng.choice([0.0002, 0.001, 0.004]),
                step=rng.uniform(-1, 1),
                it=130,
                beta=args.beta,
            )
            if e < 1e-7 and winding(Y, h, trial, args.beta) == 1:
                X, sel = Y, trial
                print("numerical", phase, sorted(sel), "minimum target", m, flush=True)
    if len(sel) == len(data.get("extra", [])) and not args.rise:
        print("No new type accepted")
        return
    # Set each three-parent branch away from its singular position, then
    # reconstruct from exact guide inputs and run the complete proof.
    for cap in [0.01, 0.001, 0.0001]:
        Y, m, e, _it = fit(
            X, h, sel, reg=0.01, cap=cap, it=200, signs=True, beta=args.beta
        )
        if e < 1e-7 and winding(Y, h, sel, args.beta) == 1:
            break
    else:
        raise RuntimeError("final numerical refit failed")
    d = pack(Y, sel, rise)
    T, _D, b, move, h0 = realize(d)
    all_pairs(T, b, move, h0)
    with args.output.open("x") as f:
        json.dump(d, f, indent=1)
        f.write("\n")
    print("Verified", len(sel), "types in", args.output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--start", type=Path, default=here / "partial.json")
    parser.add_argument("--rise", type=Fraction)
    parser.add_argument("--seed", type=int, default=71)
    parser.add_argument(
        "--beta",
        type=float,
        default=-0.14,
        help="logarithmic spiral coefficient for rim order",
    )
    parser.add_argument("--passes", type=int, default=2)
    parser.add_argument("--only", type=int, nargs="+")
    grow(parser.parse_args())
