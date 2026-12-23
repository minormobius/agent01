"""Certify each supplied separating disk. Adapted from seven/lab/patch_exact.py."""

from disk import disk
from itertools import product
from collections import defaultdict

assert __debug__
G = 10**20


def sub(a, b):
    return a[0] - b[0], a[1] - b[1], a[2] - b[2]


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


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
    print("Coverage", len(tris) * (len(tris) - 1) // 2, "triangle pairs covered")


def topology(data):
    K = data["radius"]
    n, T, _ = disk(K)
    if "ids" not in data:
        return n, T
    assert K == 5 and n == 617 and len(T) == 847
    M, F, _ = disk(6)
    ids = data["ids"]
    imap = {a: i for i, a in enumerate(ids)}
    assert ids == sorted(set(ids)) and ids[:n] == list(range(n)) and ids[-1] < M
    selected = data["faces"]
    assert (
        selected == sorted(set(selected))
        and selected[: len(T)] == list(range(len(T)))
        and selected[-1] < len(F)
    )
    keep = set(selected)
    for i in range(232, 617):
        fan = {k for k in range(847 + 385, len(F)) if i in F[k]}
        if keep & fan:
            assert fan <= keep
            assert all(k in keep for k in range(847, 847 + 385) if i in F[k])
    T = [tuple(imap[j] for j in F[k]) for k in selected]
    assert set(j for t in T for j in t) == set(range(len(ids)))
    return len(ids), T
