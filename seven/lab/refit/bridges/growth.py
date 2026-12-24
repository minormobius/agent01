"""Weight reduced words by explicit routes along the two rails of each strip."""

from walks import distances


def rate(base, rows, thousandths):
    adj = [set() for i in range(1 + max(max(f) for f in base))]
    for a, b, c in base:
        for x, y in ((a, b), (b, c), (c, a)):
            adj[x].add(y)
            adj[y].add(x)
    letters = []
    for a, b, c, d, L in rows:
        h = 1 + L // 2
        letters.extend([(a, b, c, d, h), (c, d, a, b, h)])
    d = {i: distances(adj, i) for a, b, *_ in letters for i in (a, b)}
    # Each letter ends on its c,d edge. Keep the extra cost of reaching
    # c over d (either zero or one). Each update traverses one whole strip.
    graph = []
    for i, (_, _, u, v, _) in enumerate(letters):
        for extra in (0, 1):
            moves = []
            for j, (a, b, c, f, h) in enumerate(letters):
                if j == (i ^ 1):
                    continue
                x = min(extra + d[u][a], d[v][a])
                y = min(extra + d[u][b], d[v][b])
                reach_d = h + min(x, y)
                reach_c = h + y
                offset = reach_c - reach_d
                assert offset in (0, 1)
                moves.append((2 * j + offset, reach_d))
            graph.append(moves)
    M = max(k for moves in graph for _, k in moves)
    p = thousandths
    scale = p**M
    cost = [1000**k * p ** (M - k) for k in range(M + 1)]

    def step(v):
        return [sum(v[j] * cost[k] for j, k in moves) for moves in graph]

    v = [10**16] * len(graph)
    for _ in range(28):
        w = step(v)
        m = max(w)
        v = [a * 10**16 // m for a in w]
    assert min(v) > 0
    r = min(a * 10**9 // (b * scale) for a, b in zip(step(v), v))
    return r
