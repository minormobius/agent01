"""Two exact positive-normal collars with winding defects, for quad_turns.md."""
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path
import json

if not __debug__:
    raise RuntimeError("Enable assertions")

faces = [tuple((i+j) % 8 for j in range(3))[::(-1)**i] for i in range(8)]
for k in range(4):
    i = 2*k
    faces.extend([(i, (i+2) % 8, 8+k), (i, 8+k, 12+k), (i, 12+k, 8+(k-1) % 4)])
edges = sorted({tuple(sorted(e)) for f in faces for e in combinations(f, 2)})
assert len(edges) == 36


def sub(p, q):
    return tuple(a-b for a, b in zip(p, q))


def det(p, q):
    return p[0]*q[1]-p[1]*q[0]


def area(x, polygon):
    return sum(det(x[i], x[j]) for i, j in zip(polygon, polygon[1:]+polygon[:1]))/2


def rank(x):
    matrix = []
    for i, j in edges:
        d = sub(x[i], x[j])
        assert abs(sum(t*t for t in d)-1) < F(2, 10**12)
        matrix.append([s*(int(i == k)-int(j == k)) for k in range(16) for s in d])
    # Solve all unit right hand sides, setting free coordinates to zero.
    n = len(matrix)
    rows = [r + [F(i == j) for j in range(n)] for i, r in enumerate(matrix)]
    cols = []
    for i in range(n):
        v, a, b = max((abs(rows[a][b]), a, b) for a in range(i, n)
                      for b in range(48) if b not in cols)
        assert v > 0
        cols.append(b)
        rows[a], rows[i] = rows[i], rows[a]
        row = [t/rows[i][b] for t in rows[i]]
        for j in range(n):
            if j != i and rows[j][b]:
                rows[j] = [y-rows[j][b]*z for y, z in zip(rows[j], row)]
        rows[i] = row
    inv = [r[48:] for r in rows]
    assert max(sum(map(abs, r)) for r in inv) < 100
    for i, r in enumerate(matrix):
        use = [(r[b], v) for b, v in zip(cols, inv) if r[b]]
        for j in range(n):
            assert sum(t*v[j] for t, v in use) == (i == j)
    radius = F(1, 10**9)
    assert 100*(F(1, 10**12) + 6*radius**2) < radius
    assert 100*12*radius < 1


def wind(x, v):
    link = {(f[(i+1) % 3], f[i-1]) for f in faces for i in range(3) if f[i] == v}
    assert len(link) == (3 if v % 2 else 7)
    arcs = [(sub(x[i], x[v]), sub(x[j], x[v])) for i, j in link]
    if v % 2:
        left, right = map(set, zip(*link))
        start, = left-right
        end, = right-left
        arcs.append((sub(x[end], x[v]), sub(x[start], x[v])))
        assert det(*arcs[-1]) < -F(3, 10)  # short clockwise closing arc
    count = 0
    for a, b in arcs:
        assert min(abs(a[1]), abs(b[1])) > F(1, 1000)
        count += int(a[1] < 0 < b[1] and det(a, b) > 0)
        count -= int(b[1] < 0 < a[1] and det(a, b) < 0)
    return count


def check(points, expected):
    x = [tuple(F(t, 10**13) for t in p) for p in points]
    assert len(x) == 16 and max(abs(t) for p in x for t in p) < 5
    rank(x)
    assert min(det(sub(x[j], x[i]), sub(x[k], x[i])) for i, j, k in faces) > F(59, 1000)
    outer = area(x, [1, 3, 5, 7])
    middle = area(x, [0, 2, 4, 6])
    inner = area(x, [a for i in range(4) for a in (8+i, 12+(i+1) % 4)])
    assert outer > F(3, 10) and middle < -F(1, 4) and inner < -2
    turns = tuple(wind(x, i) for i in range(8))
    assert turns == expected
    print("positive 20/20, even turns", turns[::2], "odd extra turns", turns[1::2])


if __name__ == "__main__":
    first, second = json.loads(Path(__file__).with_suffix(".json").read_text())
    check(first, (1, 0, 2, 0, 1, 0, 2, 0))
    check(second, (1, 1, 1, 0, 1, 1, 1, 0))
