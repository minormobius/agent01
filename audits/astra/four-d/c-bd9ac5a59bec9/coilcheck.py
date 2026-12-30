"""Symbolic unequal folds and a fresh residual computation using the source's indexing."""

from itertools import product
from math import isqrt
from pathlib import Path
from fractions import Fraction as Q
import json
import sys
import sympy as s


def product_table():
    A, B, X, Y = s.symbols("A B X Y")
    r = s.sqrt(3) / 2
    a = s.Matrix([1, 0, 0])
    b = s.Matrix([s.Rational(1, 2), r, 0])
    e = s.Matrix([-r, s.Rational(1, 2), 0])
    p = a / 2 - r * s.Matrix([0, A, X])
    q = b / 2 + r * (B * e - s.Matrix([0, 0, Y]))
    left = s.Matrix([0, -X, A])
    m = s.Matrix([0, 0, 1])
    n = Y * e + B * m
    rays = (-a, -b, n.cross(left))
    half = s.Rational(1, 2)
    want = [
        [half, (1 - 3 * B) / 4, 1, half],
        [1, half, half, (1 - 3 * A) / 4],
        [
            -(2 * A * Y + B * X) / 2,
            (3 * X - 2 * A * Y - B * X) / 4,
            -(A * Y + 2 * B * X) / 2,
            (3 * Y - A * Y - 2 * B * X) / 4,
        ],
    ]
    for i, v in enumerate(rays):
        for j, x in enumerate((-b, -q, -a, -p)):
            err = s.expand(v.dot(x) - want[i][j]).subs({X**2: 1 - A**2, Y**2: 1 - B**2})
            assert s.expand(err) == 0
    assert s.Matrix([[s.expand(f.dot(v)) for v in rays] for f in (n, left, m)]) == s.diag(
        r * Y, r * X, r * X * Y
    )
    z = 1 + s.sqrt(3)
    assert s.expand(2 - (s.sqrt(3) - 1) * z) == s.expand((3 - s.sqrt(3)) * z - 2 * s.sqrt(3)) == 0
    print("12 unequal-fold products, 9 cone pairings and both threshold equalities exact")


def exact_points(name):
    h = s.Rational(1, 2)
    if name == "turn":
        return [s.eye(3).col(i) * sign / s.sqrt(2) for sign in (1, -1) for i in range(3)]
    if name == "site":
        p = [[0, a * h, b * (1 + s.sqrt(5)) / 4] for a, b in product((-1, 1), repeat=2)]
        return [s.Matrix(v[i:] + v[:i]) for i in range(3) for v in p]
    tri = [(1 / s.sqrt(3), 0), (-1 / s.sqrt(12), h), (-1 / s.sqrt(12), -h)]
    return [s.Matrix([*u, z]) for z in (-h, h) for u in tri] + [
        s.Matrix([*tri[i], 0]) * (-1 - s.sqrt(6)) / 2 for i in (2, 0, 1)
    ]


def enclose(x):
    """Outward intervals for linear combinations of square roots, width < 1e-55."""
    den = 10**65
    lo = hi = 0
    for term in s.Add.make_args(s.expand(x)):
        c, r = term.as_coeff_Mul()
        n = r**2
        assert n.is_Integer and c.is_Rational and r.is_positive
        k = isqrt(int(n) * den * den)
        lo += min(c * k, c * (k + 1))
        hi += max(c * k, c * (k + 1))
    assert hi - lo < den // 10**55
    return lo / den, hi / den


def rows(src):
    sys.path.insert(0, str(src))
    import winding as w

    table = json.loads((src / "winding.json").read_text())
    unit = 10**40
    assert w.ONE == unit
    for name, cap in (("turn", 260), ("prism", 437), ("site", 507)):
        points, label, pressure, edges, targets, cells = w.system(name)
        real = exact_points(name)
        assert len(points) == len(real)

        def check(v, u):
            for x, y in zip(v, u, strict=True):
                a, b = enclose(x)
                assert y - 20 < a * unit and b * unit < y + 20

        for v, u in zip(real, points, strict=True):
            check(v, u)
        known = {}
        for i in range(0, len(pressure), 3):
            group = pressure[i : i + 3]
            labels = tuple(label[j] for j, _ in group)
            if labels not in known:
                a, b, c = (real[j] for j in labels)
                for step in (a - b, b - c, c - a):
                    assert s.expand(step.dot(step)) == 1
                n = (b - a).cross(c - a) * 4 / s.sqrt(3)
                assert enclose(n.dot(a))[0] > 0
                check(n, group[0][1])
                known[labels] = group[0][1]
            assert all(row == known[labels] for v, row in group)
        for f, g in product(known, repeat=2):
            if len(set(f) & set(g)) == 2:
                assert 5 * sum(x * y for x, y in zip(known[f], known[g])) > unit * unit
        todo = set(product(targets, range(3), (1, -1)))
        used = set()
        worst = Q(0)
        scale = 10**6
        for i, k, sign, lam, om in table[name]:
            todo.remove((i, k, sign))
            lhs = [[0, 0, 0] for j in range(len(label))]
            lhs[i][k] = sign * scale * unit
            penalties = 0
            for idx, coeff in lam:
                assert coeff >= 0
                v, n = pressure[idx]
                if coeff:
                    used.add(v)
                penalties += coeff * (40 * unit + 60000)
                for j in range(3):
                    lhs[v][j] += coeff * n[j]
            for idx, coeff in om:
                a, b = edges[idx]
                if coeff:
                    used.update([a, b])
                penalties += abs(coeff) * (4 * unit + 240000)
                for j in range(3):
                    u = coeff * (points[label[a]][j] - points[label[b]][j])
                    lhs[b][j] += u
                    lhs[a][j] -= u
            r = Q(1000 * sum(abs(y) for row in lhs for y in row) + penalties, unit * 1000 * scale)
            worst = max(worst, r)
        assert not todo and 3 * worst**2 < Q(cap, 1000) ** 2
        if name == "turn":
            assert used == set(targets) == {2, 3, 4, 5}
        ppm = isqrt(int(3 * worst**2 * 10**12)) + 1
        print(
            name,
            cells,
            "triangles,",
            len(table[name]),
            "signed certificates,",
            len(used),
            "vertices used, norm ratio <",
            ppm,
            "ppm",
        )


if __name__ == "__main__":
    product_table()
    # For b=|d_i|, move fraction 7b/2 to the centroid.
    assert Q(49, 48) * Q(999, 1000) ** 2 > Q(1007, 1000) ** 2
    assert 28 + Q(93, 10) < 40
    rows(Path(sys.argv[1]))
