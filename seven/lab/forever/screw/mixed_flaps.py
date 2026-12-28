"""One exclusion for all four freely mixed angles. See mixed_flaps.md.

Run with python3 -BS mixed_flaps.py (Python >= 3.10).
The floating-point proposal step has no authority to accept a box.
"""

import json
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations_with_replacement

from check import add, here, sub
from free_flaps import (
    D,
    Jet,
    apex,
    central,
    clear,
    defect,
    h,
    inverse,
    matrix,
    onej,
    preliminary,
    residual,
    seed,
    two,
    up,
)
from stack import stacks

modes = ["00", "01", "10", "11"]


def pose(x, y, r, mode):
    # 0 uses tan(beta/2), 1 uses cot(beta/2). Both have domain [0,1]
    # after the affine changes below. The high chart reverses cosine.
    P = central.copy()
    for label, b, w, e, sign, flag in [
        (1, Jet(x, r), 5, 7, -1, mode[0]),
        (9, Jet(y, 0, r), 11, 12, 1, mode[1]),
    ]:
        high = flag == "1"
        b = (
            b * Jet(16 * D // 31, r=1)
            if high
            else Jet(7 * D // 8) + b * Jet(17 * D // 16)
        )
        m = (onej + b * b).inv()
        q = h * (onej - b * b) * m
        P[w] = add(
            P[label], (-q if (sign == -1) ^ high else q, Jet(-D // 2), h * two * b * m)
        )
        P[e] = apex(P[label], P[3], P[w], sign)
    P[14] = apex(P[3], P[7], P[12], 1)
    return P


def kept(mode):
    # For each high flap omit the V0 chord projection and both
    # displacement vectors at its outer V and W. Keep E and X.
    omit = set()
    if mode[0] == "1":
        omit.update([0, *range(11, 17)])
    if mode[1] == "1":
        omit.update([7, *range(20, 26)])
    return sorted(set(range(32)) - omit)


def compatible(data, u, v, r, mode):
    P = pose(u, v, r, mode)
    if not clear(P, wide=True):
        return False
    keep = kept(mode)
    m = [
        [(keep.index(j), x) for j, x in row]
        for row in matrix(P, False)
        if all(j in keep for j, _ in row)
    ]
    n = 26 - 4 * mode.count("1")
    assert len(m) == 43 - 9 * mode.count("1")
    t = [(data["target"] + [0] * 21)[j] for j in keep]
    # Only the starting guesses are stored at reduced precision (1e-4).
    guess = [x * 10**8 for x in seed(data, u, v)]
    R, w = preliminary(m, t, guess, n)
    return pass_mix(m, R, w, n, residual(m, t, w))


def visit_grid(data, mode):
    res = {}
    half = D // 128

    def visit(x, y, r):
        if compatible(data, x, y, r, mode):
            res[r] = res.get(r, 0) + 1
            return
        assert r * 2 > D // 2048 and r % 2 == 0, (mode, x, y, r)
        for a in (-r // 2, r // 2):
            for b in (-r // 2, r // 2):
                visit(x + a, y + b, r // 2)

    for x in range(half, D, 2 * half):
        for y in range(half, D, 2 * half):
            visit(x, y, half)

    assert sum(4 * r * r * n for r, n in res.items()) == D**2
    sizes = {D // (2 * r): res[r] for r in sorted(res, reverse=True)}
    print("PASS", mode, "counts by reciprocal side length", sizes, flush=True)


def pass_mix(m, R, w, ng, e):
    # Integer verification starts here. The nonnegative column bounds
    # on the defect control both the multiplier correction and the
    # norm of a displacement in terms of the tested rows.

    Z = defect(m, R)
    if any(sum(c) * 2 > D for c in Z):
        return False
    p = [0] * len(e)
    term = e
    Zt = list(zip(*Z, strict=True))
    # Ten terms of the geometric series, then its 1-norm tail.
    for _ in range(10):
        p = [a + b for a, b in zip(p, term, strict=True)]
        term = [up(sum(x * y for x, y in zip(row, term, strict=True))) for row in Zt]
    tail = 2 * sum(term)
    if max(sum(abs(x) for x in row) for row in R) > 256 * D:
        return False
    total = 0
    for i, (q, col) in enumerate(zip(w, zip(*R, strict=True), strict=True)):
        peak = max(abs(x) for x in col)
        loss = q.width() + up(
            sum(abs(x) * y for x, y in zip(col, p, strict=True)) + peak * tail
        )
        too_small = 5 * (q.v - loss) < peak
        if i < ng and (q.v <= loss or too_small):
            return False
        total += abs(q.v) + loss
    return total <= 12000 * D


def embed(t):
    t = [Jet(x) for x in t]
    z = [Jet(0)] * 3
    return (
        z
        + [q * t[0] for q in sub(central[0], central[2])]
        + t[1:4]
        + z
        + t[4:7]
        + [q * t[7] for q in sub(central[6], central[10])]
        + z
        + t[8:11]
    )


def validate(data):
    def integers(a, n):
        return len(a) == n and all(type(q) is int for q in a)

    for mode in modes:
        a = data[mode]
        assert (a["lo"], a["hi"]) == (0, D)
        assert integers(a["target"], 11)
        for k in set(range(11)) - set(kept(mode)):
            assert a["target"][k] == 0
        W = a["weights"]
        assert len(W) >= 2 and all(
            len(row) == len(W)
            and all(integers(w, 43 - 9 * mode.count("1")) for w in row)
            for row in W
        )
    m = matrix(central, True)
    R = inverse(m, [1.0] * len(m), 24)
    errors = []
    for (a, b), weights in zip(
        combinations_with_replacement(modes, 2), data["base"], strict=True
    ):
        assert integers(weights, 39)
        w = [Jet(x) for x in weights]
        assert pass_mix(m, R, w, 24, [0] * 24)
        p = embed(data[a]["target"])
        q = embed(data[b]["target"])
        rhs = [
            -(p[3 * i + j] + (-q[3 * l + j] if j == 1 else q[3 * l + j]))
            for i, l in enumerate([2, 1, 0, 4, 3, 5, 7, 6])
            for j in range(3)
        ]
        err = sum(residual(m, [x.v for x in rhs], w)) + sum(x.width() for x in rhs)
        errors.append(err)
    print("Shared cancellation errors (units of 1e-12)", errors, flush=True)
    assert len(errors) == 10 and max(errors) * 10**7 < 3 * D


def counts():
    cap = 36 * 2 * 1200000000**4 * (100000000 * 320000000) ** 3
    first = None
    for k, _, _, n in stacks(245):
        count = -(-n // (512 * k))
        if first is None and count > cap:
            first = k
    # 2 sqrt(3) (5 (3e-7 + 3 * 12000 * 12e-7) + 256 * 12e-7) < .75
    assert 12 * (5 * (3 + 3 * 12000 * 12) + 256 * 12) ** 2 < 7500000**2
    assert first == 238 and 10**6 * cap < 529 * count
    print("Layer ceiling", cap, "first radius", first, "ppm at 245 <", 529, flush=True)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    data = json.loads((here / "mixed_flaps.json").read_text())
    counts()
    validate(data)
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(visit_grid, [data[mode] for mode in modes], modes))
    print("PASS. All 16 combinations, including the endpoints.")
