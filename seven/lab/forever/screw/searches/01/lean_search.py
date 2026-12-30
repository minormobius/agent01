"""Generate the K and R transport bounds. Only discovery uses SciPy."""
from itertools import product
import json

import numpy as np
from scipy.optimize import linprog

from branch import C, HALF, HEIGHT, basis, sub, scale, radius, const
from lean import A, H, G, HERE, SITES, gate, frame, grid, interval_points, targets, lower


def through_k(p, ids):
    axis = sub(p[C], p[A])
    u, w = basis(axis)
    for cs, sn in product((98, 100), (-4, 20)):
        k = sub(scale(HALF, axis), scale(HEIGHT/const(100), radius(u, w, (const(cs), const(sn)))))
        target = [const(0)]*(3*len(ids))
        target[ids[A]:ids[A]+3] = scale(HALF, k)
        target[ids[C]:ids[C]+3] = sub(axis, k)
        yield target


def search():
    x, _, old = frame('D')
    ids, rows, bars, width = gate.matrix(grid(x), old, SITES)
    m = np.array([[r.get(i, 0)/H**2 for i in range(width)] for r in rows])
    for task, margin, name in ((targets, .0005, 'lean.json'),
                               (lower, .0005, 'lean_low.json'),
                               (through_k, .0001, 'workbarwide.json')):
        weights = []
        for point in task(interval_points(x), ids):
            target = [(v.lo+v.hi)/(2*G) for v in point]
            result = linprog(np.ones(width+bars), A_eq=np.column_stack([m, -m[:, :bars]]),
                             b_eq=target, bounds=[(0, None)]*bars + [(margin, None)]*(width-bars)
                             + [(0, None)]*bars)
            assert result.success
            z = result.x[:width]
            z[:bars] -= result.x[width:]
            weights.append(np.rint(z*1e10).astype(np.int64).tolist())
        (HERE/name).write_text('[\n'+',\n'.join(map(json.dumps, weights))+'\n]\n')


if __name__ == '__main__':
    search()
