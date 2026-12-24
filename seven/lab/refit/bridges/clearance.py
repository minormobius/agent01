"""Strict lower bounds for the disk and all attached strips, in millionths."""

from collections import defaultdict
from itertools import product
from math import isqrt

from geometry import sub, dot, cross

S = 10**6
G = 10**15


def margin(z, triangles):
    # Take a conservative floor of (unit face normal).(unit field direction).
    # All norms are bounded away from zero separately in the replay.
    x, v = z["X"], z["V"]
    least = S
    for f in triangles:
        a, b, c = f
        n = cross(sub(x[b], x[a]), sub(x[c], x[a]))
        for i in f:
            h = dot(n, v[i])
            assert h > 0
            least = min(least, isqrt((S * h) ** 2 // (dot(n, n) * dot(v[i], v[i]))))
    return least


def sides(x):
    if len(x) == 1:
        return []
    if len(x) == 2:
        return [sub(x[1], x[0])]
    return [sub(x[i - 1], u) for i, u in enumerate(x)]


def separated(a, b, width):
    """Find one direction with a certified projected gap, in grid units."""

    def good(w):
        h = dot(w, w)
        if not h:
            return False
        l = [dot(w, p) for p in a]
        r = [dot(w, p) for p in b]
        gap = max(min(l) - max(r), min(r) - max(l))
        return gap > 0 and gap**2 > h * width**2

    u, v = sides(a), sides(b)
    for f in (u, v):
        if len(f) == 3 and good(cross(f[0], f[1])):
            return True
    if any(good(cross(i, j)) for i in u for j in v):
        return True
    # Closest vertex pair, or the component of their difference normal
    # to a side. Useful in the coplanar case, including flat hinges.
    for p in a:
        for q in b:
            d = sub(p, q)
            if good(d) or any(good(cross(e, cross(d, e))) for e in u + v):
                return True
    return False


def clearance(z, triangles, goal, added_goal, initial=847):
    # Exact correction and rounding cost < 2/G in Euclidean norm per point.
    q = z["Q"]
    x = [tuple(v * G // q for v in p) for p in z["X"]]
    assert 0 < goal <= added_goal < S // 2
    bins = defaultdict(list)
    boxes = []
    near = tests = 0
    for i, f in enumerate(triangles):
        width = (goal if i < initial else added_goal) * (G // S) + 4
        box = [(min(d), max(d)) for d in zip(*(x[p] for p in f))]
        cells = list(product(*(range(a // G, b // G + 1) for a, b in box)))
        around = product(
            *(range((a - width) // G, (b + width) // G + 1) for a, b in box)
        )
        prior = {j for c in around for j in bins.get(c, ())}
        for j in prior:
            if any(
                b + width < c or d + width < a for (a, b), (c, d) in zip(box, boxes[j])
            ):
                continue
            near += 1
            t = triangles[j]
            common = sorted(set(f) & set(t))
            assert len(common) <= 2
            # Every two disjoint subfaces are contained in one of these
            # maximal pairs. Split common vertices between the two sides.
            for bits in product((0, 1), repeat=len(common)):
                assign = dict(zip(common, bits))
                a = [x[k] for k in f if assign.get(k, 0) == 0]
                b = [x[k] for k in t if assign.get(k, 1) == 1]
                assert separated(a, b, width), (i, j, f, t, bits)
                tests += 1
        for c in cells:
            bins[c].append(i)
        boxes.append(box)
    # Within one unit triangle the least distance from a vertex to
    # the opposite edge tends to sqrt(3)/2, larger than every goal.
    print(
        "Gap above",
        goal,
        "millionths and above",
        added_goal,
        "for added pairs. Nearby pairs",
        near,
        "separations",
        tests,
    )


def upper(z, t, vertex, triangle, weights, goal):
    # A point in an original triangle gives an upper bound on the gap.
    assert list(triangle) in t[:847] or tuple(triangle) in t[:847]
    assert 0 <= vertex < 617 and vertex not in triangle
    assert len(weights) == 3 and min(weights) > 0 and sum(weights) == 10**9
    x = z["X"]
    d = [
        10**9 * x[vertex][j] - sum(w * x[i][j] for w, i in zip(weights, triangle))
        for j in range(3)
    ]
    # Retain a billionth in reserve for the exact correction.
    assert dot(d, d) < (z["Q"] * (goal * 1000 - 1)) ** 2
    print("Gap below", goal, "millionths at", vertex, "and", triangle)
