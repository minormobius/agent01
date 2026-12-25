"""Optional search with SciPy. check.py is independent of the LP solver."""
import json
from math import floor
from pathlib import Path
import numpy as np
from scipy.optimize import linprog

here = Path(__file__).resolve().parent
frames = here.parents[1] / "lab/refit/bridges/complete"
D = 10**12


def search(name):
    data = json.loads((frames / name / 'frame.json').read_text())
    x = np.array(data['X'][:1625], float) / float(data['Q'])
    t = np.array(data['T'][:2240])
    v, w, u = x[t].transpose(1, 0, 2)
    normals = np.cross(w-v, u-v)
    stars = [[] for _ in x]
    link = [{} for _ in x]
    for h, (i, j, k) in enumerate(t):
        for a, b, c in ((i, j, k), (j, k, i), (k, i, j)):
            link[a][b] = c
            stars[a].append(h)

    def solve(ids, root, child, eps):
        ix = {v: i for i, v in enumerate(ids)}
        edges = [(a, b) for a in ids for b in sorted(link[a]) if a < b and b in ix]
        eq = np.zeros((len(edges) + 1, 3*len(ids)))
        signs = np.zeros((7*len(ids), 3*len(ids)))
        for r, (a, b) in enumerate(edges):
            for v, q in ((a, -1), (b, 1)):
                p = 3*ix[v]
                eq[r, p:p+3] = q*(x[b]-x[a])
        for i, v in enumerate(ids):
            signs[7*i:7*i+7, 3*i:3*i+3] = normals[stars[v]]
        h = signs.reshape(len(ids), 7, -1).sum(axis=1)
        eq[-1] = h[ix[root]]
        lp = linprog(h[ix[child]] - eps*h.sum(axis=0),
                     -signs, np.zeros(len(signs)), eq, np.r_[np.zeros(len(edges)), 1],
                     bounds=(None, None), method='highs-ds',
                     options={'dual_feasibility_tolerance': 1e-9,
                              'primal_feasibility_tolerance': 1e-9})
        return lp, edges

    def witness(root, child, ids):
        lp, edges = solve(ids, root, child, 0)
        if not lp.success:
            print(name,root,child,lp.message)
            return [0]
        if lp.fun < .000002:
            return [0]
        # Restrict to the used blocks before paying for rounding error.
        active = {root, child}
        for e, y in zip(edges, lp.eqlin.marginals[:-1]):
            if abs(y) > 1e-9:
                active.update(e)
        active = sorted(map(int, active))
        for eps in (1e-6, 1e-7):
            z, _ = solve(active, root, child, eps)
            if not z.success or z.fun < .000002:
                continue
            q = floor(10**6*min(1, z.fun - 1e-6))
            beta = -z.ineqlin.marginals
            i = 7*active.index(root)
            beta[i:i+7] += z.fun - q/10**6
            coeff = [round(y*D) for y in np.r_[z.eqlin.marginals[:-1], beta]]
            if max(map(abs, coeff)) <= D*10**6:
                return [q, active, round(eps*D), coeff]
        return [0]

    rows = []
    for i in range(85):
        neighbors = [min(link[i])]
        for _ in range(6):
            neighbors.append(link[i][neighbors[-1]])
        ids = sorted({i, *neighbors}.union(*(link[j] for j in neighbors)))
        ring = sorted(set(ids)-{i,*neighbors})
        rows.append([witness(i,j,ids) for j in ring])
    return rows


if __name__ == '__main__':
    out = {name: search(name) for name in ('side_6', 'side_6b')}
    (here / 'duals.json').write_text(json.dumps(out, separators=(',', ':'))+'\n')
