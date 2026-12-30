"""A proposed plane is used only after checking its integer coefficients on all balls."""

from scipy.optimize import linprog
from vec import dot

proposals = {}


def separate(key, rows):
    # Every row requires L.v > penalty * |L|_1. Optimize with interval endpoints.
    def passes(w):
        size = sum(abs(x) for x in w)
        return all(dot(w, v) > size * gap for v, gap in rows)

    for i in range(3):
        if all(x[i] > g for x, g in rows) or all(-x[i] > g for x, g in rows):
            return True
    old = proposals.setdefault(key, [])
    if any(passes(w) for w in old):
        return True
    constraints = []
    for v, gap in rows:
        d = float(gap)
        constraints.append(
            [d - float(x.lower()) for x in v] + [d + float(x.upper()) for x in v] + [1]
        )
    # Use positive and negative parts with one unit of total mass available.
    sol = linprog(
        [0] * 6 + [-1],
        A_ub=constraints + [[1] * 6 + [0]],
        b_ub=[0] * len(rows) + [1],
        bounds=[(0, None)] * 6 + [(None, None)],
        method="highs",
    )
    if not sol.success or sol.x[-1] <= 0:
        return False
    w = tuple(round(float(t) * 10**8) for t in sol.x[:3] - sol.x[3:6])
    if passes(w):
        old.insert(0, w)
        return True
    return False
