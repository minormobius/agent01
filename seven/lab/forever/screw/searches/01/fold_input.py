"""Check the local incidence, old adjacencies and the two paths for face order."""
from itertools import combinations
from joins import band, index
from phase import (A, B, D, R, Y, NEW, SITES, G, frame, links, interval_points, vertices,
                   edges, sub, dot, cross, normal, add, scale, I)
from branch import C, HALF, HEIGHT, basis, circle, radius

K, L, W, U, V = range(Y+1, Y+6)
MORE = [(A, R, L), (A, L, K), (A, K, C),
        (R, Y, W), (R, W, U), (R, U, V), (R, V, L)]
LABELS = [74, 123, 124, 204, 205, 334, 335, 336, 545, 546, 547, 548, 887,
          888, 889, 890, 1440, 1441, 1442, 1443, 1444, 1698, 1699, 1700, 1701, 1702]


def check():
    x, _, t = frame('D')
    old = [f for f in t if set(SITES).intersection(f)]
    assert vertices(old) == LABELS and len(old) == 29
    local = old+NEW+MORE
    assert (len(vertices(local)), len(edges(local)), len(local)) == (33, 71, 39)
    assert links(t+NEW+MORE)[R] == [B, Y, W, U, V, L, A, B]
    for _ in range(2):
        fans = links(t)
        rim = {i: f[0] for i, f in fans.items() if f[0] != f[-1]}
        _, t = band(len(fans), t, rim)
    idx = index(t)
    ids = list(range(R))
    for i, j in [(A, B), (B, D), (C, A), (A, R), (R, Y), (R, W), (R, U)]:
        ids.append(idx[ids[i], ids[j]])
    assert len(set(ids)) == len(ids)
    assert all(idx[ids[i], ids[j]] == ids[k] for i, j, k in local)
    p = interval_points(x)
    adj = index(old)
    assert (adj[B, A], adj[D, B], adj[A, C]) == (1442, 546, 1701)
    joined = {old[0]}
    for f, g in combinations(old, 2):
        if len(set(f).intersection(g)) == 2:
            assert dot(normal(p, f), normal(p, g)).lo > -3*G//4
    while len(joined) < len(old):
        frontier = {f for f in old if f not in joined and any(
            len(set(f).intersection(g)) == 2 for g in joined)}
        assert frontier
        joined.update(frontier)
    for i, j in ((A, D), (1442, 546), (B, 1701)):
        a = sub(p[i], p[j])
        assert dot(a, a).lo > G
    X = sub(p[A], p[B])
    c = add(scale(HALF, X), scale(HEIGHT, radius(*basis(X), circle(I(490*G//1000, 625*G//1000)))))
    delta = add(c, sub(p[C], p[A]))
    assert dot(delta, delta).lo > G

    # Weak velocities supported only at the two extra sites are impossible.
    assert all(tuple(sorted((889, j))) in edges(old) for j in (335, 547, 1442))
    a, b, h = [sub(p[j], p[889]) for j in (335, 547, 1442)]
    assert dot(cross(a, b), h).lo > 0
    assert (C, 1699, 1701) in old and (C, 1701, A) in old
    assert dot(normal(p, (C, 1699, 1701)), normal(p, (C, 1701, A))).hi < 0
    print('Local V E F', len(vertices(local)), len(edges(local)), len(local),
          'old positions', len(LABELS))
