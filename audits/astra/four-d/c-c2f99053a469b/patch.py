"""Independent checks of the 3D witness. Python 3.10+, standard library, assertions on."""

import hashlib
import json
import sys
from collections import Counter, defaultdict
from decimal import Decimal
from itertools import combinations
from pathlib import Path

if not __debug__:
    raise RuntimeError("run without -O")

Q = 10**100
G = 10**18  # coarse boxes, also used by the note
H = 10**27  # finer coordinates for the determinant and extension checks
R = Q // 10**30


def sub(x, y):
    return tuple(a - b for a, b in zip(x, y))


def dot(x, y):
    return sum(a * b for a, b in zip(x, y))


def chain(mapping, start, loop):
    """Read a single directed path or cycle and reject leftover components."""
    walk = [start]
    for _ in mapping:
        walk.append(mapping[walk[-1]])
    assert len(set(walk[:-1])) == len(mapping)
    if loop:
        assert walk[-1] == start
        return walk[:-1]
    assert walk[-1] not in mapping
    return walk


def recover(tri, n):
    # Use only incidence and graph distance from 0, ignoring the supplied face order.
    arcs = [dict() for _ in range(n)]
    assert len(set(tuple(sorted(t)) for t in tri)) == len(tri)
    for t in tri:
        assert len(t) == len(set(t)) == 3 and 0 <= min(t) and max(t) < n
        for j in range(3):
            v, a, b = t[j], t[j - 2], t[j - 1]
            assert a not in arcs[v]
            arcs[v][a] = b
    nb = [set(d) | set(d.values()) for d in arcs]
    distance = {0: 0}
    queue = [0]
    for i in queue:
        for j in nb[i]:
            if j not in distance:
                queue.append(j)
                distance[j] = distance[i] + 1
    assert len(distance) == n and max(distance.values()) == 8
    ring = [{i for i in queue if distance[i] == j} for j in range(9)]
    boundary, links = {}, {}
    for i, d in enumerate(arcs):
        assert len(set(d.values())) == len(d) and 1 <= len(d) <= 7
        ends = set(d) - set(d.values())
        if ends:
            assert len(ends) == 1 and distance[i] >= 7
            boundary[i] = min(ends)
            links[i] = chain(d, min(ends), False)
        else:
            assert len(d) == 7 and distance[i] <= 7
            links[i] = chain(d, min(d), True)
    chain(boundary, min(boundary), True)
    edges = sum(map(len, nb)) // 2
    assert n - edges + len(tri) == 1 and len(boundary) == 2 * edges - 3 * len(tri)
    # Reconstruct all outer fans of every ring. A new vertex belongs to either
    # a single parent or an adjacent pair. A pair's child is unique.
    assert len(ring[1]) == 7 and set(links[0]) == ring[1]
    expected = {tuple(sorted((0, u, arcs[0][u]))) for u in arcs[0]}
    opened, added = {}, Counter()
    for k in range(1, 8):
        old, new = ring[k], ring[k + 1]
        cycle = {}
        pair_child, singles = {}, defaultdict(set)
        for j in new:
            parents = tuple(sorted(nb[j] & old))
            if len(parents) == 1:
                singles[parents[0]].add(j)
            else:
                assert len(parents) == 2 and parents not in pair_child
                pair_child[parents] = j
                expected.add(tuple(sorted((*parents, j))))
        assert len(pair_child) == len(old)
        for i in old:
            # The two same-level neighbors delimit an outer arc in a closed
            # star. In a truncated star the open link ends are the two apices.
            side = nb[i] & old
            assert len(side) == 2
            apices = {pair_child[tuple(sorted((i, j)))] for j in side}
            (cycle[i],) = (j for j in side if arcs[i].get(j) in new)
            inner = len(nb[i] & ring[k - 1])
            assert inner in (1, 2)
            need = 4 - inner
            if i in boundary:
                a, b = links[i][0], links[i][-1]
                assert k == 7 and {a, b} == apices and not singles[i]
                assert len(arcs[i]) + need == 7
                opened[i] = a, b, need
            else:
                assert len(singles[i]) == need - 1
                path = [arcs[i][cycle[i]]]
                for _ in range(need):
                    path.append(arcs[i][path[-1]])
                assert {path[0], path[-1]} == apices and set(path[1:-1]) == singles[i]
                expected.update(tuple(sorted((i, a, b))) for a, b in zip(path, path[1:]))
                if k == 7:
                    added[need] += 1
        chain(cycle, min(old), True)
    assert expected == {tuple(sorted(t)) for t in tri}
    prev = [sorted(j for j in N if j < i) for i, N in enumerate(nb)]
    assert not prev[0] and all(1 <= len(row) <= 3 for row in prev[1:])
    layer = Counter(max(distance[i] for i in t) for t in tri)
    full = sum(len(d) == 7 for d in arcs)
    assert (n, edges, len(tri), full) in ((8471, 19488, 11018, 2549), (9830, 23095, 13266, 3438))
    assert sum(layer[k] for k in range(1, 8)) == 5887 and layer[8] == len(tri) - 5887
    return (
        prev,
        opened,
        dict(
            vertices=n,
            edges=edges,
            faces=len(tri),
            full=full,
            ring_vertices=list(map(len, ring)),
            faces_by_layer=[layer[i] for i in range(1, 9)],
            boundary_edges=len(boundary),
            completed=dict(added),
            missing=dict(Counter(x[2] for x in opened.values())),
            previous=dict(Counter(map(len, prev))),
        ),
    )


def gram_dual(M):
    """D = M^t adj(M M^t). Verify M D = det(M M^t) I directly."""
    gram = [[dot(x, y) for y in M] for x in M]
    k = len(M)

    def cofactor(i, j):
        rest = [[v for b, v in enumerate(row) if b != j] for a, row in enumerate(gram) if a != i]
        if not rest:
            return 1
        if len(rest) == 1:
            d = rest[0][0]
        else:
            (a, b), (c, d0) = rest
            d = a * d0 - b * c
        return -d if (i + j) % 2 else d

    C = [[cofactor(i, j) for j in range(k)] for i in range(k)]
    D = [[dot(col, row) for row in C] for col in zip(*M)]
    den = dot(gram[0], C[0])
    assert den > 0
    for i, row in enumerate(M):
        assert all(dot(row, col) == den * (i == j) for j, col in enumerate(zip(*D)))
    return D, den


def centers(seeds, prev):
    points, bounds, residual = [], [], 0
    for i, row in enumerate(prev):
        assert len(seeds[i]) == 3
        p = tuple((u * Q) // v for u, v in (x.as_integer_ratio() for x in seeds[i]))
        if i == 0:
            bounds.append(0)
            points.append(p)
            continue
        for it in range(9):
            M = [sub(p, points[j]) for j in row]
            D, den = gram_dual(M)
            error = [Q**2 - dot(x, x) for x in M]
            if it < 8:
                p = tuple(z + dot(d, error) // (2 * den) for z, d in zip(p, D))
        rhs = [Q + sum(map(abs, m)) * bounds[j] for j, m in zip(row, M)]
        b = max(dot(list(map(abs, d)), rhs) for d in D)
        bounds.append(-(-b // den))
        residual = max(residual, *map(abs, error))
        points.append(p)
    B = max(bounds)
    assert (
        B == {8471: 1714658399758, 9830: 11152913520664}[len(points)]
        and residual * 10**98 < 2 * Q**2
    )
    assert B * (residual + 12 * R**2) < 2 * Q * R
    assert 12 * B * R < Q
    return points, dict(
        norm_bound=B,
        where=bounds.index(B),
        residual_numerator=residual,
        residual_denominator=2 * Q**2,
        contraction_numerator=12 * B,
        contraction_denominator=10**30,
    )


def grid(points, g):
    assert g * R <= Q
    return [tuple(x * g // Q for x in p) for p in points]


def load(lab):
    raw = (lab / "sheets/partial_8.json").read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest()
        == "021f5f8d9288168b8fbc81282cc2c886f06fb89f0a811745c9274bdef4a06558"
    )
    data = json.loads(raw, parse_float=Decimal)
    tri = list(map(tuple, data["T"]))
    prev, opened, info = recover(tri, len(data["P"]))
    points, proof = centers(data["P"], prev)
    return tri, points, opened, dict(topology=info, lengths=proof)


def box(t, pts, radius):
    return tuple((min(col) - radius, max(col) + radius) for col in zip(*(pts[v] for v in t)))


def sweep(source, query, triangular=False):
    """Intersect three bitsets of eligible indices. Equality at either endpoint counts."""
    if triangular:
        assert source is query
        masks = [(1 << i) - 1 for i in range(len(query))]
    else:
        masks = [(1 << len(source)) - 1] * len(query)
    for axis in range(3):
        for sign in (1, -1):
            # source lower <= query upper, then source upper >= query lower
            lo, hi = (0, 1) if sign == 1 else (1, 0)
            src = sorted((sign * b[axis][lo], 1 << i) for i, b in enumerate(source))
            tgt = sorted((sign * b[axis][hi], i) for i, b in enumerate(query))
            bits = j = 0
            for val, i in tgt:
                while j < len(src) and src[j][0] <= val:
                    bits |= src[j][1]
                    j += 1
                masks[i] &= bits
    for i, bits in enumerate(masks):
        while bits:
            low = bits & -bits
            yield i, low.bit_length() - 1
            bits -= low


def volume(a, b, c, d):
    x, y, z = a
    p, q, r = b[0] - x, b[1] - y, b[2] - z
    s, t, u = c[0] - x, c[1] - y, c[2] - z
    v, w, h = d[0] - x, d[1] - y, d[2] - z
    return p * (t * h - u * w) + q * (u * v - s * h) + r * (s * w - t * v)


class Circuits:
    """Test signed affine dependencies. Every checked 4-subset must have robust volume."""

    def __init__(self, points, radius):
        self.points = points
        # Coordinates may vary independently by radius in the grid H.
        M = 2 * (max(abs(u) for p in points for u in p) + radius)
        self.error = 6 * 3 * 2 * radius * M * M
        self.minabs = None
        self.tests = 0

    def compare(self, a, b):
        # a,b are vertex IDs. Common vertices admit either sign.
        ids = a + tuple(i for i in b if i not in a)
        assert len(ids) >= 4
        sides = tuple(0 if i in a and i in b else 1 if i in a else -1 for i in ids)
        p = [self.points[i] for i in ids]
        if len(ids) == 4:
            m = abs(volume(*p))
            self.tests += 1
            assert m > self.error, (ids, m, self.error)
            self.minabs = m if self.minabs is None else min(m, self.minabs)
            return None
        minors = {ix: volume(*(p[j] for j in ix)) for ix in combinations(range(len(p)), 4)}
        m = min(map(abs, minors.values()))
        self.tests += len(minors)
        assert m > self.error, (ids, m, self.error)
        self.minabs = m if self.minabs is None else min(m, self.minabs)
        for ix in combinations(range(len(p)), 5):
            # Alternating signed minors give the only relation on these five columns.
            orientation = 0
            for k, j in enumerate(ix):
                if not sides[j]:
                    continue
                d = minors[ix[:k] + ix[k + 1 :]]
                sign = (1 if d > 0 else -1) * (-1 if k % 2 else 1) * sides[j]
                if orientation and sign != orientation:
                    break
                orientation = sign
            else:
                return tuple(ids[j] for j in ix)
        return None

    def stats(self):
        return dict(
            tetrahedra_tested=self.tests,
            min_abs_det=self.minabs,
            det_error_upper=self.error,
            grid=H,
        )


def certify(tri, points):
    coarse = grid(points, G)
    boxes = [box(t, coarse, 2) for t in tri]
    cert = Circuits(grid(points, H), 2)
    by_shared = Counter()
    for i, j in sweep(boxes, boxes, True):
        t, u = tri[i], tri[j]
        by_shared[len(set(t) & set(u))] += 1
        assert cert.compare(t, u) is None, (i, j)
    total = len(tri) * (len(tri) - 1) // 2
    assert (
        by_shared
        == {60692653: {0: 106543, 1: 43494, 2: 13566}, 87986745: {0: 164770, 1: 52746, 2: 16703}}[
            total
        ]
    )
    return dict(
        unordered=total,
        separated_by_box=total - sum(by_shared.values()),
        overlap_by_common=dict(by_shared),
        **cert.stats(),
    )


if __name__ == "__main__":
    T, P, gaps, report = load(Path(sys.argv[1]))
    report["pairs"] = certify(T, P)
    print(json.dumps(report, indent=2))
