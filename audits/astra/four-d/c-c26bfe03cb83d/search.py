"""A numerical attack at strictly positive projected face areas. No prover code."""

import sys
import numpy as np
from scipy.optimize import minimize, linprog
from pathlib import Path

lab = Path(sys.argv[1])
score = np.loadtxt(lab / "sheets/corner_check.txt")
coeff = np.zeros(42)
for index, value in np.loadtxt(lab / "sheets/corner_box.rule"):
    coeff[int(index)] = value
nxt = np.arange(1, 8) % 7
prev = np.arange(-1, 6)
root3 = np.sqrt(3.0)


def geom(t):
    n = t[nxt]
    a = 0.75 - t * t - n * n + t * n
    area = np.sqrt(np.maximum(a, 1.0e-22))
    fold = np.arctan2(n - t / 2, area) + np.arctan2(t[prev] - t / 2, area[prev])
    return a, fold, np.arctan2(area, 0.5 - t * n).sum() - 2 * np.pi


def evaluate(v):
    t, x, u = v.reshape(3, 7)
    area, f, d = geom(t)
    s, c = np.sin(f), np.cos(f)
    y = u * s - x * c
    w = x * s + u * c
    bars = x + y[nxt] - (t + t[nxt]) / root3
    g = np.maximum(1.0e-15, np.sqrt(t * t + x * x + u * u))
    z = np.abs(t) / np.sqrt(g)
    m = np.minimum(1.0, g)
    r = np.log(g)
    a = np.abs(t) / m
    C = coeff
    p = 1 + C[6] * np.tanh(r / 2) + C[10] * np.tanh(r) + C[14] * np.tanh(3 * r)
    p += a * (C[27] * np.tanh(r / 4) + C[29] * np.tanh(r) + C[32] * a * np.tanh(3 * r))
    q = -C[1] * z ** (19 / 12) - C[3] * z**4 - C[4] * a - C[5] * a**3
    q += (C[37] * a / np.cosh(r) + a * a * (C[39] + C[41] / np.cosh(r / 4))) / np.pi
    k = p + f * np.sign(t) * q
    return (
        np.sqrt(5) - 7 + np.minimum(k, k * m**0.25).sum(),
        np.concatenate(([d], bars)),
        np.concatenate((area - 1e-12, w, u, g - 1.0e-7)),
    )


def start(t):
    # Direct variables at each ray are its tangent and outward normal components x,u.
    _, f, _ = geom(t)
    s, c = np.sin(f), np.cos(f)
    e = np.identity(7)
    rows = np.hstack((e - (e * c)[nxt], (e * s)[nxt]))
    normal = np.hstack((e * s, e * c))
    res = linprog(
        np.r_[np.zeros(7), np.ones(7)],
        -normal,
        -np.full(7, 1e-6),
        rows,
        (t + t[nxt]) / root3,
        bounds=[(-30, 30)] * 7 + [(1e-6, 30)] * 7,
        method="highs",
    )
    if res.success:
        return np.r_[t, res.x]


def trysearch(starts):
    best = np.inf
    total = kept = 0
    for t in starts:
        v = start(t)
        if v is None:
            continue
        total += 1
        # Independent finite-difference objective and constraints, no relaxations
        # of a shut fold or resting speed in the acceptance filter.
        result = minimize(
            lambda v: evaluate(v)[0],
            v,
            method="SLSQP",
            bounds=[(-1 + 1e-12, 1 - 1e-12)] * 7 + [(-50, 50)] * 7 + [(0, 50)] * 7,
            constraints=[
                {"type": "eq", "fun": lambda v: evaluate(v)[1]},
                {"type": "ineq", "fun": lambda v: evaluate(v)[2]},
            ],
            options={"maxiter": 110, "ftol": 1.0e-11},
        )
        for u in [v, result.x]:
            val, h, k = evaluate(u)
            if abs(h).max() > 1.0e-9 or k.min() < -1.0e-10 or min(geom(u[:7])[0]) <= 0:
                continue
            kept += 1
            if val < best:
                best = val
                print(
                    "score",
                    val,
                    "residual",
                    abs(h).max(),
                    "minimum slack",
                    k.min(),
                    u.tolist(),
                    flush=True,
                )
        if total >= 36:
            break
    print("attempts", total, "accepted endpoints", kept, "best", best)


def starts():
    # Mix stored heights with stars made by radial bisection from the equator.
    rng = np.random.default_rng(9287)
    rows = iter(score[np.argsort(score[:, 0]), 1:])
    for _ in range(120):
        for j in range(2):
            t = next(rows)
            if min(geom(t)[0]) > 0:
                yield t
        while True:
            t = rng.normal(size=7)
            a = t[nxt]
            t *= 0.999999 * np.sqrt(0.75 / np.max(t * t + a * a - t * a))
            if geom(t)[2] < 0:
                break
        lo, hi = 0.0, 1.0
        for __ in range(52):
            mid = (lo + hi) * 0.5
            if geom(t * mid)[2] > 0:
                lo = mid
            else:
                hi = mid
        yield t * mid


if __name__ == "__main__":
    trysearch(starts())
