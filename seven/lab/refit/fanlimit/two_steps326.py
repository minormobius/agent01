"""Which old sites can remain fixed in a two-step repair of R326?"""

from fans import (
    cross,
    dot,
    length,
    links,
    norm2,
    orientation,
    sub,
    third_balls,
)
from last17 import cuts, labels


def reflected(points, v, a, b, c):
    """Enclose the mirror image of v in the plane abc, in units of 1/D."""
    assert {a, b, c} <= links[v]
    p, rp = points[v]
    x, rx = points[a]
    y, ry = points[b]
    z, rz = points[c]
    u, w = sub(y, x), sub(z, x)
    n = cross(u, w)
    e = (rx + ry) * length(w) + (rx + rz) * (length(u) + rx + ry)
    # Errors e on n, f on (p-x).n, g on n.n
    d, q = dot(sub(p, x), n), norm2(n)
    f = (rp + rx) * (length(n) + e) + length(sub(p, x)) * e
    g = (2 * length(n) + e) * e
    assert q > g
    center = tuple(t - 2 * d * s // q for t, s in zip(p, n))
    error = 2 * (f * length(n) + (abs(d) + f) * e)
    radius = rp + (error * q + 2 * abs(d) * length(n) * g) // (q * (q - g)) + 3
    return center, radius


def two_steps(points, dist, support, m):
    # An embedded repair keeps the old edges and faces. At radius two
    # all the more distant centers are identical to their old values.
    fixed = {i: p for i, p in points.items() if dist[i] > 2}
    for v in [71, 198, 200, 327, 72, 533, 325, 120, 199]:
        anchors = sorted(links[v] & fixed.keys())
        assert len(anchors) >= 4
        orientation(*(fixed[i] for i in anchors[:4]))
        fixed[v] = points[v]
    left = {863, 864, 1401, 1402}
    right = {865, 866, 1404, 1405}
    moving = left | right | {326, 531, 532}
    assert points.keys() - fixed.keys() == moving
    assert support <= fixed.keys() | {326, 531, 532}

    def blocked(balls, test):
        assert labels(test) <= balls.keys()
        assert cuts(balls, test)

    def mirror_cut(v, a, b, c, test):
        centers = fixed | {i: points[i] for i in (a, b, c)}
        blocked(centers | {v: reflected(points, v, a, b, c)}, test)

    # R326 fixed forces both side parents fixed. Either side fixed
    # forces R326 fixed. Each implication eliminates the mirror root.
    mirror_cut(531, 120, 325, 326, [326, 199, 120, 325, 531])
    mirror_cut(532, 199, 533, 326, [326, 532, 198, 325, 120])
    mirror_cut(326, 120, 199, 531, [326, 199, 23, 41, 71])
    mirror_cut(
        326,
        120,
        199,
        532,
        [120, 326, 469, 764, 470] if m else [469, 764, 120, 326, 199],
    )
    # The fan exclusion has already ruled out all three fixed together.
    # A fixed rim site gives the adjacent side parent only a mirror
    # alternative. Test both roots for R326 with that reflected parent.
    A = [120, 326, 469, 764, 470]
    C = [120, 326, 287, 763, 469]
    E = [326, 199, 198, 325, 120]
    F = [326, 199, 71, 197, 198]
    tests = {
        863: (F, A),
        864: (E, C),
        865: (A, F),
        866: (),
        1401: ([198, 325, 120, 326, 199], [326, 199, 287, 763, 469] if m else A),
        1402: (E, C),
        1404: (A, [326, 532, 325, 862, 1400]),
        1405: (E, [120, 326, 23, 71, 72]),
    }
    assert tests.keys() == left | right
    for j, pair in tests.items():
        v, a, b, other = (531, 120, 325, 199) if j in left else (532, 199, 533, 120)
        assert {v, other} <= links[a] and {v, other, a} <= links[326]
        alt = reflected(points, v, a, b, j)
        roots = third_balls(fixed[a], [fixed[other]], [alt])
        if not pair:
            assert roots is None
        else:
            for root, test in zip(roots, pair, strict=True):
                blocked(fixed | {v: alt, 326: root}, test)
    print("Any two-step repair must change all", len(moving), "sites", sorted(moving))
