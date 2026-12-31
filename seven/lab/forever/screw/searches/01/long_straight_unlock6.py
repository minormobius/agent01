"""Jointly repair twelve centers that could not close at any bridge angles."""

import json
from pathlib import Path

from long_straight_193 import complete, repair, start, structure, identify6, check_pairs
from long_straight_385 import edges, verify_inverse, S
from check import I, Q, norm2, sub, rat


def solve(p, active, equations, errors):
    """All errors and limits are scaled by Q, matrix entries by S."""
    assert all(len(row) == 3 for row in errors.values())
    D = max(max(row) for row in errors.values())
    R, T = 35*Q//10**5, 75*Q//10**8
    assert D <= 37*Q//10**6 < R
    assert 12*54*R + Q//10**6 < Q
    assert (T+2*D)*(Q//10**6) + (Q//10**22)*Q + 6*R**2 < T*Q
    for i, j in equations:
        z = norm2(sub(p[i], p[j]))
        assert max(z.hi-Q, Q-z.lo)*10**22 < Q
    rows = []
    n = verify_inverse(p, None, set(range(len(p)))-active, equations=equations,
                       bound=54, gain_bound=48, row_bounds=rows, input_errors=errors)
    assert n == len(equations) and len(rows) == 3*len(active)
    limits = [(b*T*S + g + S*S-1)//(S*S) for b, g in rows]
    assert max(limits) <= R
    print("max input and output coordinate bounds", D/Q, max(limits)/Q)
    return {i: limits[3*k:3*k+3] for k, i in enumerate(sorted(active))}


def refit(q, f, data, expected, sizes, *, inner=(), auxiliary=()):
    assert (len(q), len(f)) == (1002, 1232)
    variables, equations, inputs, moved = sizes
    centers = data["centers"]
    assert sorted(centers) == expected
    links = structure(f)
    g = f.copy()
    for j, t in enumerate(centers, len(q)):
        m, a, b = links.pop(t)
        assert m == 1
        g.extend([(t, a, j), (t, b, j)])
    p = [None]*(len(q)+len(centers))
    active = set(data["active"])
    assert set(range(1002, len(p))) <= active <= set(range(len(p)))
    assert active.intersection(range(232)) == set(inner)
    assert len(active) == variables
    es = edges([tuple(sorted(t)) for t in g])
    eq = {e for e in es if not active.isdisjoint(e)}
    anchors = set().union(*eq) - active
    assert len(eq) == equations and len(anchors) == inputs and max(anchors) < 617
    for i, xyz in data["sites"]:
        assert 0 <= i < len(p) and p[i] is None and len(xyz) == 3
        assert all(isinstance(x, int) for x in xyz)
        p[i] = tuple(rat(x, 10**24) for x in xyz)
    assert {i for i, v in enumerate(p) if v is not None} == anchors | active
    errors = {i: [max(x.hi-y.lo, y.hi-x.lo) for x, y in zip(q[i], p[i])]
              for i in anchors}
    bounds = solve(p, active, eq, errors)
    w = q + [None]*len(centers)
    for i, limits in bounds.items():
        w[i] = [I(x.lo-e, x.hi+e) for x, e in zip(p[i], limits)]
    old = {i for i in active if i < 617}
    assert set(auxiliary) <= old and len(old - set(auxiliary)) == moved
    assert all(norm2(sub(w[i], q[i])).lo > 0 for i in old - set(auxiliary))
    counts = identify6(w, g)
    assert {i for i in counts if counts[i] == 7} == set(range(232)) | set(centers)
    check_pairs(w, g, active)
    return w, g


def unlock(q, f):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    expected = [233, 236, 245, 252, 279, 287, 292, 315, 321, 325, 334, 375]
    return refit(q, f, data, expected, (143, 326, 67, 53))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    unlock(*complete(*repair(*start())))
