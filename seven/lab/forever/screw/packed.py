"""Check the zero-step data for the variable-step strip in paths.md."""

import json
from itertools import combinations

from check import G, Q, choose, here, norm2, rat, sub
from gates import template
from strip import shifted, topology


def label(a):
    u, i = a
    return u, i % 3


def limit(data, B, P):
    a, b = rat(-1, 2), rat(3).root() * rat(1, 2)

    def rotate(p, j):
        x, y, z = p
        for _ in range(j % 3):
            x, y = a * x - b * y, b * x + a * y
        return x, y, z

    X = [(a, -b * rat(1, 3), rat(0))]
    assert len(P) == len(data["choices"]) + 1
    for row, c in zip(P[1:], data["choices"]):
        y = [rotate(X[t], i) for t, i in row]
        # All square roots and inverses in choose require positive lower bounds.
        assert len(row) == (3 if isinstance(c, int) else 2)
        p = choose(y, c, data["grid"])
        for q in y:
            val = norm2(sub(p, q))
            assert val.lo <= Q <= val.hi
        X.append(p)
    positions = {(t, r): rotate(p, r) for t, p in enumerate(X) for r in range(3)}
    faces = set()
    offsets = {}
    for j in range(3):
        for k, f in enumerate(B):
            g = shifted(f, j)
            labels = tuple(map(label, g))
            assert len(set(labels)) == 3
            F = tuple(sorted(labels))
            if k:
                assert F not in faces
                for i, x in enumerate(labels):
                    y = labels[i - 1]
                    d = g[i - 1][1] - g[i][1]
                    for edge, h in [((x, y), d), ((y, x), -d)]:
                        assert offsets.setdefault(edge, h) == h
            else:
                assert F == ((0, 0), (0, 1), (0, 2))
            faces.add(F)
    assert len(faces) == 3 * len(B) - 2
    return positions, sorted(faces)


def check_projection(points, faces):
    def grid(a):
        v = (a.lo + a.hi) * G // (2 * Q)
        assert (v - 2) * Q <= a.lo * G <= a.hi * G <= (v + 2) * Q
        assert abs(v) < 10 * G
        return v

    xy = {k: tuple(map(grid, p[:2])) for k, p in points.items()}

    def det(p, q, r):
        u, v = xy[p]
        x, y = xy[q]
        j, k = xy[r]
        return (x - u) * (k - v) - (y - v) * (j - u)

    # Coordinate errors <=2 and edge components <20G on this grid.
    # Both product errors together are bounded by 320G+32.
    margin = G * G // 20000
    assert margin > 320 * G + 32
    for f in faces:
        assert abs(det(*f)) > margin

    def apart(f, g, common):
        for a, b in [(f, g), (g, f)]:
            for i, p in enumerate(a):
                q = a[i - 1]
                if not common <= {p, q}:
                    continue
                sg = 1 if det(p, q, a[i - 2]) > 0 else -1
                if all(sg * det(p, q, s) < -margin for s in b if s not in common):
                    return True
        return False

    counts = [0, 0, 0]
    for f, g in combinations(faces, 2):
        common = set(f) & set(g)
        assert apart(f, g, common), (f, g)
        counts[len(common)] += 1
    return counts


def verify():
    d = json.loads((here / "packed.json").read_text())
    B, P = template(d)
    levels = topology(4, B, P, d["extra"])
    assert [levels.count(j) for j in range(6)] == [1, 2, 5, 13, 34, 73]
    points, faces = limit(d, B, P)
    for f in faces:
        for i, k in enumerate(f):
            r = norm2(sub(points[k], points[f[i - 1]]))
            assert r.lo <= Q <= r.hi
    counts = check_projection(points, faces)
    print(len(points), "labels", len(faces), "faces", counts, "pairs by shared labels")
    print("PASS packed.json")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
