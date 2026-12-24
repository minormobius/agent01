"""Recover the strips and growth lower bound from incidence and BFS distances."""

from collections import Counter, defaultdict
from surface import Mesh, distances


def routes(mesh):
    # Infer strips without anchors, walk tables or label data.
    disk = Mesh(mesh.t[:1725])
    rem = mesh.t[1725:2371]
    graph = defaultdict(set)
    for f in rem:
        for i in f:
            graph[i].update(set(f) - {i})
    labels = {}
    words = []
    heights = Counter()
    unseen = set(graph)
    while unseen:
        piece = set(distances(graph, min(unseen)))
        unseen -= piece
        strip = Mesh([f for f in rem if f[0] in piece])
        assert strip.v == piece and strip.chi == 1 and len(strip.rims) == 1
        left, right = sorted(strip.edges & disk.edges)
        assert set(left + right) == strip.v & disk.v and len(set(left + right)) == 4
        assert all(i in strip.start and i in disk.start for i in left + right)
        dist = {v: distances(strip.adj, v) for v in left + right}
        level = {v: min(dist[u][v] for u in left) for v in piece}
        h = max(level.values())
        heights[h] += 1
        assert Counter(level.values()) == {k: 2 for k in range(h + 1)}
        assert all(e in disk.edges for e in (left, right))
        assert set(left + right) <= strip.start.keys()
        for k in range(h + 1):
            a, b = sorted(i for i in piece if level[i] == k)
            assert (a, b) in strip.edges
        assert len(strip.t) == 2 * h
        assert Counter(min(level[i] for i in t) for t in strip.t) == {k: 2 for k in range(h)}
        assert all(level[v] == h for v in right)
        cut = len(words) // 2 + 1
        for a, b in strip.edges:
            if level[a] > level[b]:
                a, b = b, a
            if level[a] < h // 2 <= level[b]:
                labels[a, b], labels[b, a] = cut, -cut
        assert sum(k == cut for k in labels.values()) == 3
        for src, dst in ((left, right), (right, left)):
            cost = {(i, j): dist[i][j] for i in src for j in dst}
            assert sorted(cost.values()) == [h, h, h, h + 1]
            words.append((src, dst, cost))
    assert len(words) == 138 and set(heights) == {4, 5, 6}
    for a, b, c in mesh.t:
        w = [labels.get(e, 0) for e in ((a, b), (b, c), (c, a))]
        assert w.count(0) >= 1 and sum(w) == 0
    # Every strip joins two boundary edges of the disk. Crossing in the strip
    # has exponent +1 or -1 by the level cut. No other cut occurs on that walk.
    D = {v: distances(disk.adj, v) for src, _, _ in words for v in src}
    back = max(d[0] for d in D.values())
    first = max(min(D[a][0] + cost[a, b] for a in src) for src, dst, cost in words for b in dst)
    assert back <= 6 and first <= 12
    rows = []
    for p, (_, old, _) in enumerate(words):
        for e in [-1, 0, 1]:
            offset = dict(zip(old, (max(0, e), max(0, -e))))
            row = []
            for q, (src, dst, cost) in enumerate(words):
                if q == (p ^ 1):
                    continue
                x, y = [
                    min(offset[i] + D[i][a] + cost[a, b] for i in old for a in src) for b in dst
                ]
                assert abs(x - y) <= 1
                row.append((3 * q + 1 + x - y, min(x, y)))
            assert len(row) == 137
            rows.append(row)
    ks = [k for row in rows for _, k in row]
    assert len(rows) == 414 and min(ks) > 0 and max(ks) <= 18
    return rows, dict(
        strips_by_height=dict(sorted(heights.items())),
        first=first,
        subsequent=[min(ks), max(ks)],
        back=back,
    )


def certify(rows, num, den):
    # Direct integer powers of the common-denominator matrix. No rescaling
    # or rounded quantities enter the strict component tests.
    scale = num**18
    weights = [den**k * num ** (18 - k) for k in range(19)]
    vector = [1] * len(rows)
    for iteration in range(1, 33):
        ans = [sum(vector[j] * weights[k] for j, k in row) for row in rows]
        low = min(a * 10**12 // (v * scale) for a, v in zip(ans, vector))
        if low > 10**12:
            return dict(fraction=[num, den], iteration=iteration, min_ratio_floor_e12=low)
        vector = ans
    raise AssertionError((num, den, low))


def check(mesh):
    rows, report = routes(mesh)
    report["weights"] = [certify(rows, 1411, 1000), certify(rows, 14113, 10000)]
    return report


if __name__ == "__main__":
    import surface
    import sys

    for name, z, m in surface.inputs(sys.argv[1]):
        print(name, check(m))
