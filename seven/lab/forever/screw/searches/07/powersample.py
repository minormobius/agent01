"""Check a change of step in a clear stack. Run python3 -BS powersample.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import cross, dot, sub
from clearsample import CRITICAL, DROP
from finite334 import PATCH
from motion import add, scale
from power334 import EARLY_END, LATE_END
from ratesample import GRID, grid
from sample334 import norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import edges, faces
from splitsample import seg
from unit334 import SEED, frame
from unitsample import image

LATE = [*CRITICAL, Q("18.143211682")]
LATE[3], LATE[6], LATE[8], LATE[10] = map(
    Q, ["-70.86304219", "-20.05928943", "-50.25030691", "4.51406379928932"]
)
ETA = Q(1, 10**20)
EPS = Q(".04")
N = 8
HIGH = Q(".8544339987731782") * (1 - EPS / N) + Q(".83") * EPS / N


def disk(ref, h, data, lam, vB, vY, eps):
    motion = [box(Q(k) * ETA) for k in SEED.split()]
    d, b, f = motion[6:9]
    r, s, t, C, X, U, y, N0, z, _, _, split = data
    assert data[10] - data[9] == lam
    x = {"B": add(ref["B"], (r, h * s, h * vB))}
    du = h * (1 + t - s)
    dy = h * vY
    x["Y"] = (
        x["B"][0] - (1 - du * du - (dy - x["B"][2]) * (dy - x["B"][2])).sqrt(),
        h * t,
        dy,
    )
    dv = {
        "C": C,
        "X": HIGH * ETA - d + X,
        "U": -d + U,
        "y": y,
        "N": b + N0,
        "z": f + z,
        "A": y - lam,
        "Z": f + z - split,
        "I": C - eps * lam**2 / 10000,
        "V": vB - eps * ETA * lam / 100,
    }
    bars = {"BY"}
    order = "CBY XBY UBX yBC NBy xBUN zCy ACz ZCA IAZ VAI jAVx MAzj WCZY"
    for step in order.split():
        k, i, j, *w = step
        third = x[w[0]] if w else ref[k][2] + h * dv[k]
        x[k] = sphere(x[i], x[j], third, ref[k])
        bars.update("".join(sorted((k, l))) for l in step[1:])
    assert bars == edges | {"jx"}
    for i, j in bars:
        v = norm2(sub(x[i], x[j]))
        assert v.lo <= 1 <= v.hi
    x = {k: image(v, motion[:3], motion[3:6]) for k, v in x.items()}
    assert max(norm2(sub(x[k], ref[k])).hi for k in x) < ETA**2
    rounded = {k: tuple(map(grid, v)) for k, v in x.items()}
    for i, j in combinations(faces, 2):
        sh = set(i) & set(j)
        if len(sh) == 2:
            b0, b1 = sorted(sh)
            c, e = next(iter(set(i) - sh)), next(iter(set(j) - sh))
            v = dot(cross(sub(x[b1], x[b0]), sub(x[c], x[b0])), sub(x[e], x[b0]))
            assert v.lo * v.hi > 0
        elif sh:
            assert vertex(rounded, i, j, next(iter(sh))), (i, j)
        else:
            assert separate(rounded, rounded, i, j, 0), (i, j)
    return rounded


def example():
    eps = [EPS * max(Q(1, N), Q(2) ** (i + 1 - N)) for i in range(N)]
    steps = []
    first = ETA / 10**7
    for i, e in enumerate(eps[:-1]):
        ideal, end = ([*CRITICAL, 0], EARLY_END) if i < 4 else (LATE, LATE_END)
        w = add(scale(1 - e, ideal), scale(e, end))
        first /= w[10]
        steps.append(w)
    print("First opening", float(first / ETA))
    h, ref = frame()
    s = box(ETA * Q("85.802726195994") + first)
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    vB, vY = Q(0), HIGH * ETA
    lam = first
    data = list(scale(first / (EARLY_END[10] - 1), EARLY_END))
    data[11] = eps[0] * first / 10000
    family = []
    for i, e in enumerate(eps):
        family.append(disk(ref, h, data, lam, vB, vY, e))
        if i < len(steps):
            w = steps[i]
            data = add(data, scale(lam, w))
            vB -= ETA * lam * ((1 - e) * DROP + 50 * e)
            vY -= 42 * ETA * lam
            lam *= w[10]
    assert lam == ETA / 10**7
    for i, x in enumerate(family):
        for f in faces:
            sh = set(f) & set("xj")
            assert len(sh) <= 1
            if sh:
                assert vertex(x, f, "xj", next(iter(sh))), (i, f)
            else:
                assert seg(x, f), (i, f)
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(PATCH, repeat=2):
            assert separate(x, y, f, g, GRID // 10**57), (i, j, f, g)
    print(N, "disks, sin(q)/eta =", float(s.lo / ETA), "gap > 1e-57")
    print(N * 153, "internal and", N * (N - 1) // 2 * 324, "cross comparisons passed.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**130
        example()
    finally:
        Box.scale = old
