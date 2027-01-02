"""Test all six omission steps in an eight-disk stack. Run python3 -BS omitsample.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import sub
from clearsample import CRITICAL as SKIP
from clearsample import DROP
from eight import cramer
from lengthsample import IDEAL_DROPS, SECOND, miss, pos
from motion import add, scale
from omit334 import E_PLUS, Q_PLUS, S_PLUS, T_PLUS, length
from powersample import EPS, ETA, HIGH, LATE, N, disk
from ratesample import CRITICAL, GRID
from sample334 import separate, sphere
from shut import Box, box
from slide334 import faces
from unit334 import frame


def steps():
    first = list(
        map(
            Q,
            [
                "16.71091584762651",
                "-4.0449879766611465",
                "0",
                "-40.971643592888505",
                "1",
                "2.2145722589154175",
                "-5.9625556556779",
                "0",
                "-22.79335722183451",
                "1",
                "2.149440915267982",
                "0",
            ],
        )
    )
    second = list(
        map(
            Q,
            [
                "23.10617149349846",
                "-3.875905451399889",
                "0",
                "-39.259008350766464",
                "1",
                "3.4580960463427735",
                "-2.5213175548818683",
                "0",
                "-19.325977565923303",
                "1",
                "1.7940087759032615",
                "0",
            ],
        )
    )
    return {
        "E": ([*CRITICAL, 0], E_PLUS, IDEAL_DROPS[0], 45, 38),
        "S": ([*SKIP, 0], S_PLUS, DROP, 50, 42),
        "P": (first, E_PLUS, Q("36.83923442863254"), 45, 34),
        "Q": (second, Q_PLUS, DROP, 50, 42),
        "L": (SECOND, length.LATE, IDEAL_DROPS[1], 46, 38),
        "T": (LATE, T_PLUS, DROP, 50, 42),
    }


def example(word):
    table = steps()
    assert len(word) == N - 1
    eps = [EPS * max(Q(1, N), Q(3, 2) ** (i + 1 - N)) for i in range(N)]
    first = ETA / 10**7
    data = []
    for i, kind in enumerate(word):
        e = eps[i]
        ideal, end, b0, b1, dy = table[kind]
        w = add(scale(1 - e, ideal), scale(e, end))
        first /= w[10]
        data.append((w, (1 - e) * b0 + e * b1, dy))
    h, ref = frame()
    s = box(ETA * Q("85.802726195994") + first)
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    u = list(scale(first / (E_PLUS[10] - 1), E_PLUS))
    u[11] = eps[0] * first / 10000
    vB, vY, lam = Q(0), HIGH * ETA, first
    family = []
    for i, e in enumerate(eps):
        family.append(disk(ref, h, u, lam, vB, vY, e))
        if i < len(data):
            w, db, dy = data[i]
            u = add(u, scale(lam, w))
            vB -= ETA * lam * db
            vY -= ETA * lam * dy
            lam *= w[10]
    assert lam == ETA / 10**7
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(faces, repeat=2):
            assert separate(x, y, f, g, GRID // 10**57), (i, j, f, g)
    print(word, "sin(q)/eta", float(s.lo / ETA), "gap > 1e-57")
    print(N * 136, "internal and", N * (N - 1) // 2 * 289, "cross comparisons passed.")
    hits = []
    for i, x in enumerate(family):
        for j, y in enumerate(family):
            if i == j:
                continue
            if j != i + 1 or word[i] in "SQT":
                miss(x, y)
                continue
            t, u, v = cramer(
                sub(pos(x, "x"), pos(x, "j")),
                sub(pos(y, "N"), pos(y, "B")),
                sub(pos(y, "N"), pos(y, "x")),
                sub(pos(y, "N"), pos(x, "j")),
            )
            assert 0 < t.lo <= t.hi < 1 and u.lo > 0 and v.lo > 0 and (u + v).hi < 1
            hits.append((i + 1, j + 1, float(t.lo)))
    print(hits, N * (N - 1) - len(hits), "planes missed")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**130
        example("EPQSLTT")
        example("PQPQPQT")
    finally:
        Box.scale = old
