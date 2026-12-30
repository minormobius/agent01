"""Write patch.json, the integer certificate that check.py verifies, from a patch found by search. Floating point; nothing here is trusted.   python3 make.py found.json   (numpy, scipy)"""
import json, os, sys
import numpy as np
from scipy.optimize import linprog
d = json.load(open(sys.argv[1])); Q = 10**15; P, V, T = np.array(d['P']), np.array(d['U']), d['T']; order, apart = [], []
V = V / np.abs(V).max()
for i, f in enumerate(T):
    for j, g in enumerate(T):
        c = [x for x in f if x in g]
        if i == j: continue
        if c:
            o = P[c[0]]; L = np.array([o - P[a] for a in f if a not in c] + [P[b] - o for b in g if b not in c] + [V[x] / np.linalg.norm(V[x]) for x in c])
            r = linprog([0, 0, 0, -1], A_ub=np.c_[-L, np.ones(len(L))], b_ub=np.zeros(len(L)), A_eq=[[*(P[c[1]] - o), 0]] if len(c) == 2 else None, b_eq=[0] if len(c) == 2 else None, bounds=[(-1, 1)] * 3 + [(None, None)], method='highs')
            order.append([i, j] + [round(x * 10**6) for x in r.x[:3]])
        elif i < j:
            r = linprog([0] * 5 + [-1], A_ub=np.r_[np.c_[P[f], -np.ones(3), np.zeros(3), np.zeros(3)], np.c_[-P[g], np.zeros(3), np.ones(3), np.zeros(3)], [[0, 0, 0, 1, -1, 1]]], b_ub=np.zeros(7), bounds=[(-1, 1)] * 3 + [(None, None)] * 3, method='highs')
            apart.append([i, j] + [round(x * 10**6) for x in r.x[:3]])
I = lambda A: [[round(float(x) * Q) for x in r] for r in A]
k = dict(points=I(P), tangents=I(V), faces=T, order=order, apart=apart)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'patch.json'), 'w') as o:
    o.write('{"Q": %d, "zigzag": %s,\n' % (Q, json.dumps(d['z'])) + ',\n'.join('"%s": [\n%s]' % (a, ',\n'.join(json.dumps(b[i:i + w], separators=(',', ':'))[1:-1] for i in range(0, len(b), w))) for (a, b), w in zip(k.items(), (3, 3, 14, 12, 12))) + '}\n')
print(len(P), 'points', len(T), 'faces', len(order), 'ordered pairs', len(apart), 'apart')
