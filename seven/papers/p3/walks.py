"""Count reduced returns using the distances to both ends of the exit edge."""

from collections import deque


def distances(adj, start):
    d = {start: 0}
    q = deque([start])
    while q:
        i = q.popleft()
        for j in adj[i]:
            if j not in d:
                d[j] = d[i] + 1
                q.append(j)
    return d


def transitions(z):
    adj = [set() for _ in range(1294)]
    for a, b, c in z["T"][:1725]:
        adj[a].update((b, c))
        adj[b].update((a, c))
        adj[c].update((a, b))
    # Within a strip the shortest distance to the far side is h.
    # With a,b on the near side, d,c on the far side, the extra step
    # is needed from a to c. In reverse the role of a is taken by c.
    letters = []
    for s in z["strips"]:
        a, b, c, d = s["anchors"]
        h = 1 + s["L"] // 2
        letters.extend([(a, b, c, d, h), (c, d, a, b, h)])
    dist = {u: distances(adj, u) for a, b, *_ in letters for u in (a, b)}
    out = []
    # State (i,e) has exit endpoints c and d, cost difference e=cost(c)-cost(d).
    # Use all three possible offsets, even if a particular one is unreachable.
    for i, (_, _, p, q, _) in enumerate(letters):
        for e in (-1, 0, 1):
            row = []
            for j, (a, b, c, d, h) in enumerate(letters):
                if (i ^ 1) == j:
                    continue
                x = min(max(0, e) + dist[p][a], max(0, -e) + dist[q][a])
                y = min(max(0, e) + dist[p][b], max(0, -e) + dist[q][b])
                left = h + min(x + 1, y)
                right = h + min(x, y)
                gap = left - right
                assert 0 <= gap <= 1
                row.append((3 * j + 1 + gap, right))
            out.append(row)
    return out


def lower_bound(z, num, den, steps=32):
    rows = transitions(z)
    size = len(rows)
    K = max(k for row in rows for j, k in row)
    assert K <= 18 and size == 414 and all(len(row) == 137 for row in rows)
    assert min(k for row in rows for j, k in row) > 0
    M = [den**k * num ** (K - k) for k in range(K + 1)]
    v = [10**16] * size
    for _ in range(steps):
        w = [sum(v[j] * M[k] for j, k in row) for row in rows]
        high = max(w)
        v = [(x * 10**16) // high for x in w]
    assert min(v) > 0
    w = [sum(v[j] * M[k] for j, k in row) for row in rows]
    ratio = min(a * 10**9 // (num**K * b) for a, b in zip(w, v))
    print(
        "Route length growth",
        num,
        "/",
        den,
        "states",
        size,
        "minimum row ratio in billionths",
        ratio,
    )
    assert ratio > 10**9
    return ratio
