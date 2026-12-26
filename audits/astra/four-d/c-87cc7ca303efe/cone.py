"""Independent angular coverage check using a uniform mesh and norm margins."""

import sys
from pathlib import Path
from math import isqrt

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-3f07296400705"))
from interval import R, load, speed  # noqa: E402
from annuli import dot, cross, sub, norm, faces  # noqa: E402
from gaps import midpoint  # noqa: E402

G = 20 * R
weights = [
    {121: 20},
    {536: 10, 328: 10},
    {200: 15, 328: 5},
    {535: 20},
    {201: 5, 537: 14, 538: 1},
    {201: 10, 537: 10},
    {201: 10, 329: 10},
]
fixed = {frozenset(f) for f in faces if max(f) < 617}
for a, b in [(0, 1), (2, 3), (4, 5), (5, 6), (6, 0)]:
    assert frozenset(set(weights[a]) | set(weights[b])) in fixed
assert frozenset([121, 329, 536]) in fixed
cycle = [0, 2, 4, 5, 6, 0]
turns = list(zip(cycle, cycle[1:])) + [(2, 1), (0, 1), (4, 3), (2, 3)]
indices = set().union(*weights)
m = 4096
e = (102 * G // 10**6) + (17 * G + 100 * m - 1) // (100 * m)
assert 100 * e < G
assert 6 * 1001**2 + 12 * 1001 * 10 + 800 < 7 * 10**6
for number in range(1, 10):
    C = load(sys.argv[2], number)
    assert max(speed(C[i]) for i in indices) * 100 < 17 * R
    slack = G**3
    margin = G**2
    for k in range(1 - m, m, 2):
        p = {i: midpoint(C[i], k, m) for i in indices}
        u = {i: sub(q, p[536]) for i, q in p.items()}
        d = tuple(20 * t for t in u[329])
        v = [tuple(sum(w * u[i][j] for i, w in z.items()) for j in range(3)) for z in weights]
        assert max(map(norm, [d] + v)) * 10**6 <= 1001**2 * G * G
        for x in v[1:]:
            proj = dot(d, x)
            t = min(proj, G * G - proj) - 5 * e * G
            assert t > 0
            margin = min(margin, isqrt(3 * t * t) - isqrt(norm(cross(d, x))) - 1 - 5 * G * e)
        slack = min(slack, min(dot(d, cross(v[i], v[j])) for i, j in turns) - 7 * e * G * G)
    assert margin > 0 and slack > 0
    print(
        number,
        "cone and sign slack floors x1e9",
        margin * 10**9 // G**2,
        slack * 10**9 // G**3,
        flush=True,
    )
