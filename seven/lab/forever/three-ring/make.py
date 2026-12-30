"""Write template.json, the integer certificate that check.py verifies, from ../ring3_shape.txt. Floating point; nothing here is trusted.
   python3 make.py            needs numpy and scipy"""
import itertools
import json
import os

import numpy as np
from scipy.optimize import linprog

here = os.path.dirname(os.path.abspath(__file__)); Q = 10**15
V, U, T = {}, {}, []
for line in open(os.path.join(here, '..', 'ring3_shape.txt')):
    w = line.split()
    if w[0] == 'f': T.append([int(x) for x in w[1:]])
    else: (V if w[0] == 'v' else U)[int(w[1])] = np.array(w[2:], float)
n = len(V)
# Place i along the strip carries label 3 * kind + i mod 3. The shape file has turn 2i mod 3 there.
old = [3 * (k // 3) + 2 * (k % 3) % 3 for k in range(n)]; new = {o: k for k, o in enumerate(old)}
p, u = np.array([V[o] for o in old]), np.array([U[o] for o in old]); T = [[new[x] for x in t] for t in T]
p = p - p[0]; c, s = p[1][:2]; turn = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); p, u = p @ turn.T, u @ turn.T       # corner 0 at 0, corner 1 on the x axis
if p[2][1] < 0: p[:, 1] *= -1; u[:, 1] *= -1; T = [t[::-1] for t in T]
T = [t[t.index(min(t)):] + t[:t.index(min(t))] for t in T]
E = sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t, 2)})
fixP = [0, 1, 2, 4, 5, 8]; fixU = list(range(9)); u[:3, :2] = 0; u[:3, 2] = u[:3, 2].mean()


def rows(p):
    A = np.zeros((len(E), 3 * n))
    for k, (a, b) in enumerate(E): A[k, 3 * a:3 * a + 3] = p[a] - p[b]; A[k, 3 * b:3 * b + 3] = p[b] - p[a]
    return A


def solve(A, r, fixed): B = A.copy(); B[:, fixed] = 0; return np.linalg.lstsq(B, r, rcond=1e-11)[0].reshape(-1, 3)


p[0] = 0; p[1] = [1, 0, 0]; p[2][2] = 0
for _ in range(4): p -= solve(rows(p), np.array([((p[a] - p[b]) @ (p[a] - p[b]) - 1) / 2 for a, b in E]), fixP + [3])
for _ in range(3): u -= solve(rows(p), rows(p) @ u.ravel(), fixU)
P, R = [[[round(float(x) * Q) for x in r] for r in q] for q in (p, u)]
order, apart = [], []
for i, f in enumerate(T):
    for j, g in enumerate(T):
        com = [x for x in f if x in g]
        if i == j: continue
        if com:
            o = p[com[0]]; L = np.array([o - p[a] for a in f if a not in com] + [p[b] - o for b in g if b not in com] + [u[x] for x in com])
            r = linprog([0, 0, 0, -1], A_ub=np.c_[-L, np.ones(len(L))], b_ub=np.zeros(len(L)), A_eq=[[*(p[com[1]] - o), 0]] if len(com) == 2 else None, b_eq=[0] if len(com) == 2 else None, bounds=[(-1, 1)] * 3 + [(None, None)], method='highs')
            order.append([i, j] + [round(x * 10**6) for x in r.x[:3]])
        elif i < j:
            r = linprog([0, 0, 0, 0, 0, -1], A_ub=np.r_[np.c_[p[f], -np.ones(3), np.zeros(3), np.zeros(3)], np.c_[-p[g], np.zeros(3), np.ones(3), np.zeros(3)], [[0, 0, 0, 1, -1, 1]]], b_ub=np.zeros(7), bounds=[(-1, 1)] * 3 + [(None, None)] * 3, method='highs')
            apart.append([i, j] + [round(x * 10**6) for x in r.x[:3]])
with open(os.path.join(here, 'template.json'), 'w') as o:
    o.write('{"Q": %d,\n' % Q + ',\n'.join('"%s": [\n%s\n]' % (k, ',\n'.join(json.dumps(x, separators=(',', ':')) for x in v)) for k, v in (('points', P), ('rates', R), ('faces', T))))
    o.write(',\n' + ',\n'.join('"%s": [\n%s\n]' % (k, ',\n'.join(json.dumps(v[i:i + 12], separators=(',', ':'))[1:-1] for i in range(0, len(v), 12))) for k, v in (('order', order), ('apart', apart))) + '}\n')
print(n, 'points', len(E), 'edges', len(T), 'faces', len(order), 'ordered pairs', len(apart), 'pairs apart; edge residual %.0e' % max(abs((p[a] - p[b]) @ (p[a] - p[b]) - 1) for a, b in E), 'rate residual %.0e' % np.abs(rows(p) @ u.ravel()).max(), 'largest rate %.2f' % np.abs(u).max(), 'centre rates', u[:3, 2])
