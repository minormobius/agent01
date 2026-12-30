"""Exact check of the repeating surface on the FCC lattice, in whole numbers.   python3 check_fcc.py"""
X = [(0, 0, 0), (2, 0, 0), (1, -1, 0), (1, 0, -1), (2, 1, -1), (3, 0, -1)]
L = [(1, 1, -2), (2, -1, -1)]
F = [((1, 0, 0), (2, 0, 0), (3, 0, 0)), ((0, 0, 0), (1, 0, -1), (5, 0, -1)), ((2, 0, 0), (3, -1, 1), (5, -1, 0)), ((1, 0, 0), (3, 0, 0), (4, 0, 0)),
     ((0, 0, 0), (3, -1, 0), (2, 0, -1)), ((2, 0, 0), (5, -1, 0), (4, -1, 0)), ((0, 0, 0), (2, 0, -1), (1, 0, -1)), ((0, 0, 0), (4, -1, 0), (3, -1, 0)),
     ((0, 0, 0), (2, 0, 0), (4, -1, 0)), ((0, 0, 0), (3, 0, 0), (2, 0, 0)), ((0, 0, 0), (5, 0, -1), (3, 0, 0)), ((1, 0, 0), (4, 0, 0), (5, 0, 0))]
SPECIAL = F[-1]
P = lambda c: tuple(X[c[0]][k] + c[1] * L[0][k] + c[2] * L[1][k] for k in range(3))
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
cross = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
edges, deg, up = {}, [0] * 6, []
for f in F:
    a, b, c = map(P, f)
    assert all(sum(x * x for x in sub(p, q)) == 2 for p, q in ((a, b), (b, c), (c, a)))      # every edge is one lattice step
    up.append(sum(cross(sub(b, a), sub(c, a))))                                                # shadow along (1,1,1)
    for k in range(3):
        u, v = f[k], f[(k + 1) % 3]; deg[u[0]] += 1
        e = (u[0], v[0], v[1] - u[1], v[2] - u[2]); assert e not in edges; edges[e] = 1
assert all((v, u, -i, -j) in edges for u, v, i, j in edges)                                   # closed up: each edge in two triangles
s = {abs(x) for x in up}; assert min(up) > 0 or max(up) < 0                                   # all shadows face one way
assert abs(sum(up)) == 2 * abs(sum(cross(*L))) and sum(L[0]) == sum(L[1]) == 0              # doubled areas: they cover the cell exactly once
assert sorted(deg) == [5, 5, 5, 7, 7, 7] and all(deg[c[0]] == 5 for c in SPECIAL)
print("PASS: 6 corners and 12 triangles a cell, unit edges, a graph over the plane; 5 triangles at the special triangle's corners, 7 elsewhere; shadows", sorted(up))
