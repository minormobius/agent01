"""Construct both motions, differentiated folds, and every limiting pair."""

from itertools import combinations, product
from sys import argv
from fractions import Fraction
from boxes import (
    rat,
    box,
    cover,
    literals,
    half,
    zero,
    a,
    b,
    frame,
    tip,
    velocity,
    exit_tip,
    add,
    sub,
    mul,
    cross,
    dot,
)
from vec import old, ext, extra

base = old + ext[4:]
pathsA = "AOR ART ATJ AjG Atj Art".split()
pathsD = "DEX DXY DYW DwI Dyw Dxy".split()


def selections():
    for i, j in product(range(4), repeat=2):
        af = pathsA[:i] + pathsA[3 : 6 - i]
        df = pathsD[:j] + pathsD[3 : 6 - j]
        assert set(q.upper() for q in af) == set(ext[:4]) - {ext[i]}
        assert set(q.upper() for q in df) == set(extra) - {extra[j]}
        assert sorted(q.upper() for q in set("".join(af + df)) - set("".join(base))) == list(
            "JRTWXY"
        )
        assert len(base + af + df) == 22 and len(base + ext[:4] + df) == 23


def turn(p, q, z):
    return mul(add(q, mul(sub(p, q), z * z), mul(cross(p, q), 2 * z)), (1 + z * z).inv())


def motion(x, y, guides, full):
    r = rat(-2, 5) + x * rat(7, 200)
    if full:
        w = rat(83, 100) + (rat(3, 200) + x * rat(7, 600)) * y
        u = rat(19, 50) - x * rat(49, 1000)
    else:
        w = rat(83, 100) + rat(1, 25) * y
        u = -17 * r * rat(1, 10) - rat(1, 4)
    rate = [
        (i + x * (j - i) + y * ((m - i) + x * (n - m - j + i))) * rat(1, 100000)
        for i, j, m, n in zip(*guides, strict=True)
    ]
    c, o = frame(r, w)
    p = tip(c, o, -1)
    f = exit_tip(c, u)
    g = add(b, tip(sub(a, b), sub(f, b), -1))
    end = add(c, tip(sub(p, c), sub(f, c), 1))
    X = dict(U=zero, O=o, A=a, B=b, C=c, G=g, P=p, F=f, L=end)
    V = {i: add(tuple(rate[:3]), cross(tuple(rate[3:6]), z)) for i, z in X.items()}

    def spoke(i, j):
        return sub(X[j], X[i])

    def hinge(axis, source, target, speed):
        i, j = axis
        X[target] = X[source]
        V[target] = add(V[source], mul(cross(spoke(i, j), spoke(i, source)), speed))

    def meet(i, j, k, m):
        V[m] = add(
            V[i], velocity(spoke(i, j), spoke(i, k), spoke(i, m), sub(V[j], V[i]), sub(V[k], V[i]))
        )

    def ride(i, j, m, spin):
        d = spoke(i, j)
        dd = sub(V[j], V[i])
        z = spoke(i, m)
        V[m] = add(V[i], mul(dd, half), mul(d, -dot(dd, z)), mul(cross(d, z), spin))

    for axis, source, target, j in [
        ("UA", "O", "O", 6),
        ("UB", "C", "C", 7),
        ("BA", "G", "G", 12),
        ("UC", "B", "S", 8),
        ("US", "C", "Z", -9),
        ("BC", "U", "D", 10),
        ("DB", "C", "E", 11),
    ]:
        hinge(axis, source, target, rate[abs(j)] * (1 if j > 0 else -1))
    meet("U", "O", "Z", "P")
    meet("B", "G", "E", "F")
    X.update(I=p, V=f)
    ride("C", "D", "I", rate[13])
    ride("C", "S", "V", rate[14])
    meet("C", "I", "V", "L")
    if full:
        R = turn(spoke("A", "O"), spoke("A", "U"), rat(9, 20))
        J = turn(spoke("A", "G"), spoke("A", "B"), rat(-47, 10))
        X.update(R=add(a, R), J=add(a, J), T=add(a, tip(R, J, -1)))
        ride("A", "O", "R", rate[15])
        ride("A", "G", "J", rate[16])
        meet("A", "R", "J", "T")
    else:
        for axis, source, target, s in [
            ("AO", "U", "R", -1),
            ("AR", "O", "T", 1),
            ("AT", "R", "J", -1),
            ("AG", "B", "j", 1),
            ("Aj", "G", "t", -1),
            ("At", "j", "r", 1),
        ]:
            hinge(axis, source, target, rat(s, 10))
    for axis, source, target, s in [
        ("DE", "B", "X", -1),
        ("DX", "E", "Y", 1),
        ("DY", "X", "W", -1),
        ("DI", "C", "w", -1),
        ("Dw", "I", "y", 1),
        ("Dy", "w", "x", -1),
    ]:
        hinge(axis, source, target, rat(s, 4))
    assert all(X[t] is X[s] for t, s in label_map(full).items())
    return X, V


def label_map(full):
    reduced = dict(zip("DSZEIVXYWwyx", "UBCCPFBCBCPC", strict=True))
    if not full:
        reduced.update(zip("RTJjtr", "UOUBGB", strict=True))
    return reduced


def plan(full):
    # Keep repeated tips as separate labels. Coalesce only duplicate tests.
    reduced = label_map(full)
    faces = base + pathsD + (ext[:4] if full else pathsA)

    def get(f):
        return {reduced.get(i, i): i for i in f}

    assert len(faces) == (26 if full else 28) and all(len(get(f)) == 3 for f in faces)
    result = {}
    for later, pairs in [(False, combinations(faces, 2)), (True, product(faces, repeat=2))]:
        for f, g in pairs:
            rf, rg = get(f), get(g)
            common = tuple(sorted(rf.keys() & rg.keys()))
            gaps = tuple(
                (rf[p], None if later else rg[p]) for p in common if later or rf[p] != rg[p]
            )
            key = (
                common,
                tuple(sorted(rf.keys() - rg.keys())),
                tuple(sorted(rg.keys() - rf.keys())),
                gaps,
            )
            result[key] = None
    print(
        "Faces",
        len(faces),
        "comparisons",
        len(faces) * (3 * len(faces) - 1) // 2,
        "distinct tests",
        len(result),
        flush=True,
    )
    return list(result)


def axis_works(rows, q):
    # Test a proposed integer q against all affine boxes. Combine the
    # linear terms before bounding their magnitude.
    i, j, k = q
    for x, y, z in rows:
        v = i * x.c + j * y.c + k * z.c
        if v <= abs(i) * x.e + abs(j) * y.e + abs(k) * z.e + abs(i * x.x + j * y.x + k * z.x) + abs(
            i * x.y + j * y.y + k * z.y
        ) + abs(i * x.z + j * y.z + k * z.z):
            return False
    return True


def suggest(points):
    # Closest point on a vertex, segment or triangle of the convex hull
    # of rescaled midpoint vectors. Directions need no normalization.
    pts = [tuple(z.c * 10**9 // max(1, max(abs(y.c) for y in row)) for z in row) for row in points]
    yield from pts
    for x, y in combinations(pts, 2):
        v = sub(y, x)
        yield sub(mul(x, dot(v, v)), mul(v, dot(v, x)))
    for x, y, z in combinations(pts, 3):
        q = cross(sub(x, y), sub(x, z))
        yield q if dot(q, x) > 0 else mul(q, -1)


cache = {}


def separate(key, X, V):
    common, left, right, gaps = key
    rows = [V[i] if j is None else sub(V[i], V[j]) for i, j in gaps]
    if not common:
        rows.extend(sub(X[j], X[i]) for i, j in product(left, right))
    else:
        p = X[common[0]]
        rows.extend(sub(p, X[i]) for i in left)
        rows.extend(sub(X[i], p) for i in right)
        if len(common) == 3:
            n = cross(sub(X[common[1]], p), sub(X[common[2]], p))
            d = [dot(n, r) for r in rows]
            return all(v.lo > 0 for v in d) or all(v.hi < 0 for v in d)
        if len(common) == 2:
            edge = sub(X[common[1]], p)
            rows = [cross(r, edge) for r in rows]
    if key in cache and axis_works(rows, cache[key]):
        return True
    for q in suggest(rows):
        if axis_works(rows, q):
            cache[key] = q
            return True
    return False


def run(path, full):
    cache.clear()
    guides = literals(path, "GUIDES")

    def test(x, y, todo):
        X, V = motion(x, y, guides, full)
        return [z for z in todo if not separate(z, X, V)]

    print("Closed cells", cover((box(0, 1, 1), box(0, 1, 2)), test, (1, 1), plan(full)), flush=True)


if __name__ == "__main__":
    assert (Fraction(3, 200) + Fraction(7, 1200)) * 25 == Fraction(25, 48)
    selections()
    print("16 paired deletions, 4 deletions with complete A, area 25/48")
    run(argv[1], False)
    run(argv[2], True)
