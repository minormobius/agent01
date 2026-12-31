"""Sharpness witness and small combinatorial checks for the six-chord bound."""

from itertools import combinations
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from check import rat, choose, dot, cross, sub, norm2, Q


def witness():
    z = rat(0)
    o = z, z, z
    p = [(rat(1), z, z), (rat(1, 2), rat(3, 4).root(), z)]
    for direction in [(1, 0, -1), (0, 1, 0)] * 2:
        p.append(choose([o, p[-1]], direction, 1))
    p.append(choose([o, p[-1], p[0]], 1, 1))
    return p


def test_star(p):
    # Unit equalities follow from the construction. These tight enclosures
    # are consistency checks and do not serve as proofs of equalities.
    for i, v in enumerate(p):
        for w in [v, sub(v, p[i - 1])]:
            x = norm2(w)
            assert x.lo <= Q <= x.hi and x.hi - x.lo < 10**30
    chords = []
    for i, j in combinations(range(7), 2):
        if (j - i) % 7 in (1, 6):
            continue
        a, b = p[i], p[(i + 1) % 7]
        d, e = p[j], p[(j + 1) % 7]
        dist = norm2(sub(a, d))
        assert dist.lo > 0 and (dist.lo > Q or dist.hi < Q)
        if dist.lo > Q:
            chords.append((i, j))
        # Strictly mixed signed minors imply rank three and rule out
        # a nonzero nonnegative dependence of a,b,-d,-e.
        minors = [
            dot(b, cross(d, e)),
            -dot(a, cross(d, e)),
            -dot(e, cross(a, b)),
            dot(d, cross(a, b)),
        ]
        assert any(x.lo > 0 for x in minors) and any(x.hi < 0 for x in minors)
    return chords


def words():
    candidates = []
    for n in range(6):
        for w in combinations(range(14), n):
            if all(any((i + j) % 14 in w for j in range(3)) for i in range(14)):
                candidates.append(w)
    assert len(candidates) == 14
    assert set(candidates) == {
        tuple(sorted((i + j * 3) % 14 for j in range(5))) for i in range(14)
    }
    for shift in [0, 1]:
        pairs = {
            tuple(sorted((j // 2, (j // 2 + 2 + j % 2) % 7)))
            for j in range(shift, 14, 3)
        }
        print(shift, sorted(pairs))


if __name__ == "__main__":
    words()
    p = witness()
    c = test_star(p)
    print("long chords", c)
    assert c == [(0, 3), (0, 5), (1, 4), (1, 6), (2, 5), (3, 6)]
