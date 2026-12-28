"""Replay the completed-contact exclusion in hinges.md. Standard library only."""

import json
from itertools import combinations

from check import Q, add, here, norm2, rat, scale, sub
from contact import CAPS, T, ex, origin, positions
from contact_lock import rows
from stack import stacks

H = 10**10


def span(r):
    # The joining edge also has two V endpoints, on different strips.
    a, b = r
    if a[1] == b[1] == "V" and a[0] == b[0]:
        return abs(int(a[2:]) - int(b[2:]))
    return 0


def verify():
    y = positions()
    adjacent = 0
    for f, g in combinations(T + CAPS, 2):
        if len(set(f) & set(g)) == 2:
            (a,) = set(f) - set(g)
            (b,) = set(g) - set(f)
            assert norm2(sub(y[a], y[b])).lo > 9 * Q // 16
            i, j = set(f) & set(g)
            assert (f.index(i) - f.index(j)) % 3 == (g.index(j) - g.index(i)) % 3
            adjacent += 1
    assert adjacent == 29
    print("All 29 adjoining template face pairs have opposite tips > 3/4 apart")

    labels, ge, all_eq = rows(y)
    eq = [r for r in all_eq if span(r) != 8]
    assert (len(labels), len(ge), len(all_eq), len(eq)) == (22, 76, 51, 49)
    assert [span(r) for r in eq if span(r) > 2] == [4] * 6
    costs = [12] * len(ge) + [9 if span(r) == 4 else 4 for r in eq]
    weights = json.loads((here / "hinges.json").read_text())
    assert len(weights) == 132
    peak = 0
    for j, k in enumerate(labels):
        charges = []
        for axis in range(3):
            worst = 0
            for sign in (1, -1):
                coeff = weights[6 * j + 2 * axis + int(sign < 0)]
                assert all(type(x) is int for x in coeff)
                assert min(coeff[: len(ge)]) >= 0
                residual = dict.fromkeys(labels, origin)
                charge = 0
                for x, row, cost in zip(coeff, ge + eq, costs, strict=True):
                    if x:
                        charge += abs(x) * cost
                        for v, d in row.items():
                            residual[v] = add(residual[v], scale(d, rat(x, H)))
                target = tuple(rat(sign if i == axis else 0) for i in range(3))
                residual[k] = sub(residual[k], target)
                err = sum(
                    max(abs(b.lo), abs(b.hi)) for a in residual.values() for b in a
                )
                assert 10**6 * err < Q
                worst = max(worst, charge)
            charges.append(worst)
        peak = max(peak, sum(c * c for c in charges))
    assert peak < (928 * H) ** 2
    print("132 one-sided tests on 66 coordinates. Residual 1-norm < 1e-6 each")
    print("Maximum Euclidean cost < 928. PASS at eta = 1/1000")


def counts():
    mid = scale(ex, rat(1, 2))
    assert all(norm2(sub(v, mid)).hi < 4 * Q for v in positions())
    bound = 50 * 4 * 2048 * 65536 * 5000**2
    assert bound == 671_088_640_000_000_000
    # Per-ten-million upper bounds on the fraction with this fit.
    limits = {66: 9400000, 70: 240000, 80: 24}
    for k, _, _, total in stacks(80):
        needed = -(-total // (512 * k))
        if k in limits:
            assert bound * 10**7 < limits[k] * needed
            print(f"Radius {k}: thin stack >= {needed:,}, fitted layers <= {bound:,}")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    counts()
