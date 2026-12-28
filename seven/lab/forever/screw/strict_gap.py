"""Exact interval witness for a limitation of the gap test. See strict_gap.md."""

import json

from check import Q, dot, here, rat
from contact_lock import rows
from hinge_family import template
from hinges import span


def geometry():
    # The configurations agree exactly on their shared sites.
    A = rat(27, 50)
    y = template(A, rat(43, 20))
    other = template(A, rat(21, 20))
    for j in [8, 13, 15]:
        y[j] = other[j]
    return y + [other[5], other[11]]


def solve(M):
    # M is the augmented normal system. All exact pivots are positive.
    for i, row in enumerate(M):
        reciprocal = row[i].inv()
        M[i] = [x * reciprocal for x in row]
        for j in range(i + 1, len(M)):
            x = M[j][i]
            for k in range(i + 1, len(row)):
                M[j][k] = M[j][k] - x * M[i][k]
    result = [rat(0)] * len(M)
    for i in reversed(range(len(M))):
        result[i] = M[i][-1] - sum(
            (M[i][j] * result[j] for j in range(i + 1, len(M))), rat(0)
        )
    return result


def verify():
    labels, g, e = rows(geometry(), separate_outer_tips=True)
    data = json.loads((here / "strict_gap.json").read_text())
    assert labels.keys() == data.keys()
    assert all(len(s) == 3 and all(type(t) is int for t in s) for s in data.values())
    v = {k: tuple(rat(t, 10**12) for t in s) for k, s in data.items()}
    E = [r for r in e if span(r) != 8]
    assert (len(labels), len(g), len(E), len(e)) == (22, 76, 49, 51)

    def apply(r, u):
        return sum((dot(t, u[k]) for k, t in r.items()), rat(0))

    def inner(s, r):
        return sum((dot(s[k], r[k]) for k in s.keys() & r.keys()), rat(0))

    z = solve([[inner(s, r) for r in E] + [apply(s, v)] for s in E])
    u = {
        k: tuple(
            t - sum((r[k][j] * a for r, a in zip(E, z, strict=True) if k in r), rat(0))
            for j, t in enumerate(s)
        )
        for k, s in v.items()
    }
    assert all(max(abs(t.hi), abs(t.lo)) < 2 * Q for s in u.values() for t in s)
    for r in e:
        x = apply(r, u)
        assert -Q // 10**40 < x.lo <= 0 <= x.hi < Q // 10**40
    low = min(apply(r, u).lo for r in g)
    print("Minimum signed product, rounded down in units of 1e-12", low * 10**12 // Q)
    assert low * 10**7 > 8 * Q
    print("PASS. 49 independent equations, 2 redundant chords, 76 strict inequalities.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
