"""The infinite strip modulo an index shift. (t,i) is S^i of type t."""


def shifted(face, i):
    return tuple((t, j + i) for t, j in face)


def norm(edge):
    return shifted(edge, -edge[0][1])


def rim(block):
    # Orient the bands using the template. Leave out the central triangles,
    # whose first and second edges project to the same orbit.
    edges = set()
    for f in block[1:]:
        for i in range(3):
            edge = norm([f[i - 1], f[i]])
            reverse = norm(edge[::-1])
            if reverse in edges:
                edges.remove(reverse)
            else:
                assert edge not in edges
                edges.add(edge)
    outer = [(a, b) for a, b in sorted(edges) if a[0] or b[0]]
    result = {a[0]: b for a, b in outer}
    assert len(result) == len(outer)
    assert set(result) == {b[0] for b in result.values()}
    return result


def build(width):
    assert width >= 2
    # Original V,W,E,A,B,X,Y,Z order of the two-ring construction.
    parents = [
        [],
        [(0, 0), (0, 2)],
        [(0, 0), (1, 0), (1, -2)],
        [(2, 0), (1, -2)],
        [(2, 0), (1, 0)],
        [(2, 0), (3, 0)],
        [(2, 0), (5, 0), (4, 0)],
        [(1, 0), (4, 0), (3, 2)],
    ]
    block = [
        ((0, 0), (0, 1), (0, 2)),
        ((0, 0), (0, 2), (1, 0)),
        ((0, 0), (1, 0), (2, 0)),
        ((0, 0), (2, 0), (1, -2)),
        ((3, 0), (1, -2), (2, 0)),
        ((1, 0), (4, 0), (2, 0)),
        ((5, 0), (3, 0), (2, 0)),
        ((6, 0), (5, 0), (2, 0)),
        ((4, 0), (6, 0), (2, 0)),
        ((7, 0), (4, 0), (1, 0)),
        ((3, 2), (7, 0), (1, 0)),
    ]
    for _ in range(width - 2):
        boundary = rim(block)
        degree = [sum(t == v for f in block for t, j in f) for v in range(len(parents))]
        apex = {}
        for v in boundary:
            apex[v] = len(parents)
            parents.append([(v, 0), boundary[v]])
            block.append(((v, 0), (apex[v], 0), boundary[v]))
        for v in boundary:
            l, shift = next((w, -j) for w, (t, j) in boundary.items() if t == v)
            prev = (apex[l], shift)
            right = (apex[v], 0)
            assert degree[v] in (2, 3)
            for j in range(4 - degree[v]):
                x = (len(parents), 0)
                parents.append([(v, 0), prev] + ([right] if j == 3 - degree[v] else []))
                block.append(((v, 0), prev, x))
                prev = x
            block.append(((v, 0), prev, right))
    return block, parents


def topology(width, block, parents, selected=()):
    # Every face orbit has exactly one representative. Every non-spine
    # edge orbit occurs as a length equation on the later type.
    faces = {tuple(sorted(shifted(f, -min(i for _, i in f)))) for f in block}
    assert len(faces) == len(block)
    earlier = [set() for _ in parents]
    spine = set()
    links = [set() for _ in parents]
    for face in block:
        for i, (t, j) in enumerate(face):
            a, b = shifted([face[i - 1], face[(i + 1) % 3]], -j)
            for u, k in (a, b):
                if u == t:
                    assert u == 0
                    spine.add(abs(k))
                if u < t:
                    earlier[t].add((u, k))
            links[t].add(tuple(sorted([a, b])))
    assert spine == {1, 2} and earlier == list(map(set, parents))
    dist = [0]
    for row in parents[1:]:
        assert len(row) in (2, 3)
        dist.append(1 + min(dist[u] for u, _ in row))
    assert max(dist) == width + int(bool(selected))
    for t, edges in enumerate(links):
        adj = {}
        for a, b in edges:
            adj.setdefault(a, set()).add(b)
            adj.setdefault(b, set()).add(a)
        assert all(abs(dist[t] - dist[u]) <= 1 for u, j in adj)
        seen = {next(iter(adj))}
        todo = list(seen)
        while todo:
            new = adj[todo.pop()] - seen
            todo.extend(new)
            seen.update(new)
        assert seen == set(adj)
        deg = [len(s) for s in adj.values()]
        assert set(deg) <= {1, 2}
        if dist[t] < width or t in selected:
            assert len(edges) == 7 and deg.count(1) == 0
        else:
            assert (
                len(edges) in ((1, 2, 3, 4, 5) if selected else (2, 3))
                and deg.count(1) == 2
            )
    return dist


def extend(width, selected):
    """Include the old strip, both tip triangles and all private
    link triangles at each selected type in the next band."""
    original, rows = build(width)
    assert set(selected) <= set(rim(original))
    assert len(set(selected)) == len(selected)
    bigger, parents = build(width + 1)
    topology(width + 1, bigger, parents)
    active = set(range(len(rows)))
    for f in bigger[len(original) :]:
        # The private link triangles have only one old endpoint.
        if f[0][0] in selected and f[2][0] >= len(rows):
            active.update(v for v, i in f)
    kept = sorted(active)
    ids = {v: i for i, v in enumerate(kept)}

    def renumber(f):
        return [(ids[v], i) for v, i in f]

    block = [tuple(renumber(f)) for f in bigger if all(v in active for v, i in f)]
    return block, [renumber(parents[v]) for v in kept]
