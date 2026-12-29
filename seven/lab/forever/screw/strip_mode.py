"""Rebuild the glide cell and its lateral cycle for strip_mode.md."""

from collections import Counter

from strip import build, rim, topology


def cell():
    faces, parents = build(3)
    depths = topology(3, faces, parents)
    # (t,p) represents type t at spine index p, 0 <= p < 3.
    # An edge (a,b,k) goes from a to G^k b. Keep parallel edges.
    nodes = {(t, p): d for t, d in enumerate(depths) for p in range(3)}
    edges = set()
    for face in faces:
        for j, (t, x) in enumerate(face):
            u, y = face[j - 1]
            for p in range(3):
                k, q = divmod(p + y - x, 3)
                a, b = (t, p), (u, q)
                edges.add(min((a, b, k), (b, a, -k)))
    return nodes, edges


def second_cycle():
    # Follow the actual rim direction, including the translation at closure.
    path = rim(build(2)[0])
    start = (min(path), 0)
    a = start
    walk = []
    seen = set()
    while a not in seen:
        seen.add(a)
        t, p = a
        u, step = path[t]
        k, q = divmod(p + step, 3)
        b = (u, q)
        walk.append((a, b, k))
        a = b
    assert a == start
    return walk


def check():
    nodes, edges = cell()
    counts = Counter(nodes.values())
    assert counts == {0: 3, 1: 6, 2: 15, 3: 39}
    by_depth = Counter(tuple(sorted((nodes[a], nodes[b]))) for a, b, k in edges)
    assert by_depth == {
        (0, 0): 6, (0, 1): 9, (1, 1): 6, (1, 2): 21,
        (2, 2): 15, (2, 3): 54, (3, 3): 39,
    }
    tips = Counter()
    degree = Counter()
    for a, b, k in edges:
        for v, w in [(a, b), (b, a)]:
            degree[v] += 1
            if nodes[v] == 2 and nodes[w] == 3:
                tips[v] += 1
    assert all(degree[v] == 7 for v in nodes if nodes[v] < 3)
    assert Counter(tips.values()) == {3: 6, 4: 9}

    walk = second_cycle()
    assert len(walk) == by_depth[2, 2]
    assert all(min((a, b, k), (b, a, -k)) in edges for a, b, k in walk)
    shift = sum(k for a, b, k in walk)
    assert shift == -2
    print("glide cell by ring", [counts[i] for i in range(4)])
    print("moving edge orbits", sum(n for (a, b), n in by_depth.items() if b < 3))
    print("second rim", len(walk), "steps, glide power", shift)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
