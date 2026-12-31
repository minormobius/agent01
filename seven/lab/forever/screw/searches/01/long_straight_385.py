"""A simultaneous full set of sixth-ring bridges over the moving disk."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_379 import verify as start, repair
from check import Q, I, norm2, sub, rat
from long_straight_disk5 import reference, edges
from long_straight_slit import separated
from long_straight_transfer import verify_inverse, P as S


def enclose(p, active, equations, delta, T, radius, beta, gain):
    """Return per-coordinate displacement bounds, in units of 1/Q."""
    assert max(12*radius*beta + Q//10**6, delta) < Q
    assert delta <= radius and beta*T + gain*delta <= radius
    assert (T+2*delta)*(Q//10**6) + (Q//10**22)*Q + 6*radius**2 < T*Q
    for i, j in equations:
        z = norm2(sub(p[i], p[j]))
        assert max(z.hi-Q, Q-z.lo)*10**22 < Q
    rows = []
    n = verify_inverse(p, None, set(range(len(p)))-active, equations=equations,
                       bound=beta, gain_bound=gain, row_bounds=rows)
    assert n == len(equations) and len(rows) == 3*len(active)
    limits = [(b*T*S + g*delta + S*S-1)//(S*S) for b, g in rows]
    assert max(limits) <= radius
    return {i: limits[3*k:3*k+3] for k, i in enumerate(sorted(active))}


def affected(q, f, active):
    pairs = tests = 0
    for u, v in combinations(f, 2):
        if active.isdisjoint(u+v):
            continue
        pairs += 1
        common = sorted(set(u) & set(v))
        for m in range(1 << len(common)):
            drop = {j for i, j in enumerate(common) if m >> i & 1}
            a, b = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([sub(q[i], q[j]) for i in a for j in b]), (u, v, m)
            tests += 1
    print("affected pairs and partitions", pairs, tests)
    return pairs, tests


def complete(q, f):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    g = f + [tuple(t) for t in data["bridges"]]
    uses = Counter(e for t in f[:847] for e in combinations(sorted(t), 2))
    rim = {e for e, n in uses.items() if n == 1}
    assert len(rim) == len(g[847:]) == 385
    assert {tuple(sorted((t, u))) for t, u, v in g[847:]} == rim
    assert {v for t, u, v in g[847:]} == set(range(617, 1002))
    es = edges([tuple(sorted(t)) for t in g])
    assert len(es) == 2233 and len(g) == 1232
    p, _ = reference()
    p.extend([None]*(1002-len(p)))
    active = set()
    for i, xyz in data["sites"]:
        assert 232 <= i < 1002 and i not in active and len(xyz) == 3
        active.add(i)
        p[i] = tuple(rat(x, 10**24) for x in xyz)
    assert set(range(len(q), 1002)) <= active
    old = {i for i in active if i < 617}
    assert len(active) == 56 and len(old) == 26
    assert not old & {504, 505, 609, 610}
    equations = {e for e in es if not active.isdisjoint(e)}
    anchors = set().union(*equations) - active
    D = 3*Q//10**6
    assert len(anchors) == 20 and max(anchors) < 617
    for i in anchors:
        assert all(max(x.hi-y.lo, y.hi-x.lo) <= D for x, y in zip(q[i], p[i]))
    bounds = enclose(p, active, equations, D, Q//10**8, 4*Q//10**5, 15, 13)
    w = list(q) + [None]*(1002-len(q))
    for i, limits in bounds.items():
        w[i] = [I(x.lo-e, x.hi+e) for x, e in zip(p[i], limits)]
        if i < 617:
            assert norm2(sub(w[i], q[i])).lo > 0, i
    affected(w, g, active)
    return w, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    complete(*repair(*start()))
