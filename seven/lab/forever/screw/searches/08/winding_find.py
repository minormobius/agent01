"""Finds winding.json by linear programming (numpy and scipy). Not needed for the check: python3 winding_find.py"""
import json
import numpy as np
from pathlib import Path
from scipy.optimize import linprog
from winding import DELTA, ONE, SCALE, system

D, table = float(DELTA), {}
for name in ('turn', 'prism', 'site'):
    pts, label, pressure, edges, targets, _ = system(name)
    n, P = 3*len(label), np.array([[x/ONE for x in p] for p in pts])
    A, B = np.zeros((len(pressure), n)), np.zeros((len(edges), n))
    for i, (v, m) in enumerate(pressure):
        A[i, 3*v:3*v+3] = [-x/ONE for x in m]
    for i, (x, y) in enumerate(edges):
        e = P[label[x]]-P[label[y]]
        B[i, 3*x:3*x+3], B[i, 3*y:3*y+3] = e, -e
    M, b, rows = np.vstack([A, B, -B]), np.r_[np.full(len(A), 40*D), np.full(2*len(B), 4*D)], []
    for v in targets:
        for t in range(3):
            for s in (1, -1):
                c = np.zeros(n); c[3*v+t] = -s
                r = linprog(c, A_ub=M, b_ub=b, bounds=(-1, 1), method='highs-ds')
                y = np.maximum(-r.ineqlin.marginals, 0)*SCALE
                lam, om = y[:len(A)], y[len(A):len(A)+len(B)]-y[len(A)+len(B):]
                near = lambda z: [[i, int(round(x))] for i, x in enumerate(z) if round(x)]
                rows.append([v, t, s, near(lam), near(om)])
    table[name] = rows
    print(name, len(rows), 'certificates')
Path(__file__).with_name('winding.json').write_text(json.dumps(table, separators=(',', ':')).replace(']]],[', ']]],\n[')+'\n')
