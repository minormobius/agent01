# Bring a nearly grown layer the rest of the way.  grow2.py loses most of its gap in the last few per cent:
# each step it repairs the lengths with moves that may give up 15% of the gap.  This finisher takes a
# checkpoint of grow2.py and goes on differently.  Every step is small against the gap.  The correction is one
# linear move that restores the lengths to first order and, with the freedom left, opens the smallest gap;
# then Newton on the lengths alone takes out the second-order remainder.  Between steps it widens at fixed
# lengths the same way.  It writes its own checkpoint in the same form, so it can be cut and restarted.
#
#   python3 finish.py <dir holding grow_<n+1>.npz> <n> [--minutes M] [--frac F] [--keep K] [--opens K] [--dmax D] [--floor G]
#
# It also grows a whole layer this way, from a checkpoint grow2.py wrote at the start (grow2.py ... --minutes 0).
#
# Writes DIR/grown_<n+1>.json when the layer is unit size, DIR/status.json always.
import numpy as np, sys, json, time, os, argparse
import scipy.sparse as sp
from scipy.sparse.linalg import lsqr
from geom import Mesh
from solve import lp_step
from disk import disk

def settle(M, x, L, its=8):
    """Newton on the lengths alone, towards the lengths L (least-norm corrections)"""
    E = M.E; V = M.V; nE = len(E)
    rows = np.repeat(np.arange(nE), 6); cols = np.concatenate([3 * E[:, [0]] + np.arange(3), 3 * E[:, [1]] + np.arange(3)], 1).ravel()
    for _ in range(its):
        d = x[E[:, 0]] - x[E[:, 1]]; r = ((d * d).sum(1) - L * L) / 2
        if np.abs(r).max() < 1e-14: break
        R = sp.csr_matrix((np.concatenate([d, -d], 1).ravel(), (rows, cols)), shape=(nE, 3 * V))
        x = x + lsqr(R, -r, atol=1e-15, btol=1e-15, iter_lim=20000)[0].reshape(V, 3)
    return x

def finish(d, n, minutes=1e9, frac=0.25, keep=0.8, opens=4, dmax=0.004, floor=1.0, log=print):
    t0 = time.time(); ck = os.path.join(d, f'grow_{n+1}.npz')
    z = np.load(ck); x = z['x']; L0 = z['L0']; tau = float(z['tau']); moves = int(z['moves']); backs = int(z['backs'])
    V1, T, _ = disk(n + 1); M = Mesh(T, len(x)); L = lambda t: (1 - t) * L0 + t
    status = lambda **k: json.dump(k, open(os.path.join(d, 'status.json'), 'w'))
    err = lambda y, t: np.abs(M.lengths(y) - L(t)).max()
    def step(y, t, rho, g, need):
        """one linear move at lengths L(t) with its Newton correction; the longest fraction that crosses nothing,
        has the lengths right and keeps `need` of the gap g"""
        M.L = L(t); s, _, nC = lp_step(M, y, rho, 'open', reach=min(0.69, max(0.02, 4 * g)))
        if s is None: return None, nC
        a = 1.0
        while a > 0.05:
            w = settle(M, y + a * s, L(t))
            if err(w, t) < 1e-9 and M.crossings(w) == 0 and M.gap(w) > need * g: return w, nC
            a /= 2
        return None, nC
    y = settle(M, x, L(tau))
    if M.crossings(y) == 0 and M.gap(y) > 0.9 * M.gap(x): x = y
    g = M.gap(x); best = g; rho = 2.0; dt = min(0.002, dmax); fails = 0; last = time.time(); span = np.maximum(1 - L0, 1e-9).max()
    log(f'finishing from {tau:.5f} grown: edge error {err(x, tau):.1e}, gap {g:.3e}', flush=True)
    while True:
        if time.time() - t0 > 60 * minutes or time.time() - last > 300:
            np.savez(ck, x=x, L0=L0, tau=tau, dtau=dt, moves=moves, backs=backs); last = time.time()
            status(state='running', grown=tau, gap=g, moves=moves)
            if time.time() - t0 > 60 * minutes: status(state='time', grown=tau, gap=g, moves=moves); log(f'out of time at {tau:.5f} grown', flush=True); return None
        if tau >= 1:
            status(state='grown', gap=float(M.gap(x, 1.2)), moves=moves); return x, T, M
        # widen at fixed lengths while that still gains (only below `floor`, if one is given)
        for k in range(opens if g < floor else 0):
            y, nC = step(x, tau, rho, g, 1.0); moves += 1
            if y is None: rho = max(rho / 2, 0.05); break
            gy = M.gap(y); gain = gy / g; x, g = y, gy; rho = min(rho * 1.3, 8)
            if gain < 1.02: break
        best = max(best, g)
        # one step on: small against the gap, since the corners must move about as far as the lengths change
        h = min(dt, frac * g / span, 1 - tau); t1 = tau + h
        y, nC = step(x, t1, rho, g, keep); moves += 1
        if y is None:
            dt = h / 2; rho = max(rho / 2, 0.05); fails += 1
            if fails > 12 or dt < 1e-7:
                status(state='failed', grown=tau, gap=g, moves=moves); log(f'gave up at {tau:.5f} grown: gap {g:.3e}, step {dt:.1e}', flush=True); return None
            continue
        x, tau, g = y, t1, M.gap(y); dt = min(h * 1.5, dmax); fails = 0; rho = min(rho * 1.3, 8)
        log(f'  move {moves:5d} grown {tau:.5f} gap {g:.3e} step {h:.1e} contacts {nC} room {rho:.2f} ({time.time()-t0:.0f}s)', flush=True)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('dir'); ap.add_argument('n', type=int); ap.add_argument('--minutes', type=float, default=1e9)
    ap.add_argument('--frac', type=float, default=0.25); ap.add_argument('--keep', type=float, default=0.8); ap.add_argument('--opens', type=int, default=4)
    ap.add_argument('--dmax', type=float, default=0.004); ap.add_argument('--floor', type=float, default=1.0)
    a = ap.parse_args(); a.dir = os.path.join(os.environ.get('SEVEN_DATA', ''), a.dir); t0 = time.time()
    res = finish(a.dir, a.n, a.minutes, a.frac, a.keep, a.opens, a.dmax, a.floor)
    if not res: sys.exit(3)
    y, T, M = res; T = [list(map(int, t)) for t in T]
    json.dump(dict(P=y.tolist(), T=T), open(os.path.join(a.dir, f'grown_{a.n+1}.json'), 'w'))
    print(f'GROWN to {a.n+1} layers: {len(y)} corners, {len(T)} triangles, edge error {np.abs(M.lengths(y)-1).max():.1e}, crossings {M.crossings(y)}, smallest gap {M.gap(y,1.2):.4f} ({time.time()-t0:.0f}s)', flush=True)
