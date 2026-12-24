"""Integer checks on the two complete disks. Requires Python 3.10+ and assertions.

Run after seven/lab/refit/bridges/complete/verify_full.py. The present checks
use its exact position correction bound, but no numerical package.
"""

import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Assertions required")

here = Path(__file__).resolve().parent
frames = here.parents[1] / "lab" / "refit" / "bridges" / "complete"
G = 10**32
motions = {
    "side_6": {1: [-11, -4, -11, 165, -97, 171]},
    "side_6b": {1: [0, 0, 0, 18, -15, 25], 2: [-2, -3, 3, 29, -30, 55]},
}


def sub(a, b):
    return [x - y for x, y in zip(a, b)]


def cross(a, b):
    return [a[i - 2] * b[i - 1] - a[i - 1] * b[i - 2] for i in range(3)]


def determinant(rows):
    """Integer fraction-free elimination with row pivoting."""
    t = [r[:] for r in rows]
    n, sign, previous = len(t), 1, 1
    for j in range(n - 1):
        k = next((i for i in range(j, n) if t[i][j]), None)
        if k is None:
            return 0
        if k != j:
            t[k], t[j] = t[j], t[k]
            sign = -sign
        pivot = t[j][j]
        for i in range(j + 1, n):
            for h in range(j + 1, n):
                v = t[i][h] * pivot - t[i][j] * t[j][h]
                t[i][h], remainder = divmod(v, previous)
                assert not remainder
        previous = pivot
    return sign * t[-1][-1]


def check(name, cert):
    z = json.loads((frames / name / "frame.json").read_text())
    q, t = z["Q"], z["T"][:2240]
    assert q == 10**220 and len(t) == 2240
    x = [[v * G // q for v in p] for p in z["X"][:1625]]
    stars = [set() for _ in x]
    normals = []
    for j, (a, b, c) in enumerate(t):
        normals.append(cross(sub(x[b], x[a]), sub(x[c], x[a])))
        for i in (a, b, c):
            stars[i].add(j)
    assert [i for i, s in enumerate(stars) if len(s) == 7] == list(range(617))

    def patch(center, radius):
        verts = {center}
        for _ in range(radius):
            assert all(len(stars[i]) == 7 for i in verts)
            faces = set().union(*(stars[i] for i in verts))
            verts = {i for j in faces for i in t[j]}
        assert len(faces) == [0, 7, 35, 112][radius]
        return {3 * j + k for j in faces for k in range(3)}

    def row(center, code):
        j, k = divmod(code, 3)
        r = sub(x[t[j][k]], x[center])
        n = normals[j]
        assert max(map(abs, r)) < 4 * G and max(map(abs, n)) < G**2
        return cross(r, n) + [a * G for a in n]

    sites = [i for i, s in enumerate(stars)
             if all(len(stars[k]) == 7 for j in s for k in t[j])]
    assert sites == list(range(232)) and len(cert) == len(sites)
    lower = G**18
    for i, codes in enumerate(cert):
        f = patch(i, 2)
        if i in motions[name]:
            v = motions[name][i]
            assert len(v) == 6 and max(map(abs, v)) <= 200
            assert all(sum(a * b for a, b in zip(row(i, k), v)) > 10**7 * G**2 for k in f)
            f = patch(i, 3)
        assert len(codes) == len(set(codes)) == 7 and set(codes) <= f
        m = [row(i, k) for k in codes]
        cof = [(-1)**k * determinant(m[:k] + m[k+1:]) for k in range(7)]
        assert all(a * cof[0] > 0 for a in cof)
        assert all(sum(a * b for a, b in zip(cof, column)) == 0 for column in zip(*m))
        lower = min(lower, min(map(abs, cof)))
    assert lower > 10**12 * G**17 and lower * 10**5 > G**18
    print(name, "centers", len(sites), "blocked at two", len(sites) - len(motions[name]))
    print("Strict at two and blocked at three", list(motions[name]))
    print("Minimum absolute minor in units of 1e-16, rounded down", lower * 10**16 // G**18)


if __name__ == "__main__":
    data = json.loads((here / "certificates.json").read_text())
    assert set(data) == set(motions)
    for name, cert in data.items():
        check(name, cert)
