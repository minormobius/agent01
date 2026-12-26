"""Rebuild only implications proved at every time and both remote crossings."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-50b1e0f9ea2a8"))
from covers import build, load, work, adj, R, tri, inner
from contacts import excludes, piercing


def reach(S, graph):
    used = set(S)
    while True:
        more = set.union(*(graph[i] for i in used)) - used
        if not more:
            return used
        used.update(more)


def distance(edge, face):
    done = set(face)
    n = 0
    while not done.intersection(edge):
        done.update(set.union(*(adj[i] for i in done)))
        n += 1
    return n


maps, Y, _, _, plan = build(False)
paths = [load(work, k) for k in range(1, 10)]
old, new = maps[325], maps[338]
added = new.keys() - old.keys()
moved = {i for i in old if old[i] != new[i]}
assert len(added) == 14 and len(moved) == 104


def avoid(a, b, tol, target=0):
    return all(excludes(c[a], c[b], target, tol) for c in paths)


tol = 1002 * R // 10**6
assert all(avoid(new[i], old[i], tol) for i in moved)
graph = {i: {j for j in adj[i] & moved if avoid(new[i], old[j], tol, R)} for i in moved | added}
central, A, B = (reach([i], graph) for i in [121, 282, 855])
assert list(map(len, (central, A, B))) == [49, 16, 3]
for part in [central, A, B]:
    assert all(reach([i], graph) == part for i in part)
for i in (1413, 1416):
    assert i in added and reach([i], graph) - {i} == central
direct = reach(added, graph) - added
print("arrows", sum(map(len, graph.values())), "direct", len(direct))
assert central <= direct and moved - direct == A | B and len(direct) == 85
for group, edge, face, radius, dist in [
    (A, (1213, 1214), (328, 535, 870), 20000, 11),
    (B, (855, 1387), (329, 536, 872), 125000, 6),
]:
    assert set(edge) <= group and set(face) <= central
    assert edge[0] in adj[edge[1]] and face in tri and distance(edge, face) == dist
    ids = [old[i] for i in edge] + [new[i] for i in face]
    piercing(paths, ids, [radius] * 2 + [500] * 3)
print("after both edge alternatives", len(central | A | B), len(direct | A | B))
for n, after, i, pad in [(338, 339, 495, 810000), (339, 341, 422, 10000), (339, 341, 555, 10000)]:
    m, f = maps[n], maps[after]
    neighbors = adj[i] & inner
    assert len(neighbors) == 3 and all(f[j] == m[j] for j in neighbors)
    assert set(dict(plan)[f[i]]) == {m[j] for j in neighbors}
    # The old and new exact points share the same three anchors.
    assert avoid(m[i], f[i], pad * R // 10**6)
    print("reflection", i, sorted(neighbors), "displacement above", (pad - 1) / 10**6)
