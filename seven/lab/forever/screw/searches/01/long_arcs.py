"""Exact two-circle obstructions in the 61- and 62-fan strips and the swap closing 81."""

from long_search import (
    here,
    json,
    checked,
    faces,
    rows,
    proof,
    fans,
    boundary,
    previous,
)
from long_joint import radius, bracket
from long_six import run
from strip import shifted

Q, I, rat = proof.Q, proof.I, proof.rat
add, sub, scale = proof.add, proof.sub, proof.scale
dot, cross, norm2 = proof.dot, proof.cross, proof.norm2
half = rat(1, 2)
# Retained face in the full numbering, shift, edge number.
# 0..2 use an old edge j to j-1, 3..5 a new edge j-3 to j-4 (mod 3).
witnesses = {
    153: [((130, 170, 349), 0, 3), ((131, 351, 352), 0, 2), ((125, 213, 339), 5, 3)],
    170: [((70, 196, 248), 7, 0), ((18, 49, 50), 0, 3), ((49, 132, 133), 0, 2)],
    175: [((21, 68, 89), 2, 2), ((39, 57, 112), 2, 0)],
    189: [((112, 201, 113), 2, 1), ((21, 68, 89), 2, 2)],
    195: [
        ((25, 59, 41), -2, 0),
        ((36, 106, 107), 0, 5),
        ((14, 25, 41), -2, 1),
        ((14, 25, 41), -2, 3),
        ((46, 80, 29), 0, 0),
        ((70, 248, 159), 0, 3),
    ],
    196: [
        ((14, 25, 41), -2, 3),
        ((106, 195, 107), 0, 5),
        ((70, 248, 159), 0, 3),
        ((14, 41, 42), -2, 3),
        ((46, 80, 29), 0, 0),
        ((13, 39, 40), 0, 5),
        ((29, 97, 63), 0, 5),
    ],
    219: [((49, 132, 133), 0, 2), ((18, 49, 50), 0, 5), ((70, 196, 248), 7, 0)],
    221: [((131, 219, 351), 0, 3), ((133, 356, 222), 0, 0)],
}


def dets(old, new, code):
    segment, face = (old, new) if code < 3 else (new, old)
    j = code % 3
    p, q = segment[j], segment[j - 1]
    a, b, c = face
    v, u, w, r = sub(p, q), sub(b, a), sub(c, a), sub(p, a)
    det, along = dot(v, cross(u, w)), dot(r, cross(u, w))
    x, y = dot(v, cross(r, w)), dot(v, cross(u, r))
    return along, det - along, x, y, det - x - y


def circles(v, tip, point, depth):
    o, p = point(v, 0), point(tip, 0)
    u = sub(p, o)
    e = cross(u, (rat(0), rat(0), rat(1)))
    e = scale(e, norm2(e).root().inv())
    radius = half * rat(3).root()
    e = scale(e, radius)
    f = cross(u, e)
    m = scale(u, half)
    tests = []
    for ids, offset, code in witnesses[tip]:
        face = tuple((t, 0) for t in ids)
        assert face in faces and 0 <= code < 6
        old = [point(*label) for label in shifted(face, offset)]
        tests.append((old, code))
    arcs = []
    for sign in (-1, 1):

        def spoke(t):
            inv = rat(sign) * (proof.one + t * t).inv()
            return add(
                m, add(scale(e, (proof.one - t * t) * inv), scale(f, rat(2) * t * inv))
            )

        def values(old, code, k):
            t = rat(k)
            new = [o, p, add(o, spoke(t))]
            return [v * rat(1 + k * k) for v in dets(old, new, code)]

        # Each determinant is affine in the apex. Multiply by 1+t²
        # and interpolate the quadratic on [-1,1] in the Bernstein basis.
        polys = []
        for old, code in tests:
            vals = [values(old, code, k) for k in (-1, 0, 1)]
            polys.append(
                [(a, rat(2) * b - half * (a + c), c) for a, b, c in zip(*vals)]
            )

        def visit(j, size, polynomials):
            if any(
                all(v.lo > 0 for row in poly for v in row)
                or all(v.hi < 0 for row in poly for v in row)
                for poly in polynomials
            ):
                return
            if size == 2**depth:
                t = I(rat(2 * j - size, size).lo, rat(2 * j + 2 - size, size).hi)
                arcs.append(spoke(t))
                return
            left, right = [], []
            for poly in polynomials:
                l, r = [], []
                for a, b, c in poly:
                    ab, bc = half * (a + b), half * (b + c)
                    center = half * (ab + bc)
                    l.append((a, ab, center))
                    r.append((center, bc, c))
                left.append(l)
                right.append(r)
            visit(2 * j, 2 * size, left)
            visit(2 * j + 1, 2 * size, right)

        visit(0, 1, polys)
    return arcs


def exclusion(v, pts, den, depth):
    print("testing center", v, "with coordinate radius", f"1/{den}" if den else "0")
    t, w, x, y = fans[v]
    assert x not in pts and y not in pts
    assert rows[x] == [(v, 0), (t, 0)]
    assert rows[y] == [(v, 0), (x, 0), (w, 0)]
    for f in [(v, t, x), (v, x, y), (v, y, w)]:
        assert tuple((i, 0) for i in f) in faces
    root = rat(2).root()
    _, move = proof.step(((proof.one + root) * (rat(10) + root).inv()).root())
    slack = (Q + den - 1) // den if den else 0

    def point(i, k):
        return tuple(I(a.lo - slack, a.hi + slack) for a in move(pts[i], k))

    first, second = (circles(v, i, point, depth) for i in fans[v][:2])
    print("survivors", len(first), len(second), "of", 2 ** (depth + 1), "each")
    near, far = 0, 4 * Q
    for a in first:
        for b in second:
            d = norm2(sub(a, b))
            if d.lo > Q:
                far = min(far, d.lo)
            elif d.hi < Q:
                near = max(near, d.hi)
            else:
                return False
    print(
        "squared tip distance at most",
        (near * 1000 + Q - 1) // Q,
        "/ 1000 or at least",
        far * 1000 // Q,
        "/ 1000",
    )
    return True


def compare():
    a = json.loads((here / "long_joint.json").read_text())
    b = json.loads((here / "long_wave.json").read_text())
    c = json.loads((here / "long_swap.json").read_text())
    assert len(b["extra"]) == 61
    assert set(a["extra"]) | {76, 80, 83, 84, 86, 95, 97, 120, 133} == set(b["extra"])
    assert (set(a["extra"]) - {130}) | {80, 81, 84} == set(c["extra"])
    remaining = boundary.keys() - set(b["extra"])
    assert {
        i
        for i in remaining
        if previous[i] not in remaining and boundary[i][0] not in remaining
    } == {81, 100, 107, 132}
    pts, signs = checked(b)
    print("81 chord, tip bound, fixed-center and free-center radii")
    for x, k in zip(radius(pts), (1986047, 126998, 402638, 212148), strict=True):
        bracket(x, k)
    for v, den in ((100, 2000), (107, 20000), (132, 10000)):
        assert exclusion(v, pts, den, 8)
    d = json.loads((here / "long_shift.json").read_text())
    assert set(d["extra"]) == set(b["extra"]) | {132}
    new, choices = checked(d)
    assert [
        i for i in signs if isinstance(signs[i], int) and signs[i] != choices[i]
    ] == [352]
    for i, k in [(132, 42468), (153, 126236), (221, 29634)]:
        print("movement", i)
        bracket(norm2(sub(pts[i], new[i])).root(), k)
    print("81 chord, tip bound, fixed-center and free-center radii after adding 132")
    for x, k in zip(radius(new), (1996427, 132188, 459669, 239971), strict=True):
        bracket(x, k)
    assert exclusion(100, new, 2000, 8)
    assert exclusion(107, new, 10000, 8)
    # Control. Remove precisely the private tips of a known valid completion.
    # The same obstruction must now fail to rule out their return.
    for t in fans[132][2:]:
        del new[t]
    assert not exclusion(132, new, 0, 8)
    print("known completion at 132 survives the test")
    other, _ = checked(c)
    assert exclusion(130, other, 5000, 9)


if __name__ == "__main__":
    for name in ["long_wave.json", "long_shift.json", "long_swap.json"]:
        run(here / name)
    compare()
