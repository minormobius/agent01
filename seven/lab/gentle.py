# How gentle can an outward motion be?  Over patches of n steps that move outwards and do not cross themselves, make the steepest speed ratio along an edge as small as possible.
# A motion that repeats with a repeating surface has some largest ratio. If the least possible one grows without bound in n, no such motion exists. See forever/slow/README.md, section 5.
# Local search: it gives upper bounds only. Moves as in zero_duel.py (exact edges, n.U >= .001 |U| at every corner of a face, clearance between parts).
#   python3 gentle.py run <steps> <seed> <minutes> [workers]     state in $SEVEN_DATA/gentle/, resumes        python3 gentle.py check <file.npz> ...
import glob, os, sys, time
import numpy as np, scipy.sparse as sp
import side, zero_duel as Z
from outward import disk, load, real, RIM
HERE = os.path.dirname(os.path.abspath(__file__)); FLOOR = .001

class Gentle(Z.Fair):
    def logs(self, W): L = np.log(np.linalg.norm(W, axis=1)); return L[self.M.E[:, 0]] - L[self.M.E[:, 1]]
    def J(self, X, W, _=None): return float(abs(self.logs(W)).max())
    def lp(self, floor, rho, less=None):
        def solve(c, A_ub, b_ub, A_eq, b_eq, bounds, method, options):
            M, X, W, V = self.M, self.X, self.W, self.V; q3 = len(M.ci); o = 3 * V; mg = M.margins(X, W); A = A_ub.tocsr(); b = b_ub.copy(); m = len(M.open); t = self.rim(X, W)
            b[:q3] = mg - np.minimum(1.3 * floor, mg.min() + min(.1 * floor, .1 * rho)); b[q3:q3 + m] = np.where(t < RIM, -min(.05 * rho, .01), np.minimum(b[q3:q3 + m], t - RIM))
            if less is not None: b[:q3 + m] -= less
            if self.part and len(b) > q3 + m:
                I, _, dist, _ = M.mesh.contacts(X, Z.GAP + 2 * np.sqrt(3) * rho); want = Z.GAP * np.where(side.near(M, I), side.NEAR, 1.); b[q3 + m:] = np.where(dist < want, -np.minimum(want - dist, .05 * rho), dist - want)
            u = side.unit(W); d = self.logs(W); k = np.where(abs(d) > abs(d).max() - 4 * rho)[0]; e = M.E[k]; row = np.repeat(np.arange(len(k)), 3); col = lambda v: (o + 3 * v[:, None] + np.arange(3)).ravel()   # the edges that can become steepest in this move
            G = sp.csr_matrix((np.r_[u[e[:, 0]].ravel(), -u[e[:, 1]].ravel()], (np.r_[row, row], np.r_[col(e[:, 0]), col(e[:, 1])])), shape=(len(k), 2 * o)); one = -np.ones((len(k), 1))
            A = sp.vstack([sp.hstack([A[:, :2 * o], sp.csr_matrix((A.shape[0], 1))]), sp.hstack([G, one]), sp.hstack([-G, one])]).tocsr(); b = np.r_[b, -d[k], d[k]]; bd = bounds.copy(); bd[-1] = [0, None]
            z = np.zeros(2 * o + 1); z[-1] = 1; return real(z, A_ub=A, b_ub=b, A_eq=A_eq, b_eq=b_eq, bounds=bd, method=method, options=options)
        return solve

def push(a):
    X, W, sec = a; p = Gentle(X, W / np.linalg.norm(W[0]), .25); p.part = False; rho = .1; j = p.J(p.X, p.W); end = time.time() + sec; k = 0
    try:
        while time.time() < end and rho > 1e-4 and j > 1e-3:
            y = p.move(FLOOR, rho, j)
            if y is None: rho /= 2; continue
            p.X, V = y; p.W = V / np.linalg.norm(V[0]); j = p.J(p.X, p.W); rho = min(.2, rho * 1.4); k += 1
    finally: side.linprog = real
    return p.X, p.W, j, k, rho <= 1e-4

def starts(n, rng):
    S = []
    for f in sorted(glob.glob(os.path.join(HERE, 'sheets', 'side_*.json'))):
        X, W, _ = load(f); N = next(k for k in range(1, 12) if disk(k)[0] == len(X))
        if N >= n: S += Z.pieces(X, W, N, n, int(rng.integers(7)))
    return S

def run(n, seed, minutes, workers=4):
    from multiprocessing import Pool
    rng = np.random.default_rng([seed, n]); d = os.path.join(side.ROOT, 'gentle'); os.makedirs(d, exist_ok=True); path = os.path.join(d, f'gentle_{n}_{seed}.npz'); end = time.time() + 60 * minutes; per = min(600, 15 * minutes); j = lambda q: Gentle(q[0], q[1], .25).J(q[0], q[1])
    if os.path.exists(path): z = dict(np.load(path)); S = [(x, w, bool(q)) for x, w, q in zip(z['X'], z['W'], z['done'])]; print('resuming', flush=True)
    else: S = [(*q, False) for q in starts(n, rng)]; S = [S[i] for i in rng.permutation(len(S))[:max(4 * workers, len(S) // 2)]]; S = sorted(S, key=j)[:2 * workers]
    with Pool(workers) as pool:
        while time.time() < end - 1.1 * per:
            S.sort(key=j); go = [i for i in range(len(S)) if not S[i][2]][:workers]
            if not go: break
            R = pool.map(push, [(*S[i][:2], per) for i in go], chunksize=1)
            for i, r in zip(go, R): S[i] = (r[0], r[1], r[4] or r[2] <= 1e-3)
            S.sort(key=j); np.savez(path + '.tmp.npz', X=np.array([q[0] for q in S]), W=np.array([q[1] for q in S]), done=np.array([q[2] for q in S])); os.replace(path + '.tmp.npz', path)
            print(f'steps {n} seed {seed}: steepest ratio', ' '.join('%.3f%s' % (np.exp(j(q)), '.' if q[2] else '') for q in S), f'| moves {[r[3] for r in R]} | {(end - time.time()) / 60:.0f} min left', flush=True)
    print('best', round(float(np.exp(j(min(S, key=j)))), 4))

def check(path):
    z = dict(np.load(path)); X, W = z['X'][0], z['W'][0]; n = next(k for k in range(1, 12) if disk(k)[0] == len(X)); p = Gentle(X, W, .25); M = p.M; r = np.linalg.norm(W, axis=1); a, b = M.E.T; u = side.unit(W)
    print(f'{os.path.basename(path)}: {n} steps, steepest ratio {np.exp(p.J(X, W)):.3f}, all speeds within a factor {r.max() / r.min():.3g}; edges {abs(np.linalg.norm(X[a] - X[b], axis=1) - 1).max():.0e}, rates {(abs(((X[a] - X[b]) * (W[a] - W[b])).sum(1)) / np.maximum(r[a], r[b])).max():.0e}, '
          f'least outward {M.margins(X, W).min():.1e}, crossings {Z.crosses(M, X)}, least cosine with the centre {(u @ u[0]).min():.2f}')

if __name__ == '__main__':
    if sys.argv[1] == 'check': [check(f) for f in sys.argv[2:]]
    else: run(int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), *map(int, sys.argv[5:]))
