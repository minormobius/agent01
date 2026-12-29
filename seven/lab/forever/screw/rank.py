"""Exact small checks for the cut and weighted inequalities in rank.md."""

from collections import Counter
from itertools import combinations, product
from math import isqrt
from random import Random


def surface():
    # The 84 oriented edges are nonzero pairs mod 13 up to simultaneous sign.
    def flag(a, b):
        return min((a % 13, b % 13), (-a % 13, -b % 13))

    flags = {flag(i, j) for i, j in product(range(13), repeat=2)} - {(0, 0)}

    def reverse(f):
        a, b = f
        return flag(b, -a)

    def rotate(f):
        a, b = f
        return flag(4 * b, 3 * a + 3 * b)

    def cycles(op, size):
        pool = set(flags)
        out = []
        while pool:
            x = min(pool)
            block = []
            for _ in range(size):
                pool.remove(x)
                block.append(x)
                x = op(x)
            assert x == block[0]
            out.append(block)
        return out

    vertices = cycles(rotate, 7)
    labels = {x: i for i, row in enumerate(vertices) for x in row}

    def blocks(op, size):
        result = [tuple(sorted(labels[x] for x in c)) for c in cycles(op, size)]
        assert len(set(result)) == len(result)
        assert all(len(set(t)) == size for t in result)
        return result

    edges = blocks(reverse, 2)
    faces = blocks(lambda f: rotate(reverse(f)), 3)
    assert (len(vertices), len(edges), len(faces)) == (12, 42, 28)
    assert Counter(e for t in faces for e in combinations(t, 2)) == Counter(
        {e: 2 for e in edges}
    )
    neighbours = []
    for i, row in enumerate(vertices):
        circle = [labels[reverse(f)] for f in row]
        assert len(set(circle)) == 7 and i not in circle
        for j, k in zip(circle, circle[1:] + circle[:1], strict=True):
            assert tuple(sorted((i, j, k))) in faces
        neighbours.append(set(circle))
    return edges, faces, neighbours


def components(a, neighbours):
    left = set(a)
    while left:
        members = {left.pop()}
        todo = list(members)
        while todo:
            new = neighbours[todo.pop()] & left
            left -= new
            members |= new
            todo.extend(new)
        yield frozenset(members)


def inequality(boundary, size, defect):
    rhs = size - 6 * defect
    assert boundary >= 0 and (rhs <= 0 or boundary**2 >= 5 * rhs**2)


def verify():
    edges, faces, neighbours = surface()
    vertices = frozenset(range(12))
    assert list(components(vertices, neighbours)) == [vertices]

    def stats(a):
        n = len(a)
        e = sum(i in a and j in a for i, j in edges)
        f = sum(i in a and j in a and k in a for i, j, k in faces)
        return n, e, f, n - e + f, 2 * e - 3 * f

    cuts = {}
    steps = Counter()
    for mask in range(1 << len(vertices)):
        a = frozenset(i for i in vertices if mask >> i & 1)
        parts = list(components(a, neighbours))
        d = sum(max(0, -stats(c)[3]) for c in parts)
        n, e, _, chi, b = stats(a)
        out = sum((i in a) != (j in a) for i, j in edges)
        assert out == 7 * n - 2 * e == n + 6 * chi + 2 * b
        inequality(out, n, d)
        cuts[a] = (d, out)
        if a == vertices or len(parts) != 1:
            continue
        small = [i for i in a if len(neighbours[i] & a) <= 2]
        if small:
            for i in small:
                sub, old = cuts[a - {i}]
                assert sub <= d and out - old >= 3
                steps["delete"] += 1
            continue
        inner = frozenset(i for i in a if neighbours[i] <= a)
        rim = a - inner
        assert rim and len(rim) <= b
        assert all(len(neighbours[i] & rim) >= 2 for i in rim)
        assert cuts[inner][0] <= d
        ni, _, _, ci, bi = stats(inner)
        assert b + bi + ni == 3 * len(rim) - stats(rim)[1] - 3 * (chi + ci)
        steps["peel"] += 1
    assert cuts[vertices] == (2, 0)
    print("12 vertices, 42 edges, 28 faces. Cuts", len(cuts), dict(steps))

    rng = Random(379)
    for _ in range(256):
        rows = [[rng.randrange(9) for _ in range(7)] for _ in vertices]
        sums = list(map(sum, rows))
        loss = total = 0
        for k in range(1, max(sums) + 1):
            a = frozenset(i for i in vertices if sums[i] >= k)
            d, out = cuts[a]
            loss += d
            total += out
        assert total == sum(abs(sums[i] - sums[j]) for i, j in edges)
        inequality(total, sum(sums), loss)
        # Two directions on each edge, 49 pairs per direction.
        pairs = 2 * sum(min(a, b) for i, j in edges for a in rows[i] for b in rows[j])
        assert pairs <= 7 * (7 * sum(sums) - total)
    # Prices in ten-thousandths. Bound pi by 22/7.
    assert sum([9182, 482, 313, 4732, 643, 4292]) < 20000
    assert 22 * (10686 + 1436 + 1648 + 520) + 7 * (14783 + 11094 + 4933) < 7 * 80000
    # The binary charge at k=7 exceeds the target by itself.
    for k in range(8):
        assert 2 - 7 + 2 * k - 9 * (7 - k) == -68 + 11 * k
    assert -68 + 11 * 7 > 1
    # Exhaust the possible fastest sets. Test run cancellation by
    # assigning an arbitrary signed projection to each internal edge.
    count = 0
    for mask in range(1, 128):
        moving = {i for i in range(7) if mask >> i & 1}
        links = [i for i in moving if (i + 1) % 7 in moving]
        ring = [{(i - 1) % 7, (i + 1) % 7} for i in range(7)]
        runs = list(components(moving, ring))
        for values in product((-1, 0, 1), repeat=len(links)):
            x = dict.fromkeys(range(7), 0)
            x.update(zip(links, values, strict=True))
            for block in runs:
                sums = [x[i] - x[(i - 1) % 7] for i in block]
                assert sum(sums) == 0
                assert not any(sums) or min(sums) < 0 < max(sums)
            count += 1
    print("Fastest sets 127, projection assignments", count)
    margin = 10079
    assert (6 * 75 * 10) ** 2 * 5 < margin**2
    print("256 weighted flag tests passed.")
    print(
        "Lower bound on required defect per million vertices at a full margin",
        isqrt(margin**2 // (5 * 60**2)),
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
