"""Two ball optimizations and adjusted tilts for unit334.md. Run python3 -BS unit334.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from below334 import across, internal
from check import D, K, cross, dot, sub, vec, vsum
from eight import cramer
from motion import add, scale
from shut import Box, box
from slide334 import P, area, faces, labels, neg, reduced, retract
from split334 import OPEN, R, direction, velocity
from spread334 import TILT, ZERO, sign

ACTIVE = "CyUzxM"
# Translation, rotation, drop, bearing shift, z height, six multipliers.
SEED = """
 .4737108808185322 .2564736451834219 .8425077273951014
 .43132227066880063 -1.0303128263390025 -.3616363876668017
 2.2727464867586997 .4419391116477249 -.05052126306950914
 .02463750208628478 12.103968497809738 19.40711595308527
 5.221902440546052 2.922658628273298 3.2210800761947262
"""


SINGLE = "yUzxMNAVj"
SINGLE_SEED = """
 .17095577997081096 .0895884717900847 .3274749358065008
 .33750639091231116 -1.7317547696222257 -.6264622481040089
 2.080916352361953 -.15974692235279905 -.12224720949719117 .13626727391821697
 1.8786421549011854 10.35273801753616 .47698998723272595
 13.960154615442487 .4593970945638548 1.6734827996080681
 24.40934244739043 .897474909723714 1.7722692490039131
"""


def frame():
    h = box(Q(3, 4)).sqrt()
    roots = [box(k).sqrt() for k in D]
    pts = {
        k: tuple(
            dot(d, roots) * s * Q(1, 72) for d, s in zip(v, (1, h, h), strict=True)
        )
        for k, v in P.items()
    }
    return h, pts


def columns(h, pts, single):
    def rates(v, a):
        t, o = v[:3], v[3:6]
        d, n, z = v[6:]
        w = {k: (box(0), box(0), box(0)) for k in P}
        # On the single disk X,Y speeds are fixed per unit drop.
        # On the stack hold Y still and drop X by 3/4 of the U drop.
        X, Y = (
            (-3 * d * Q(1, 5), d * Q(43, 100)) if single else (-3 * d * Q(1, 4), box(0))
        )
        for k, b in (("X", X), ("Y", Y), ("U", -d), ("N", n)):
            w[k] = (box(0), box(0), h * b)

        def solve(k, base):
            rows = [sub(pts[k], pts[j]) for j in base]
            rhs = [dot(r, w[j]) for j, r in zip(base, rows, strict=True)]
            if k == "z":
                rows.append((box(0), box(0), box(1)))
                rhs.append(h * z)
            w[k] = cramer(*zip(*rows, strict=True), rhs)

        solve("z", "Cy")
        solve("x", "BUN")
        for k, j in zip("AZIVj", "yzCBN", strict=True):
            w[k] = add(
                w[j],
                scale(
                    a,
                    tuple(
                        dot(c, roots) * s
                        for c, s in zip(OPEN[k], (1, h, h), strict=True)
                    ),
                ),
            )
        solve("M", "Azj")
        solve("W", "CZY")
        return {k: add(t, add(cross(o, pts[k]), u)) for k, u in w.items()}

    roots = [box(k).sqrt() for k in D]
    unit = [[box(int(i == j)) for j in range(9)] for i in range(9)]
    modes = [rates(v, 0) for v in unit]
    return {k: [m[k] for m in modes] for k in P}, rates([box(0)] * 9, 1)


def evaluate(cols, x):
    return tuple(dot(row, x[: len(cols)]) for row in zip(*cols, strict=True))


def equations(mats, goal, active, x):
    # Gradient of sum mu_i (|T_i x|^2 - 1) minus the objective.
    J = [[box(0)] * len(x) for _ in x]
    f = [-u for u in goal] + [box(0)] * len(active)
    for r, k in enumerate(active, len(goal)):
        cols = mats[k]
        v = evaluate(cols, x)
        f[r] = dot(v, v) - 1
        for j, b in enumerate(cols):
            J[r][j] = J[j][r] = 2 * dot(v, b)
            f[j] += x[r] * J[r][j]
            for i, c in enumerate(cols):
                J[i][j] += 2 * x[r] * dot(c, b)
    return f, J


def inverse(J):
    # Rational inverse of a midpoint matrix, then outward rounding.
    n = len(J)
    rows = [
        [(b.lo + b.hi) / 2 for b in row] + [Q(i == j) for j in range(n)]
        for i, row in enumerate(J)
    ]
    for i in range(n):
        p = next(j for j in range(i, n) if rows[j][i])
        rows[i], rows[p] = rows[p], rows[i]
        rows[i] = [v / rows[i][i] for v in rows[i]]
        for j in range(n):
            if j != i:
                rows[j] = [
                    a - rows[j][i] * b for a, b in zip(rows[j], rows[i], strict=True)
                ]
    return [[box(a) for a in row[n:]] for row in rows]


def norm(v):
    return max(abs(v.lo), abs(v.hi))


def bounds(name, v, lo, hi):
    print(name, float(v.lo), float(v.hi))
    assert Q(lo) < v.lo <= v.hi < Q(hi)


def certify(single):
    h, pts = frame()
    mats, opening = columns(h, pts, single)
    goal = [box(0)] * 6 + [12 * box(10).sqrt(), box(-1), box(0)]
    active, seed = ACTIVE, SEED
    if single:
        active, seed = SINGLE, SINGLE_SEED
        goal.append(box(Q(479, 2)))
        for k in P:
            mats[k].append(neg(opening[k]))
    x = [box(Q(k)) for k in seed.split()]
    for radius in (Q(1, 10**11), Q(1, 10**22)):
        X = [v + Box(-radius, radius) for v in x]
        f, J = equations(mats, goal, active, x)
        C = inverse(J)
        _, rows = equations(mats, goal, active, X)
        for i, r in enumerate(C):
            lip = sum(
                norm(dot(r, c) - int(i == j))
                for j, c in enumerate(zip(*rows, strict=True))
            )
            assert norm(dot(r, f)) + radius * lip < radius
        x = [v - dot(r, f) for r, v in zip(C, x, strict=True)]
    assert min(v.lo for v in X[len(goal) :]) > 0
    assert X[6].lo > 2
    v = {k: evaluate(c, X) for k, c in mats.items()}
    if single:
        # We use the y,A losses on two oppositely ordered endpoints.
        assert X[9].lo > Q(".1362") and X[10].lo > Q("1.878") and X[16].lo > Q("24.4")
        w = (1 / Q("1.878") + 1 / Q("24.4")) ** -1
        assert Q("111.761") - w * Q(243, 4) * Q(".1362") ** 2 / 2 < Q("110.78")
        for k in set(P) - set(SINGLE) - {"I"}:
            assert dot(v[k], v[k]).hi < Q(995, 1000), k
        assert X[9].hi < Q(".137") and X[7].hi < 0 and X[7].lo > -1
        assert (X[6] - 15 * X[9]).lo > 0 > (X[6] - 16 * X[9]).hi
        bounds("single", dot(goal, X[:10]), "111.7609825508050", "111.7609825508052")
        return
    assert X[7].lo > Q(2, 5) and X[10].lo > Q("12.1")
    assert (Q(2) * Q("294.52")) ** 2 < Q("75.6") ** 2 * Q(243, 4)
    assert (Q(355, 113) * Q("307.05")) ** 2 < 1266 * Q(243, 4) * Q("12.1")
    for k in "BNXYW":
        assert dot(v[k], v[k]).hi < Q(9, 10), k
    for k in "CyUzxM":
        assert dot(v[k], v[k]).lo <= 1 <= dot(v[k], v[k]).hi
    assert dot(v["y"], opening["A"]).hi < 0 < dot(v["z"], opening["Z"]).lo
    rM = 2 * X[14] * dot(v["M"], opening["M"])
    rA = 2 * X[10] * dot(v["y"], opening["A"])
    bounds("constant", dot(goal, X[:9]), "85.8027261959907", "85.8027261959908")
    bounds("M", rM, "67.54", "67.55")
    bounds("A", rA, "-12.54", "-12.52")
    bounds(
        "negative opening derivative",
        rM + rA + Q(479, 2),
        "294.51224432248",
        "294.51224432249",
    )


def oblique():
    # Recheck the changed U,A matches on the negative single disk.
    # One support must work for every d/p between 15 and 16.
    count = 0
    for f, g in combinations(faces, 2):
        if not set("UA") <= set(f + g) or (f, g) in {("AVI", "BUx"), ("AVI", "BXU")}:
            continue
        a, b = f.translate(labels), g.translate(labels)
        common = sorted(set(a) & set(b))
        base = P[common[0]]
        eq = [sub(P[x], base) for x in common[1:]]
        rows = [sub(base, P[x]) for x in a if x not in common]
        rows.extend(sub(P[y], base) for y in b if y not in common)
        for k in common:
            x, y = f[a.index(k)], g[b.index(k)]
            if {x, y} == set("UA"):
                rows.extend(
                    scale(1 if y == "A" else -1, sub(vec(0, 0, j), R)) for j in (15, 16)
                )
            elif x != y:
                w = direction(x, y)
                rows.append(w if "X" in (x, y) else neg(w))
        axes = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)]
        pairs = (
            [eq]
            if len(eq) == 2
            else product(eq, rows + axes)
            if eq
            else combinations(rows + axes, 2)
        )
        good = []
        for r, s in pairs:
            n = cross(r, s)
            signs = [sign(dot(n, w)) for w in rows]
            if min(signs) >= 0:
                good.append(n)
            elif max(signs) <= 0:
                good.append(neg(n))
        assert good
        v = vsum(good)
        assert all(dot(v, w) == ZERO for w in eq)
        assert all(sign(dot(v, w)) > 0 for w in rows), (f, g)
        count += 1
    assert count == 12
    print("12 changed U,A strict tests pass for the negative single disk.")


def tilts():
    # The unmodified strict certificates are insensitive to the
    # magnitude of the vertical drops. Recheck all tilted pairs.
    for side in (-1, 1):
        internal(side)
    across()
    table = {
        **TILT,
        "BUx BYX": (6, 10, 1),
        "BXU BXU": (16, 4, 1),
        "BUx BXU": (16, 8, 1),
    }
    patch = [*faces, "Bxj"]
    names = {frozenset(x): x for x in reduced()[0]}
    rates = {k: velocity(k) for k in (0, 156, -156)}
    count = 0
    for f, g in product(patch, repeat=2):
        a, b = f.translate(retract), g.translate(retract)
        key = names[frozenset(a)] + " " + names[frozenset(b)]
        if key not in table:
            continue
        count += 1
        check_tilt(f, g, a, b, table[key], rates)
    assert count == 46
    assert sign(-K(1) - dot((K(4), K(1)), OPEN["V"][:2])) > 0
    print("All 46 tilts pass for drops 3 and 4.")


def check_tilt(f, g, a, b, row, rates):
    l, m, s = row
    common = sorted(set(a) & set(b))
    base = common[0]
    eq = [sub(P[y], P[base]) for y in common[1:]]
    if len(eq) == 1:
        assert eq[0][:2] != (ZERO, ZERO)
    if len(eq) == 2:
        assert sign(area(*eq))

    def values(x):
        r, u, v = P[x]
        return s * v, s * (l * r + m * u - K(288 * {"X": 3, "U": 4}.get(x, 0)))

    c, d = values(base)
    assert c == ZERO
    for k in common:
        assert values(k) == (c, d)
        for label in (f[a.index(k)], g[b.index(k)]):
            for n, V in rates.items():
                r, u, v = V[label]
                if k in "BY":
                    assert v == ZERO
                    drop = 4000 - (n if label == "V" else 0)
                    assert sign(s * (l * r + m * u - K(4 * drop))) > 0
                else:
                    assert sign(s * v) > 0
    for word, side in ((a, -1), (b, 1)):
        for x in set(word) - set(common):
            y, z = values(x)
            assert (sign(side * (y - c)), sign(side * (z - d))) > (0, 0)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        certify(False)
        certify(True)
    finally:
        Box.scale = old
    tilts()
    oblique()
