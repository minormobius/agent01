"""Two more closed four-flap ranges. See wide_flaps.md."""

import json

from check import add, dot, here, sub
from free_flaps import (
    D,
    Jet,
    apex,
    basecheck,
    central,
    check,
    clear,
    h,
    matrix,
    normal,
    onej,
    pass_box,
    preliminary,
    residual,
    seed,
    two,
)
from stack import stacks

# Retain three shared vector slots plus the two E tips and X.
RET = [1, 2, 3, 4, 5, 6, 8, 9, 10, 17, 18, 19, 26, 27, 28, 29, 30, 31]


def upper(u, v, r):
    P = central.copy()
    for label, j, w, e, sign in [
        (1, Jet(u, r), 5, 7, -1),
        (9, Jet(v, 0, r), 11, 12, 1),
    ]:
        j = j * Jet(16 * D // 31, r=1)
        m = (onej + j * j).inv()
        x = h * (j * j - onej) * m
        P[w] = add(P[label], (-x if sign == -1 else x, Jet(-D // 2), h * two * j * m))
        P[e] = apex(P[label], P[3], P[w], sign)
    P[14] = apex(P[3], P[7], P[12], 1)
    return P


def short(P):
    return [
        [(RET.index(i), x) for i, x in row]
        for row in matrix(P, False)
        if all(i in RET for i, x in row)
    ]


def high_box(data, u, v, r):
    P = upper(u, v, r)
    if not clear(P, wide=True):
        return False
    m = short(P)
    assert len(m) == 25
    t = [data["target"][k] for k in RET[:9]] + [0] * 9
    R, w = preliminary(m, t, seed(data, u, v), 18)
    return pass_box(m, R, w, 18, residual(m, t, w), wide=True)


def replay(high):
    name = "upper" if high else "bridge"
    data = json.loads((here / ("wide_" + name + ".json")).read_text())
    lo, hi = (0, D) if high else (15 * D // 8, 31 * D // 16)
    assert (data["lo"], data["hi"]) == (lo, hi)
    assert len(data["base"]) == 39 and len(data["target"]) == 11
    assert all(type(a) is int for a in data["base"] + data["target"])
    if high:
        assert data["target"][0] == data["target"][7] == 0
    width = 25 if high else 43
    assert len(data["weights"]) == 9 and all(
        len(r) == 9
        and all(len(w) == width and all(type(a) is int for a in w) for w in r)
        for r in data["weights"]
    )
    basecheck(data)
    half = D // 64 if high else D // 256
    num = {}

    def visit(x, y, r):
        if (high_box if high else check)(data, x, y, r):
            num[r] = num.get(r, 0) + 1
            return
        assert r * 2 > D // 1024 and r % 2 == 0, (x, y, r)
        for dx in [-r // 2, r // 2]:
            for dy in [-r // 2, r // 2]:
                visit(x + dx, y + dy, r // 2)

    for x in range(lo + half, hi, 2 * half):
        for y in range(lo + half, hi, 2 * half):
            visit(x, y, half)
    assert sum(n * 4 * r * r for r, n in num.items()) == (hi - lo) ** 2
    for r, n in sorted(num.items()):
        print(name, n, "closed squares of side 1/" + str(D // (2 * r)))


def escape():
    # b=9/4 at A+, b=2 at B+, in scaled reciprocal coordinates.
    # Reconstruct at the two rational coordinates without rounding the inputs.
    p = upper((31 * D) // 36, (31 * D) // 32, 1)
    a = normal(p, (0, 1, 2))
    b = normal(p, (1, 5, 2))
    c = normal(p, (1, 7, 5))
    edge = sub(p[5], p[2])
    for x in [dot(a, b), dot(b, c), dot(a, edge), dot(c, edge)]:
        assert (x.v - x.width()) * 20 > D
    print("Full-scale cone admits a nonzero ray at 9/4.")


def counts():
    cap = 3 * 36 * 2 * 80000000**4 * (10000000 * 32000000) ** 3
    assert cap == 28991029248 * 10**67
    for k, _, _, n in stacks(220):
        count = -(-n // (512 * k))
        if k < 213:
            assert count <= cap
        if k == 213:
            assert count > cap
        if k == 220:
            assert cap * 1000000 < count * 638
    print("Combined ceiling", cap, "crossed at graph radius 213")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    escape()
    counts()
    replay(False)
    replay(True)
    print("PASS wide flaps")
