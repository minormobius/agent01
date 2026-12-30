"""Exact ranks behind README.md: the freedom that unit edges leave a layer over three periodic surfaces, in three and in four dimensions. No packages.   python3 check.py
bases.json: 84 edges [a, b, vector] over 24 corners a period. Vectors: fcc and paper1 in integers (edge^2 = 2); icosahedra as triples (x, y, z) for (x + y phi + z sqrt 2)/6.
Ranks are taken modulo a prime in which 2 and 5 are squares. That can only undercount; translations give the upper bound 69 = 72 - 3, and the number of edges the bound 84, so a rank that reaches its bound is exact."""
import json
import os

D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bases.json'))); N = 24
P = next(p for p in range(10**6 + 3, 10**7, 4) if all(p % q for q in range(3, 1100, 2)) and pow(2, (p - 1) // 2, p) == pow(5, (p - 1) // 2, p) == 1); root = lambda a: pow(a, (P + 1) // 4, P); inv = lambda a: pow(a, P - 2, P)


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


def rank(M):
    M = [[x % P for x in r] for r in M]; r = 0; piv = []
    for c in range(len(M[0])):
        k = next((i for i in range(r, len(M)) if M[i][c]), None)
        if k is None: continue
        M[r], M[k] = M[k], M[r]; y = inv(M[r][c]); M[r] = [x * y % P for x in M[r]]
        for i in range(r + 1, len(M)):
            if M[i][c]: y = M[i][c]; M[i] = [(a - y * b) % P for a, b in zip(M[i], M[r])]
        piv.append(c); r += 1
        if r == len(M): break
    return r, piv


def rows(E, dims):
    """columns: first coordinate of all corners, then the second, ..."""
    M = []
    for a, b, e in E:
        r = [0] * (N * dims)
        for k in range(dims): r[k * N + b] += e[k]; r[k * N + a] -= e[k]
        M.append(r)
    return M


phi, two, six = (1 + root(5)) * inv(2) % P, root(2), inv(6)
E = {'fcc': D['fcc'], 'paper1': D['paper1'], 'icosahedra': [[a, b, [(x + y * phi + z * two) * six % P for x, y, z in e]] for a, b, e in D['icosahedra']]}
for name, edges in E.items():
    deg = [0] * N
    for a, b, e in edges: deg[a] += 1; deg[b] += 1; need(sum(x * x for x in e) % P == (1 if name == 'icosahedra' else 2), 'edge length in ' + name)
    need(len(edges) == 84 and deg == [7] * N, 'seven edges at every corner of ' + name)
    r, _ = rank(rows(edges, 3)); need(r == 69, 'rank of ' + name)
    print('%-10s  24 corners, 84 edges a period; corners moving in three dimensions: rank 69 of 72, so only translations keep all edges; %d relations between the edge lengths' % (name, 84 - r))
r, piv = rank(rows(E['paper1'], 4)); need(r == 84, 'rank in four dimensions'); w = [c - 3 * N for c in piv if c >= 3 * N]; need(len(w) == 15, 'corners that need the fourth direction')
print('paper1 with the fourth direction: rank 84 of 84, no relation left. At least 84 - 69 = 15 of the 24 corners must be free to move that way, and 15 are enough: ' + ' '.join(map(str, w)))
print('PASS')
