# Must the gap to the next layer grow outward?  OUTWARD.md says why this matters: an endless sheet in ordinary space needs patches where it does not.
# A patch is a disk of unit triangles, seven at every inner corner, with a velocity U that stretches no edge and has n.U >= 0 for every face at every corner.
# phi_v = mean over the faces at v of n.U_v, the gap to the next layer. Shape and velocity are both free; parts far apart MAY cross. This pushes down
#     J = log10 [ mean over the corners y at distance k from the centre of (phi_y / phi_centre)^s ]^(1/s)
# by linear programmes, from a disk of side.py (or an earlier answer). What it finds is an UPPER bound on the least J: a local search proves no lower bound.
#   python3 outward.py push <side_N.json> --s 0.25 --floor 0.001 --minutes 30 --out o/p1         better the disk as it is (k = N - 1)
#   python3 outward.py chain --seed 1 --s 0.25 --floor 0.001 --upto 6 --minutes 300 --out o/c1    from nothing: a ring, push, a ring, push ... up to k = 6
#   python3 outward.py chain --start <side_N.json> ...                                            the same from a finished disk
# Each k is pushed at ten times the floor first, then at the floor. Files go to $SEVEN_DATA or tmp/, under --out; a run picks up where it stopped.
import argparse, json, os, time
import numpy as np, scipy.sparse as sp
import side
from side import ROOT, Side, disk, grow, programme, save, settle, step

real = side.linprog
RIM = .02                                                               # radians kept free at a rim corner

class Patch:
    def __init__(self, X, W, s):
        self.X, self.W, self.s, self.V = X, W, s, len(X); self.n = next(q for q in range(1, 12) if disk(q)[0] == self.V); T, R = disk(self.n)[1:]
        self.M = Side(T, self.V); self.R = np.array([R[v] for v in range(self.V)]); self.Y = np.where(self.R == self.n - 1)[0]; self.deg = np.bincount(self.M.ci, minlength=self.V)
    def phi(self, X, W): M = self.M; return np.bincount(M.ci, M.margins(X, W) * np.linalg.norm(W, axis=1)[M.ci], self.V) / self.deg
    def J(self, X, W, s=None): s = s or self.s; p = self.phi(X, W); return np.log10(np.mean((p[self.Y] / p[0]) ** s)) / s
    def lp(self, floor, rho, less=None):
        """linprog with the margin rows held at the floor, and J in place of the margin as what is made small; `less` tightens the margin and the rim rows"""
        def solve(c, A_ub, b_ub, A_eq, b_eq, bounds, method, options):
            M, X, W, V = self.M, self.X, self.W, self.V; q3 = len(M.ci); o = 3 * V; r = np.linalg.norm(W, axis=1); u = W / r[:, None]; mg = M.margins(X, W); p = self.phi(X, W)
            w = np.zeros(V); w[self.Y] = p[self.Y] ** self.s; w /= w.sum(); w[0] -= 1; A = A_ub.tocsr()
            fw = w[M.ci] * r[M.ci] / self.deg[M.ci] / p[M.ci]; g = -A[:q3, :2 * o].T @ fw; g[o:] += (np.bincount(M.ci, fw * mg, V)[:, None] * u).ravel()
            A = sp.hstack([A[:, :2 * o], sp.csr_matrix((A.shape[0], 1))]).tocsr(); b = b_ub.copy(); b[:q3] = mg - np.minimum(1.3 * floor, mg.min() + min(.1 * floor, .1 * rho)); m = len(M.open); t = self.rim(X, W); b[q3:q3 + m] = np.where(t < RIM, -min(.05 * rho, .01), np.minimum(b[q3:q3 + m], t - RIM))
            if less is not None: b[:q3 + m] -= less
            bd = bounds.copy(); bd[-1] = [0, 0]
            return real(np.r_[g, 0], A_ub=A, b_ub=b, A_eq=A_eq, b_eq=b_eq, bounds=bd, method=method, options=options)
        return solve
    def rim(self, X, W):
        """the angle left free round the velocity at each rim corner, below 0 when its triangles go round more than once"""
        M = self.M; a, b, n = M.dets(X, W); u = side.unit(W)[M.ci]; a = a - (a * u).sum(1)[:, None] * u; b = b - (b * u).sum(1)[:, None] * u
        return 2 * np.pi - np.bincount(M.ci, np.arctan2((np.cross(a, b) * u).sum(1), (a * b).sum(1)), self.V)[M.open[:, 0]]
    def move(self, floor, rho, j):
        """one move that lowers J, or None. A move that only just breaks a margin or closes a rim corner is asked for again with that much more held back"""
        M = self.M; one = np.ones(len(M.E)); nil = np.zeros(len(M.E)); less = None; t0 = self.rim(self.X, self.W); goal = min(1.3 * floor, M.margins(self.X, self.W).min() + min(.1 * floor, .1 * rho))
        for again in range(3):
            side.linprog = self.lp(floor, rho, less); y, _ = programme(M, self.X, self.W, one, nil, rho, 2 * floor); y = y and settle(M, *y, one, nil)
            if y is None or not self.J(*y) < j - 1e-5: return None
            m = M.margins(*y); t = self.rim(*y)
            if m.min() >= .5 * floor and all(M.turns(*y)): return y
            miss = np.concatenate([np.maximum(0, goal - m), np.maximum(0, np.minimum(RIM, .5 * np.abs(t0)) - t)]); less = 1.3 * miss if less is None else less + 1.3 * miss
        return None
    def push(self, floor, end, path, tag):
        """moves until none helps, or 40 of them gain less than 0.004 together, or time is up; says whether it was finished"""
        M = self.M; rho = .1; j = self.J(self.X, self.W); past = [j]; last = t0 = time.time(); done = False
        try:
            while time.time() < end:
                if rho < 1e-4 or len(past) > 40 and past[-41] - j < .004: done = True; break
                y = self.move(floor, rho, j)
                if y is None: rho /= 2; continue
                self.X, W = y; self.W = W / np.linalg.norm(W[0]); j = self.J(self.X, self.W); past.append(j); rho = min(.15, rho * 1.4)
                if time.time() - last > 300: self.keep(path, tag, False); last = time.time()
        finally: side.linprog = real
        self.keep(path, tag, done)
        print(f'k {self.n - 1} s {self.s} floor {floor}: J {past[0]:.3f} -> {j:.3f} in {len(past) - 1} moves, {time.time() - t0:.0f}s{"" if done else " (out of time)"}; least margin {M.margins(self.X, self.W).min():.1e}; '
              f'mean gap over the centre\'s: s=1 {10 ** self.J(self.X, self.W, 1):.3f}, 1/4 {10 ** self.J(self.X, self.W, .25):.3f}, 1/10 {10 ** self.J(self.X, self.W, .1):.3f}', flush=True)
        return done
    def keep(self, path, tag, done): save(path + '.new', self.M, self.X, self.W, dict(layers=self.n, margin=float(self.M.margins(self.X, self.W).min()), s=self.s, J=float(self.J(self.X, self.W)), stage=tag, done=done)); os.replace(path + '.new', path)

def load(f): m = json.load(open(f)); return np.array(m['P']), np.array(m['U']) * np.exp(np.array(m['logU']))[:, None], m

def opened(X, W, n, want):
    """the disk with every margin back to `want`, by small moves: a new ring has no place on a squeezed one"""
    M = Side(disk(n)[1], len(X)); one = np.ones(len(M.E)); nil = np.zeros(len(M.E)); rho = .05; g = M.margins(X, W).min()
    while g < want and rho > 1e-3:
        y, m = step(M, X, W, one, nil, rho, 1.2 * want, 1.02 * g)
        if y is None: rho /= 2; continue
        X, W = y; g = m
    return X, W

def ring(out, X, W, n, seed, end):
    """one more ring by side.py, parts allowed to cross; where it jams, once more from the disk opened further"""
    for i, want in enumerate((.01, .03, .08) if X is not None else (0,)):
        if time.time() > end: break
        d = os.path.join(ROOT, f'{out}-{i}'); os.makedirs(d, exist_ok=True); f = os.path.join(d, f'side_{n + 1}.json'); st = os.path.join(d, 'status.json')
        if os.path.exists(f): return load(f)[:2]
        if os.path.exists(st) and json.load(open(st))['state'] in ('jammed', 'no bud'): continue
        if X is not None and not os.path.exists(os.path.join(d, 'side.npz')):
            x, w = opened(X, W, n, want); np.savez(os.path.join(d, 'side.npz'), by='angles', x=x, U=w, tau=1.0, h=.02, moves=0, tried=0, L0=np.zeros(0), q0=np.zeros(0), L=n)
        grow(argparse.Namespace(out=f'{out}-{i}', seed=seed, minutes=(end - time.time()) / 60, upto=n + 1, cap=.02 if X is not None else .1, gap=0., least=1e-4, widen=0, starts=1, loud=False))
        if os.path.exists(f): return load(f)[:2]
    return None, None

if __name__ == '__main__':
    q = argparse.ArgumentParser(); q.add_argument('do', choices=('push', 'chain')); q.add_argument('disk', nargs='?'); q.add_argument('--start'); q.add_argument('--out', default='outward/a')
    for k, v in dict(seed=1, upto=5).items(): q.add_argument('--' + k, type=int, default=v)
    for k, v in dict(s=1., floor=.001, minutes=60.).items(): q.add_argument('--' + k, type=float, default=v)
    a = q.parse_args(); end = time.time() + 60 * a.minutes; out = os.path.join(ROOT, a.out); os.makedirs(out, exist_ok=True); at = lambda k: os.path.join(out, f'outward_{k}.json'); stage = 0
    have = [k for k in range(1, 11) if os.path.exists(at(k))]
    if have:
        X, W, m = load(at(max(have))); stage = m['stage'] + m['done']; print(f'resuming at k {max(have)}, stage {stage}', flush=True)
    elif a.disk or a.start: X, W, m = load(a.disk or a.start)
    else: X, W = ring(a.out + '/grow2', None, None, 2, a.seed, end)
    while X is not None:
        p = Patch(X, W, a.s); k = p.n - 1; path = at(k); fl = (10 * a.floor, a.floor)
        while stage < 2 and p.push(fl[stage], end, path, stage): stage += 1
        if stage < 2 or a.do == 'push' or k >= a.upto: break
        X, W = ring(f'{a.out}/grow{p.n}', p.X, p.W, p.n, a.seed, end); stage = 0
        if X is None: print('no further ring', flush=True)
