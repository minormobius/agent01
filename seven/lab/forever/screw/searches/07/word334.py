"""Prescribed hits and skips on 334 disks. Run python3 -BS word334.py."""

from fractions import Fraction as Q
from itertools import product
from unittest.mock import patch

import length334 as length
import omit334 as omit
import power334 as power
from check import dot
from motion import add, scale
from power334 import base, finite, rates
from shut import Box, box
from slide334 import faces

LOW, HIGH = Q("4.8"), Q("5.35")
# Add this fixed direction to the ideal step at the current split bound.
DIRECTIONS = (
    tuple(
        map(
            Q,
            [
                "1.089458742",
                "-.017727504",
                ".01",
                "-4.198575965",
                "0",
                ".210150507",
                "-1.329606832",
                "-.01",
                "-3.096304701",
                "0",
                ".246142465",
                "1.012000668",
            ],
        )
    ),
    tuple(
        map(
            Q,
            [
                ".262248506",
                "-.040144549",
                ".01",
                "-2.203193728",
                "0",
                ".049143954",
                "-.824279848",
                "-.01",
                "-1.717582047",
                "0",
                ".146914641",
                ".465485688",
            ],
        )
    ),
)


def basis(skip):
    # Ten equations of omit334 section 3. Return the responses to p and b.
    fun = power.column if skip else length.column
    slots = [*base.COLUMNS, 10, 11, 9]
    data = [fun([int(i == j) for i in range(12)]) for j in slots]
    mat = list(zip(*data, strict=True))

    def solve(p, b):
        z = finite.eliminate(
            [
                list(row[:-1]) + [int(i == 2) * power.kappa * b - row[-1] * p]
                for i, row in enumerate(mat)
            ]
        )
        return [*z[:4], box(p), *z[4:8], box(p), *z[8:]]

    return solve(1, 0), solve(0, 1)


def transfer(columns):
    u, v = columns
    return ((u[10], v[10]), (u[11], 1 + v[11]))


def late(columns, skip, t):
    w = add(columns[0], scale(t, columns[1]))
    strict = add(w, DIRECTIONS[skip])
    tnext = (t + w[11]) * w[10].reciprocal()
    omit.inside(tnext, LOW, HIGH)
    assert w[10].lo > 4 and strict[10].hi < 5 and w[11].lo > 15
    delta = DIRECTIONS[skip]
    assert delta[10] > 0 and LOW * delta[10] - delta[11] > Q(".169")
    rows = (power.column if skip else length.column)(strict)
    rows[2] -= power.kappa * t
    assert min(z.lo for z in rows) > Q(".008")
    assert rows[8].lo > 3 and rows[9].lo > Q(".09")
    ray, other = rates(w), rates(strict)
    for k in "CzxMyA":
        assert dot(power.v[k], ray[k]).hi < 0
    for k in "CzxMyAU":
        assert dot(power.v[k], other[k]).hi < 0
    axis = base.normal("BxN")
    assert -dot(axis, ray["N"]).hi > 8
    x = ray["x"]
    j = add(ray["N"], power.opening["j"])
    d, h = dot(axis, j), -dot(axis, x)
    assert h.lo > 14
    if skip:
        assert d.lo <= 0 <= d.hi
    else:
        # Also certify both coefficients separately for the whole interval in t.
        assert d.lo > 2 and j[0].lo > 0 and x[0].lo > 0
    print(
        "T" if skip else "L",
        float(t),
        "ratio, next bound",
        float(w[10].lo),
        float(tnext.lo),
    )
    return w, strict


def comparisons():
    power.setup()
    e = omit.early_system(False)[0]
    s = omit.early_system(True)[0]
    f, q = omit.coupled()
    systems = [basis(z) for z in [0, 1]]
    tests = []
    kinds = ""
    extra = [
        (s, omit.S_PLUS, 50, 42),
        (f, omit.E_PLUS, 45, 34),
        (q, omit.Q_PLUS, 50, 42),
    ]
    first = None
    for name, step, end, skip, t in [
        ("E", e, omit.E_PLUS, 0, LOW),
        ("S", s, omit.S_PLUS, 1, LOW),
        ("P", f, omit.E_PLUS, 0, HIGH),
        ("Q", q, omit.Q_PLUS, 1, HIGH),
    ]:
        w, strict = late(systems[skip], skip, t)
        with patch.multiple(power, EARLY_END=end, LATE_END=strict):
            tests.extend(power.corners(step, w, t))
        kinds += name + ("T" if skip else "L")
        if first is None:
            first = w, strict
        else:
            extra.append((w, strict, 50 if skip else 46, 42 if skip else 38))
    assert len(tests) == 24
    tilts = []
    weak = 0
    for a, g in product(faces, repeat=2):
        if base.read(a, g) in base.table(0, power.D, power.H, power.Q0):
            tilts.append((a, g))
        else:
            weak += length.test_face(a, g, tests, kinds)
    assert (len(tilts), weak) == (47, 29)
    print("24 cases on 213 strict and 29 weak pairs")
    with patch.object(length, "LATE", first[1]):
        length.test_tilts(tilts, e, first[0], extra)
    return [transfer(z) for z in systems]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        comparisons()
    finally:
        Box.scale = old
