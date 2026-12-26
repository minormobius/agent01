"""P22 §§9–10. Laurent convolution on the unit circle for all nine choices."""

import sys
from pathlib import Path
from math import isqrt, comb
from contextlib import redirect_stdout
from io import StringIO

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-ac151d9f326f0"))
from four import D, E, T as T, S, H, dot, gap, data  # noqa: E402

q = D * 200**3
scale = q << 29
z = data("nine")
J = {12, 25, 29, 34, 37, 44, 45, 69, 75, 76, 77}
triples = [
    (59, 60, 65),
    (59, 62, 65),
    (59, 64, 65),
    (59, 64, 67),
    (59, 65, 67),
    (60, 62, 65),
    (60, 64, 65),
    (60, 64, 67),
    (60, 65, 67),
]


def predictor(r):
    sites = S | set(r["moves"])
    assert len(sites) == 56 and not H & sites and len(r["C"]) == 26
    P = [[0] * 255 for _ in range(30)]
    for i in range(85):
        for j in range(3):
            a = 3 * i + j
            for k, f in enumerate("xvwu"):
                P[k][a] = 3**k * 200 ** (3 - k) * z[f][i][j]
            for k, c in enumerate(r["C"]):
                t = c[i][j] * (q // 10**29)
                assert abs(t) <= 200 * q and (i in sites or t == 0)
                P[k][a] += t
                P[k + 2][a] -= 10 * t
                P[k + 4][a] += 9 * t
            if i not in sites:
                assert not any(p[a] for p in P[1:])
    return P, sites, [e for e in E if sites.intersection(e)]


def laurent(v):
    # s=(t+1/t)/2. Store exponents from -29 through +29.
    out = [0] * 59
    for k, x in enumerate(v):
        for j in range(k + 1):
            out[29 + 2 * j - k] += (x * comb(k, j)) << (29 - k)
    return out


def sym(a):
    return a[:0:-1] + [2 * a[0]] + a[1:]


# Integer evaluation at a large power of two with balanced unpacking.
def pack(a):
    x = 0
    for k in reversed(a):
        x = (x << 480) + k
    return x


def unpack(x):
    for i in range(73):
        y = ((x + (1 << 479)) & ((1 << 480) - 1)) - (1 << 479)
        x = (x - y) >> 480
        yield y
    assert not x


def test(r):
    # The candidate polynomial is the only input taken from the inverse generator.
    import inverse

    P, sites, F = predictor(r)
    assert len(F) == 156
    R = inverse.sample(P, q, sites, F)
    assert len(R) == 8 and all(len(mat) == 168 and all(len(row) == 156 for row in mat) for mat in R)
    nr = sum(isqrt(sum(x * x for row in mat for x in row)) + 1 for mat in R)
    assert nr < 120000 * 10**10
    cols = [3 * i + j for i in sorted(sites) for j in range(3)]
    B = {h: [pack(sym(list(a))) for a in zip(*(mat[k] for mat in R))] for k, h in enumerate(cols)}
    L = list(map(laurent, zip(*P)))
    d = 2 * scale * 10**10
    assert max(abs(v) for c in L for v in c) < 2**390
    # 6 dot terms, <=15 products each, each factor <2^391 or <2^52.
    # Even with the diagonal subtraction the coefficients fit in 479 bits.
    defect = [0] * 73
    res = 0
    for h, (i, j) in enumerate(F):
        coeff = []
        err = [0] * 117
        err[58] = -(scale**2)
        for c in range(3):
            a, b = 3 * i + c, 3 * j + c
            u = [x - y for x, y in zip(L[a], L[b])]
            for k, x in enumerate(u):
                for m, y in enumerate(u):
                    err[k + m] += x * y
            if a in B:
                coeff.append((pack(u), B[a]))
            if b in B:
                coeff.append((-pack(u), B[b]))
        res += sum(map(abs, err)) ** 2
        for col in range(len(F)):
            val = sum(x * y[col] for x, y in coeff)
            if h == col:
                val -= d << (36 * 480)
            for k, y in enumerate(unpack(val)):
                defect[k] += y * y
    assert defect == defect[::-1]
    dr = sum(isqrt(x) + 1 for x in defect)
    assert dr * 6 < d and res * 10**38 < 4 * scale**4
    vel = [sum(map(abs, laurent([k * x for k, x in enumerate(row) if k]))) for row in zip(*P)]
    sp = max(dot(vel[i : i + 3], vel[i : i + 3]) for i in range(0, 255, 3))
    assert sp * 100 < scale**2
    move = min(dot(r["C"][0][i], r["C"][0][i]) for i in r["moves"])
    assert move > 9 * 10**38
    with redirect_stdout(StringIO()):
        for k in range(-39, 40, 2):
            v = [sum(x * k**j * 40 ** (29 - j) for j, x in enumerate(row)) for row in zip(*P)]
            gap([v[i : i + 3] for i in range(0, 255, 3)], q * 40**29, 16000)
    print(
        sorted(set(r["moves"]) - J),
        1 + nr // 10**10,
        1 + dr * 10**6 // d,
        1 + isqrt(res) * 10**24 // (2 * scale**2),
        1 + isqrt(sp) * 10**6 // scale,
        isqrt(move) // 10**16,
        flush=True,
    )


if __name__ == "__main__":
    sys.modules.pop("geometry", None)  # Owner has a different module with the same name.
    sys.path.append(str(Path(sys.argv[1]).resolve() / "seven/papers/p22"))
    print("triple | upper R, defect x1e6, residual x1e24, speed x1e6 | lower return x1e13")
    for r, t in zip(z["paths"], triples, strict=True):
        assert sorted(J | set(t)) == r["moves"]
        test(r)
