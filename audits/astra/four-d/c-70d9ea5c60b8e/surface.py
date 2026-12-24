"""Topology directly from oriented faces. No imports from Seven."""

from collections import Counter, defaultdict, deque
from hashlib import sha256
from itertools import combinations
from json import loads
from pathlib import Path

if not __debug__:
    raise RuntimeError("enable assertions")


def inputs(seven):
    prefix = None
    for folder, expected in (
        ("papers/p3", "ba7ce6cb2026dfec96de837a3ab84fb65d832d43164e1be4adfd913b138ca7ab"),
        ("lab/refit", "8ff713f88e23229c9af310603885e0864e2e34d38ca39cc3839946b9d262092b"),
    ):
        raw = (Path(seven) / folder / "frame.json").read_bytes()
        assert sha256(raw).hexdigest() == expected
        z = loads(raw)
        t = list(map(tuple, z["T"]))
        ids = z["ids"]
        assert ids == sorted(set(ids)) and len(ids) == len(z["X"]) == len(z["V"])
        stable = [tuple(ids[i] for i in f) for f in t]
        if prefix is not None:
            assert prefix == stable[: len(prefix)]
        prefix = stable
        yield folder, z, Mesh(t)


def pairs(f):
    return combinations(sorted(f), 2)


def sides(f):
    a, b, c = f
    return ((a, b, c), (b, c, a), (c, a, b))


def distances(graph, i):
    result = {i: 0}
    queue = [i]
    for a in queue:
        for b in graph[a]:
            if b not in result:
                result[b] = result[a] + 1
                queue.append(b)
    return result


class Mesh:
    def __init__(self, faces):
        self.t = faces
        self.opp = {}
        self.adj = defaultdict(set)
        self.start = {}
        self.fan = {}
        self.edges = {e for f in faces for e in pairs(f)}
        assert len({tuple(sorted(f)) for f in faces}) == len(faces)
        links = defaultdict(dict)
        for f in faces:
            assert len(set(f)) == 3
            for i, j, k in sides(f):
                assert (i, j) not in self.opp
                self.opp[i, j] = k
                self.adj[i].update((j, k))
                links[i][j] = k
        self.v = set(links)
        assert self.v == set(distances(self.adj, min(links)))
        for i, L in links.items():
            assert len(set(L.values())) == len(L) <= 7
            starts = L.keys() - set(L.values())
            if starts:
                (self.start[i],) = starts
            seq = [min(starts or L.keys())]
            for _ in L:
                seq.append(L[seq[-1]])
            assert len(set(seq[:-1])) == len(L)
            if starts:
                assert seq[-1] not in L and len(L) <= 6
            else:
                assert seq[0] == seq[-1] and len(L) == 7
            self.fan[i] = seq
        self.full = self.v - self.start.keys()
        left = set(self.start)
        self.rims = []
        while left:
            j = min(left)
            ring = []
            while j in left:
                left.remove(j)
                ring.append(j)
                j = self.start[j]
            assert j == ring[0] and len(ring) >= 3
            self.rims.append(ring)
        self.chi = len(self.v) - len(self.edges) + len(faces)

    def summary(self):
        return dict(
            VEF=[len(self.v), len(self.edges), len(self.t)],
            chi=self.chi,
            full=len(self.full),
            boundary=sorted(map(len, self.rims)),
        )


def collar(core):
    # Allocate a cycle of sum(5-d_i) new vertices on each component.
    # Fans start where the previous one ended. d_i=5 consumes no new edge.
    new = list(core.t)
    count = Counter(i for f in core.t for i in f)
    first = max(core.v) + 1
    for ring in core.rims:
        lengths = [5 - count[i] for i in ring]
        N = sum(lengths)
        assert len(ring) >= 9 and min(lengths) >= 0 and N >= 3
        index = 0
        for r, i in enumerate(ring):
            assert lengths[r] + lengths[r - 1] > 0
            row = [first + j % N for j in range(index, index + lengths[r] + 1)]
            index += lengths[r]
            new.extend((i, j, k) for j, k in zip(row, row[1:]))
            new.append((core.start[i], i, row[-1]))
        first += N
    a = Mesh(new)
    assert a.full == core.v and a.chi == core.chi and len(a.rims) == len(core.rims)
    assert all(len(a.fan[i]) <= 5 for i in a.start)
    return a


def include(core, mesh, a):
    # Find the map S -> completed C by dual propagation, fixing C pointwise.
    image = {i: i for i in core.v}
    pending = list(mesh.t[len(core.t) :])
    while pending:
        left = []
        for f in pending:
            for i, j, k in sides(f):
                if i in image and j in image:
                    w = a.opp[image[i], image[j]]
                    assert image.setdefault(k, w) == w
                    break
            else:
                left.append(f)
        assert len(left) < len(pending)
        pending = left
    assert image.keys() == mesh.v and len(set(image.values())) == len(image)
    for (i, j), k in mesh.opp.items():
        assert a.opp[image[i], image[j]] == image[k]
    return image


def layers(mesh, core):
    a = collar(core)
    im = include(core, mesh, a)
    D = distances(a.adj, 0)
    assert min(D[i] for i in a.start) >= 6
    counts = [sum(v == d for v in D.values()) for d in range(7)]
    assert counts == [1, 7, 21, 56, 147, 385, 1008]
    assert {i for i in D if D[i] == 5} == set(range(232, 617))

    def levels(faces, m):
        return Counter(min(D[m[i]] for i in f) + 1 for f in faces)

    all_faces = levels(a.t, {i: i for i in a.v})
    have = levels(mesh.t, im)
    assert [all_faces[i] for i in range(1, 7)] == [7, 28, 77, 203, 532, 1393]
    assert all(have[i] == all_faces[i] for i in range(1, 6))
    selected = sum(have[i] for i in range(1, 7))
    assert len(mesh.t) - selected == 635
    assert {min(D[im[i]] for i in f) for f in mesh.t[2544:]} == {5}
    return dict(
        ball=counts,
        layer_faces=[have[i] for i in range(1, 7)],
        total=selected,
        complete_on_fifth=len(mesh.full & set(range(232, 617))),
    )


def collapse(mesh, core):
    # Breadth-first dual peeling from every free, non-core edge.
    live = set(mesh.edges)
    incident = {e: set() for e in live}
    for i, f in enumerate(mesh.t):
        for e in pairs(f):
            incident[e].add(i)
    queue = deque(sorted(e for e in live - core.edges if len(incident[e]) == 1))
    gone = 0
    while queue:
        e = queue.popleft()
        if not incident[e]:
            continue
        (i,) = incident[e]
        assert i >= len(core.t) and e not in core.edges
        live.remove(e)
        gone += 1
        for h in pairs(mesh.t[i]):
            incident[h].remove(i)
            if h not in core.edges and len(incident[h]) == 1:
                queue.append(h)
    assert gone == len(mesh.t) - len(core.t)
    adj = defaultdict(set)
    for i, j in live:
        adj[i].add(j)
        adj[j].add(i)
    remaining = mesh.v - core.v
    while remaining:
        leaf = next(i for i in sorted(remaining) if len(adj[i]) == 1)
        (k,) = adj.pop(leaf)
        adj[k].remove(leaf)
        remaining.remove(leaf)
    assert adj == core.adj
    return [gone, len(mesh.v - core.v)]


def check(mesh):
    base = Mesh(mesh.t[:1725])
    core = Mesh(mesh.t[:2371])
    assert base.chi == 1 and len(base.rims) == 1 and base.v == set(range(1294))
    assert core.chi == mesh.chi == -68 and len(core.rims) == len(mesh.rims) == 12
    assert mesh.v == set(range(len(mesh.v)))
    return dict(
        surface=mesh.summary(),
        core=core.summary(),
        disk=layers(mesh, core),
        collapses=collapse(mesh, core),
    )


if __name__ == "__main__":
    import sys

    for name, z, m in inputs(sys.argv[1]):
        print(name, check(m))
