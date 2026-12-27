"""Certify a partial eighth layer in R^3. No floating point or solver required.
Run python3 patch_exact.py [sheet.json]. See reach/README.md for the proof.
"""

import json
import sys
from collections import Counter, defaultdict
from decimal import Decimal
from itertools import product
from pathlib import Path

from disk import disk


def check(ok, message):
    if not ok:
        raise ValueError(message)


def topology(n, tris):
    """Match the canonical prefix, then whole fans in rim-vertex ID order."""
    v7, t7, _ = disk(7)
    _, t8, _ = disk(8)
    cut = len(t7) + v7 - disk(6)[0]
    check(tris[:cut] == t8[:cut], "missing or changed inner face")
    fans = defaultdict(list)
    for t in t8[cut:]:
        fans[t[0]].append(t)
    selected = {t[0] for t in tris[cut:]}
    check(selected <= fans.keys(), "unknown fan")
    extra = [t for i in sorted(selected) for t in fans[i]]
    ids = sorted({v for t in t8[:cut] + extra for v in t})
    index = {v: i for i, v in enumerate(ids)}
    check(
        n == len(ids) and tris[cut:] == [tuple(index[v] for v in t) for t in extra],
        "wrong vertices or incomplete fan",
    )
    prev = [set() for _ in range(n)]
    for t in tris:
        for i in t:
            prev[i].update(j for j in t if j < i)
    check(all(1 <= len(a) <= 3 for a in prev[1:]), "unexpected predecessor count")
    counts = Counter(i for t in tris for i in t)
    print(
        n,
        "vertices,",
        sum(map(len, prev)),
        "edges,",
        len(tris),
        "faces,",
        sum(x == 7 for x in counts.values()),
        "full stars,",
        len(selected),
        "added fans",
    )
    return [sorted(a) for a in prev]


def sub(a, b):
    return a[0] - b[0], a[1] - b[1], a[2] - b[2]


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


# The following two scales are independent. Q for the length proof, G for
# the smaller integer coordinates used in separating-plane tests.
Q = 10**100
G = 10**18


def inverse(rows):
    """Return numerator columns and common denominator of a right inverse.
    Rows are integer edge vectors. Use cross products for two and three rows."""
    if len(rows) == 1:
        (a,) = rows
        return [a], dot(a, a)
    if len(rows) == 2:
        a, b = rows
        c = cross(a, b)
        return [cross(b, c), cross(c, a)], dot(c, c)
    a, b, c = rows
    return [cross(b, c), cross(c, a), cross(a, b)], dot(a, cross(b, c))


def certify_lengths(P, prev, *, radius_digits=30):
    """Round Newton steps locally, then check a global right-inverse bound."""
    points = []
    bounds = [0]
    residual = 0
    for i, near in enumerate(prev):
        p = tuple((a * Q) // b for a, b in (x.as_integer_ratio() for x in P[i]))
        if i:
            for it in range(9):
                rows = [sub(p, points[j]) for j in near]
                cols, det = inverse(rows)
                check(det != 0, f"singular step at {i}")
                errors = [Q * Q - dot(a, a) for a in rows]
                if it == 8:
                    break
                p = tuple(
                    u + sum(e * c[k] for e, c in zip(errors, cols)) // (2 * det)
                    for k, u in enumerate(p)
                )
            residual = max(residual, *map(abs, errors))
            # If ||r||_inf <= 1 and previous corrections are bounded by
            # bounds[j], solve e_ij . h_i = r_ij + e_ij . h_j.
            rhs = [Q + sum(map(abs, row)) * bounds[j] for j, row in zip(near, rows)]
            num = max(sum(abs(c[k]) * r for c, r in zip(cols, rhs)) for k in range(3))
            bounds.append((num + abs(det) - 1) // abs(det))
        points.append(p)
    # R is the radius in units of 1/Q. The nonlinear term for half the
    # squared lengths is bounded by 6*(R/Q)^2 in the sup norm.
    R = Q // 10**radius_digits
    B = max(bounds)
    print("right inverse bound", B, "squared length error <=", residual, "/ Q^2")
    check(B * (residual + 12 * R * R) < 2 * R * Q, "fixed point bound failed")
    check(G * R <= Q, "box too small")
    # Round down to the grid. Error including the fixed point < 2 grid units.
    return [tuple(x * G // Q for x in p) for p in points]


def separated(a, b):
    """Try face normals and edge cross products. Only a strict gap counts."""

    def edges(t):
        return [sub(t[i], t[i - 1]) for i in range(len(t))]

    def gap(n):
        slack = 4 * sum(map(abs, n))
        s = [dot(n, p) for p in a]
        t = [dot(n, p) for p in b]
        return max(s) + slack < min(t) or max(t) + slack < min(s)

    u, v = edges(a), edges(b)
    for e in (u, v):
        if len(e) == 3 and gap(cross(e[0], e[1])):
            return True
    return any(gap(cross(x, y)) for x in u for y in v)


def certify_pairs(points, tris):
    """Cancel common barycentric weights, then separate disjoint faces.
    The grid indexes every closed bounding box, with two units of padding."""
    cells = defaultdict(list)
    boxes = []
    checked = [0] * 3
    for i, t in enumerate(tris):
        box = [(min(c) - 2, max(c) + 2) for c in zip(*(points[v] for v in t))]
        seen = set()
        for cell in product(*(range(lo // G, hi // G + 1) for lo, hi in box)):
            for j in cells[cell]:
                if j in seen:
                    continue
                seen.add(j)
                if any(a > d or b < c for (a, b), (c, d) in zip(box, boxes[j])):
                    continue
                s = tris[j]
                common = set(s).intersection(t)
                checked[len(common)] += 1
                for mask in range(1 << len(common)):
                    remove = {v for k, v in enumerate(sorted(common)) if mask >> k & 1}
                    a = [points[v] for v in t if v not in remove]
                    b = [points[v] for v in s if v not in common - remove]
                    if not separated(a, b):
                        raise ValueError(f"no separating plane for {i}, {j}, {mask}")
            cells[cell].append(i)
        boxes.append(box)
    print("overlapping boxes by common vertex count", checked)
    print("PASS:", len(tris) * (len(tris) - 1) // 2, "triangle pairs covered")


def blocked_fans(points, tris):
    """If the two apexes on the unit sphere at a rim vertex are farther
    apart than sqrt(3), no chain of two 60-degree steps can join them."""
    cut = len(disk(7)[1]) + disk(7)[0] - disk(6)[0]
    done = {t[0] for t in tris[cut:]}
    fans = defaultdict(list)
    for face in disk(8)[1][cut:]:
        if face[0] not in done:
            fans[face[0]].append(face)
    blocked = []
    clear = 0
    uncertain = 0
    for i, fan in fans.items():
        if len(fan) == 2:
            d = sub(points[fan[0][1]], points[fan[-1][2]])
            if sum(max(0, abs(a) - 4) ** 2 for a in d) > 3 * G * G:
                blocked.append(i)
            elif sum((abs(a) + 4) ** 2 for a in d) < 3 * G * G and max(map(abs, d)) > 4:
                clear += 1
            else:
                uncertain += 1
    print("provably blocked two-step fans with points fixed:", len(blocked))
    print("two-step chords strictly feasible by angle:", clear, "undecided:", uncertain)
    return blocked


def verify(path):
    with open(path) as f:
        data = json.load(f, parse_float=Decimal)
    P = data["P"]
    check(all(len(p) == 3 for p in P), "expected triples")
    tris = list(map(tuple, data["T"]))
    prev = topology(len(P), tris)
    points = certify_lengths(P, prev)
    certify_pairs(points, tris)
    blocked_fans(points, tris)


if __name__ == "__main__":
    verify(
        sys.argv[1]
        if len(sys.argv) > 1
        else Path(__file__).parent / "sheets" / "hinged_8.json"
    )
