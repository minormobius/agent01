"""How small can the shadow of a corner be? The least sum of |n_i . U| over the seven faces of a closed star of unit triangles, over all stars and directions U. See terrain.md.
   python3 shadow.py [starts]      (numpy, scipy; about ten seconds) A local search from random stars: it suggests the minimum sqrt(2/3), it does not prove it."""
import sys
import numpy as np
from scipy.optimize import minimize

H = .75 ** .5; rng = np.random.default_rng(1); found = []
rays = lambda p: p.reshape(7, 3)
def closed(p): r = rays(p); return np.r_[(r * r).sum(1) - 1, (r * np.roll(r, -1, 0)).sum(1) - .5]
def up(p): r = rays(p); q = np.roll(r, -1, 0); return (r[:, 0] * q[:, 1] - r[:, 1] * q[:, 0]) / H             # n_i . U with U = (0, 0, 1)

for _ in range(int(sys.argv[1]) if len(sys.argv) > 1 else 60):
    p = rng.normal(size=(7, 3)); p /= np.linalg.norm(p, axis=1)[:, None]; p = minimize(lambda x: (closed(x) ** 2).sum(), p.ravel(), method='BFGS', options=dict(maxiter=300)).x
    if abs(closed(p)).max() > 1e-3: continue
    z = minimize(lambda z: z[21:].sum(), np.r_[p, abs(up(p))], method='SLSQP', options=dict(maxiter=500, ftol=1e-12), constraints=[dict(type='eq', fun=lambda z: closed(z[:21])), dict(type='ineq', fun=lambda z: np.r_[z[21:] - up(z[:21]), z[21:] + up(z[:21])])]).x
    if abs(closed(z[:21])).max() < 1e-8: found.append((abs(up(z[:21])).sum(), z[:21]))
v, x = min(found, key=lambda f: f[0]); print('%d stars, least sum %.6f, sqrt(2/3) = %.6f' % (len(found), v, (2 / 3) ** .5)); print('its faces', np.round(up(x), 4) + 0., 'heights of its rays', np.round(rays(x)[:, 2], 4))
good = abs(v - (2 / 3) ** .5) < 1e-5; print('PASS' if good else 'FAIL'); sys.exit(not good)
