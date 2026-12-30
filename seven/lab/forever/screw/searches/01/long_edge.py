"""Prove an edge cannot take another unit triangle, allowing a moving inner disk."""

from collections import Counter, defaultdict
from functools import lru_cache
from long_search import here, json, base_faces, base_rows, rows, faces, proof
from long_five import realize
from long_rim import construct, scale, add, sub, cross, dot, half, rat, I

# Old face and edge test. Codes 0..2 point from old vertex j to j-1,
# codes 3..5 use the new triangle in edge-endpoint, edge-endpoint, tip order.
# For each tip use all of its tests on every indicated record.
TABLE = {
    227: [
        ((20, 32, 53), 0),
        ((20, 33, 12), 3),
        ((20, 53, 54), 5),
        ((20, 54, 33), 0),
        ((20, 54, 33), 1),
        ((51, 85, 52), 2),
        ((51, 85, 52), 3),
        ((51, 85, 52), 5),
        ((51, 136, 137), 2),
        ((51, 137, 85), 1),
        ((51, 137, 85), 2),
        ((51, 137, 85), 3),
        ((52, 86, 32), 3),
    ],
    174: [
        ((19, 51, 52), 5),
        ((20, 54, 33), 0),
        ((20, 54, 33), 2),
        ((20, 53, 54), 0),
        ((51, 85, 52), 5),
        ((51, 136, 137), 0),
        ((51, 136, 137), 5),
        ((51, 137, 85), 1),
        ((51, 137, 85), 5),
        ((52, 138, 139), 3),
        ((52, 139, 86), 1),
    ],
}
zero = rat(0)


def volumes(old, new, code):
    """The five signed volumes equal the Cramer numerators in long_arcs.dets."""
    segment, face = (old, new) if code < 3 else (new, old)
    j = code % 3
    p, q = segment[j], segment[j - 1]
    a, b, c = face
    return [
        (a, p, b, c, 1),
        (a, q, b, c, -1),
        (a, p, q, c, 1),
        (a, p, b, q, 1),
        (p, q, b, c, -1),
    ]


def polynomials(point, edge, top, tests):
    """Coefficients for a semicircle. At parameter zero the tip equals top."""
    a, b = map(point, edge)
    z = point(top)
    opp = sub(add(a, b), z)
    mid = scale(add(a, b), half)
    tangent = cross(sub(b, a), sub(z, mid))
    marker = None

    def coeff(r, s, t, w, sign):
        h = [r, s, t, w]
        if marker not in h:
            v = scale_det(*map(point, h), sign)
            return v, zero, v
        j = h.index(marker)
        h[j], h[3] = h[3], h[j]
        if j != 3:
            sign = -sign
        r, s, t = map(point, h[:3])
        n = scale(cross(sub(s, r), sub(t, r)), rat(sign))
        a = zero if top in h else dot(sub(z, r), n)
        return a, dot(tangent, n), dot(sub(opp, r), n)

    for f, code in tests:
        yield [coeff(*w) for w in volumes(f, (*edge, marker), code)]


def scale_det(a, b, c, d, s):
    return rat(s) * dot(cross(sub(b, a), sub(c, a)), sub(d, a))


def bisect(P):
    L = []
    R = []
    for poly in P:
        l = []
        r = []
        for a, b, c in poly:
            u, v = half * (a + b), half * (b + c)
            w = half * (u + v)
            l.append((a, u, w))
            r.append((w, v, c))
        L.append(l)
        R.append(r)
    return L, R


def find(P, start):
    best = None
    D = 0
    for k, poly in enumerate(P):
        for sign in (1, -1):
            score = min(
                (
                    (
                        min(b.lo, c.lo)
                        if start and a.lo == a.hi == 0
                        else min(a.lo, b.lo, c.lo)
                    )
                    if sign == 1
                    else -(
                        max(b.hi, c.hi)
                        if start and a.lo == a.hi == 0
                        else max(a.hi, b.hi, c.hi)
                    )
                )
                for a, b, c in poly
            )
            if score > D:
                D = score
                best = k
    return best


def locate(pts, move, epsilon):
    @lru_cache(None)
    def point(label):
        v, k = label
        return tuple(I(z.lo - epsilon, z.hi + epsilon) for z in move(pts[v], k))

    return point


def key(v):
    *h, sign = v
    h = [(-1, 0) if z is None else z for z in h]
    assert len(set(h)) == 4
    parity = sum(i > j for k, i in enumerate(h) for j in h[k + 1 :])
    return tuple(sorted(h)), sign * (-1) ** parity


def dual(P, start, tests, edge):
    """Two possible piercings decided by opposite signs of the SAME volume.

    The undecided numerator is barycentric. Either sign, including zero,
    puts an interior edge point in the other closed triangle.
    """
    seen = {}
    for k, poly in enumerate(P):
        f, code = tests[k]
        new = (*edge, None)
        segment, face = (f, new) if code < 3 else (new, f)
        j = code % 3
        if {segment[j], segment[j - 1]} <= set(face):
            continue
        for sign in (1, -1):
            unknown = []
            for t, (a, b, c) in enumerate(poly):
                ok0 = start and a.lo == a.hi == 0
                if sign > 0:
                    good = (ok0 or a.lo > 0) and b.lo > 0 and c.lo > 0
                else:
                    good = (ok0 or a.hi < 0) and b.hi < 0 and c.hi < 0
                if not good:
                    unknown.append(t)
            if len(unknown) != 1 or unknown[0] < 2:
                continue
            volume = volumes(f, new, code)[unknown[0]]
            if len(set(volume[:4])) < 4:
                continue
            ids, factor = key(volume)
            side = sign * factor
            if (ids, -side) in seen:
                return (seen[ids, -side], k)
            seen[ids, side] = k


def verify(point, tip, tests, depth=14):
    """Prove coverage off the repeated apex. Its coincidence is already forbidden."""
    edge = rows[tip]
    top = (52, 0)
    assert edge in [[(85, 0), (138, 0)], [(138, 0), (139, 0)]]
    assert any(set(f) == set([*edge, top]) for f in base_faces)
    assert (edge[0], (tip, 0), edge[1]) in faces
    for f, code in tests:
        assert f in base_faces and 0 <= code < 6
        segment, face = (f, (*edge, None)) if code < 3 else ((*edge, None), f)
        j = code % 3
        assert not {segment[j], segment[j - 1]} <= set(face)
    used = Counter()
    peaks = []
    joint = 0
    P = list(polynomials(point, edge, top, tests))

    def visit(poly, j, n):
        nonlocal joint
        i = find(poly, j == 0)
        if i is not None:
            used[i] += 1
            peaks.append(n)
            return True
        if n >= 2:
            both = dual(poly, j == 0, tests, edge)
            if both is not None:
                joint += 1
                used.update(both)
                peaks.append(n)
                return True
        if n == depth:
            return False
        l, r = bisect(poly)
        return visit(l, 2 * j, n + 1) and visit(r, 2 * j + 1, n + 1)

    for sign in (1, -1):
        pol = [[(a, b if sign > 0 else -b, c) for a, b, c in poly] for poly in P]
        if not visit(pol, 0, 0):
            return None
    return used, max(peaks), joint, len(peaks)


def reach(root, depth):
    # Work inside the actual lifted strip, using type AND screw index.
    graph = defaultdict(set)
    for f in base_faces:
        for v, k in f:
            graph[v].update((w, j - k) for w, j in f)
    seen = {root}
    for _ in range(depth):
        seen |= {(w, k + j) for v, k in seen for w, j in graph[v]}
    return seen


def run():
    tests = {
        tip: [(tuple((v, 0) for v in f), code) for f, code in T]
        for tip, T in TABLE.items()
    }
    patch = {p for T in tests.values() for f, _ in T for p in f}
    patch.update(p for tip in tests for p in rows[tip])
    patch.add((52, 0))
    assert patch <= reach((0, 0), 5) & reach((52, 0), 3)
    print("patch vertices", sorted(v for v, _ in patch))
    for name in ("five", "six", "joint", "swap", "wave", "shift"):
        data = json.loads((here / ("long_" + name + ".json")).read_text())
        assert data["rings"] == 5
        data.pop("extra", None)
        data["choices"] = data["choices"][: len(base_rows) - 1]
        pts, _, move, _ = realize(data)
        for tip in ([227] if name in ("five", "six") else [227, 174]):
            den = {227: 300, 174: 800}[tip] if name == "shift" else 2000
            point = locate(pts, move, (proof.Q + den - 1) // den)
            result = verify(point, tip, tests[tip])
            assert result is not None, (name, tip)
            _, depth, dual_count, leaves = result
            print(
                name,
                tip,
                "excluded at 1 /",
                den,
                "leaves",
                leaves,
                "two-test leaves",
                dual_count,
                "depth",
                depth,
            )
    # Control. Both triangles actually occur in this exact strip.
    data = json.loads((here / "long_rim.json").read_text())
    X, full, move, _ = construct(data)
    for tip in tests:
        a, b = rows[tip]
        assert (a, (tip, 0), b) in full
        assert verify(locate(X, move, 0), tip, tests[tip]) is None
    print("Both known additions survive.")


if __name__ == "__main__":
    run()
