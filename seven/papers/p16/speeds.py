"""Integer replay of all forced speeds on the follow-up family of Paper 15."""

from pathlib import Path
import json
import sys

if not __debug__:
    raise RuntimeError("Enable assertions")
here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "p15"))
from rim32 import z, E, dot, sub, cross, slow

G, D = 10**30, 10**17


def replay():
    rows = json.loads((here / "all.json").read_text())
    x = [[p * G // z["Q"] for p in v] for v in z["X"]]
    stars = [[] for _ in x]
    for i, j, k in z["T"]:
        normal = cross(sub(x[j], x[i]), sub(x[k], x[i]))
        for v in (i, j, k):
            stars[v].append(normal)
    allowed = set(range(85)) | {115, 117}
    for i in allowed:
        assert len(stars[i]) == (7 if i < 85 else 3)
        cols = list(zip(*stars[i]))
        cut = 800 if i == 0 else 450 if i < 85 else 6
        m = [
            [dot(a, b) - (j == k) * cut**2 * G**4 // 10**6 for j, a in enumerate(cols)]
            for k, b in enumerate(cols)
        ]
        assert m[0][0] > 0 and m[0][0] * m[1][1] > m[0][1] ** 2
        assert dot(m[0], cross(m[1], m[2])) > 0
    keep = sorted(set(range(85, 232)) - slow)
    assert len(keep) == 32 and set(rows) == {str(j) for j in keep}
    worst = 0
    for j in keep:
        i, sign, ids, eps, coeff = rows[str(j)]
        assert type(i) is int and i in ids and tuple(sorted([i, j])) in E
        assert type(sign) is int and abs(sign) == 1
        assert type(eps) is int and 10**9 <= eps <= D
        assert ids == sorted(set(ids)) and all(
            type(k) is int and k in allowed for k in ids
        )
        if ids[-1] >= 85:
            assert eps >= 10**12 and (i, j) in ((115, 190), (117, 194))
        assert 0 in ids and all(type(a) is int and abs(a) <= D * 10**6 for a in coeff)
        r = {a: [0, 0, 0] for a in ids}
        it = iter(coeff)
        for a, b in E:
            if a in r and b in r:
                y = next(it) * G
                for h, e in enumerate(sub(x[b], x[a])):
                    r[a][h] -= y * e
                    r[b][h] += y * e
        for h, e in enumerate(sub(x[j], x[i])):
            r[i][h] -= sign * D * G * e
        for a in ids:
            for n in stars[a]:
                beta = next(it)
                assert beta >= 0
                for h in range(3):
                    r[a][h] += (beta + 2 * D * (a == 0) + eps) * n[h]
            error = max(map(abs, r[a]))
            assert error * 10**10 < D * G**2, (j, a, error / (D * G**2))
            worst = max(worst, (error + G**2 - 1) // G**2)
        assert next(it, None) is None
    print("Maximum grid residual in units of 10^-17, rounded up", worst)
    print("All 32 fast vertices forced for every one-sided tangent", keep)


if __name__ == "__main__":
    replay()
