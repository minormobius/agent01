"""Build actual layers of the certified patch that use the two matchings in turn, and test them. Floating point, an independent look at the result of check.py.   python3 layers.py   (numpy, scipy)"""
import itertools, json, os
import numpy as np
from scipy.optimize import linprog
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'patch.json'))); Q = D['Q']; T = D['faces']; Z = D['zigzag']; u = (1., 2.); TOP = 14
P, V = np.array(D['points'], float) / Q, np.array(D['tangents'], float) / Q; n = len(P); E = sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t, 2)}); X = {tuple(sorted(Z[i:i + 2])) for i in range(len(Z) - 1)}
side = {Z[0]: 0, Z[1]: 1}; todo = Z[:2]
for v in todo:
    for e in E:
        if v in e and e not in X and sum(e) - v not in side: side[sum(e) - v] = side[v]; todo.append(sum(e) - v)
S = np.array([side[v] for v in range(n)])
E = [(a, b) if S[a] <= S[b] else (b, a) for a, b in E]; inside = [e for e in E if S[e[0]] == S[e[1]]]; across = [e for e in E if S[e[0]] != S[e[1]]]
M = np.zeros((len(inside) + 2 * len(across), 3 * n))
for k, (a, b) in enumerate(inside): M[k, 3 * a:3 * a + 3] = P[a] - P[b]; M[k, 3 * b:3 * b + 3] = P[b] - P[a]
for k, (a, b) in enumerate(across):
    M[len(inside) + 2 * k, 3 * a:3 * a + 3] = P[b] - P[a]; M[len(inside) + 2 * k + 1, 3 * b:3 * b + 3] = P[b] - P[a]
W = np.linalg.pinv(M); C = [P, V]                                         # C[k] = coefficients of order k; side 0 in s, side 1 in t; the matchings are t = u s
for k in range(2, TOP + 1):
    r = [-.5 * sum((C[j][a] - C[j][b]) @ (C[k - j][a] - C[k - j][b]) for j in range(1, k)) for a, b in inside]
    for a, b in across:
        c = [-.5 * sum((C[j][b] * w**j - C[j][a]) @ (C[k - j][b] * w**(k - j) - C[k - j][a]) for j in range(1, k)) for w in u]
        y = (c[1] - c[0]) / (u[1]**k - u[0]**k); r += [y * u[0]**k - c[0], y]
    C.append((W @ np.array(r)).reshape(-1, 3))
print('largest coefficient by order', ' '.join('%.2g' % np.abs(c).max() for c in C))


def layer(s, w): return sum(c * np.where(S[:, None] == 0, s, w * s)**k for k, c in enumerate(C))


L = [layer(.02 * .4**k, u[k % 2]) for k in range(5)] + [P]; err = max(abs(np.linalg.norm(x[a] - x[b]) - 1) for x in L for a, b in E); gaps = []
for x, y in itertools.combinations(L, 2):                                  # y is the deeper layer
    g = 9
    for f in T:
        for h in T:
            A, B = y[f], x[h]; o = A[0]; z = max(np.abs(B - o).max(), 1e-9)
            r = linprog([0, 0, 0, 0, 0, -1], A_ub=np.r_[np.c_[A - o, -np.ones(3), np.zeros(3), np.zeros(3)], np.c_[o - B, np.zeros(3), np.ones(3), np.zeros(3)], [[0, 0, 0, 1, -1, 1]]], b_ub=np.zeros(7), bounds=[(-1, 1)] * 3 + [(None, None)] * 3, method='highs') if min(np.linalg.norm(p - q) for p in A for q in B) < 1.2 else None
            if r is not None: g = min(g, -r.fun)
    gaps.append(g)
ratio = [round(float(np.linalg.norm(x[Z[1]] - P[Z[1]]) / np.linalg.norm(x[Z[0]] - P[Z[0]]) / (np.linalg.norm(V[Z[1]]) / np.linalg.norm(V[Z[0]]))), 3) for x in L[:-1]]
print('%d layers and their limit: edge error %.0e; step ratio across the zigzag, layer by layer: %s' % (len(L) - 1, err, ratio)); print('least gap between two layers %.1e (should be positive), all %d pairs of layers' % (min(gaps), len(gaps)), ['%.0e' % g for g in gaps])
