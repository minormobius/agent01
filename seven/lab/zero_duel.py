# Is there a law for outward motions that counts every corner equally (power 0)?  Why it matters: forever/slow/README.md.
# A rule is a sum of terms J(o) that average to zero over any large piece with a small boundary, because each changes sign when two corners change places, or is a function of a
# corner's star "there minus here". If one rule is above eta > 0 at the centre of every patch that can move outwards, a part A of a surface on which every corner moves has |boundary| >= c|A|.
# Duel: a linear programme picks the best rule for the patches seen (each |coefficient| <= 30); four attackers bend patches (outward.py's moves: exact edges, n.U >= .001, no
# crossing at a corner) to break it; their patches are added. By default far parts may cross, and nearly all the patches that broke rules did: that is a weaker question. With `fair`
# no two parts cross: moves keep GAP between parts that share no corner, a tenth of it one step apart, and a move that makes a crossing is refused. A margin that levels off above 0 is evidence, not a proof. A margin near 0 kills this list of terms.
# With `cap` no edge may join speeds that differ by more than a factor K, as on a repeating surface, where only finitely many ratios occur; starts are saved patches under the cap and gentler versions of others.
#   python3 zero_duel.py cap <K> <steps 3|4> <seed> <minutes>      no crossing, ratios at most K
#   python3 zero_duel.py run|fair <steps 3|4> <seed> <minutes>     state in $SEVEN_DATA/zero/, resumes        python3 zero_duel.py test       derivatives and averages
import glob, itertools, json, os, sys, time
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
import outward, side
from outward import Patch, disk, programme, real, settle, RIM, load
HERE = os.path.dirname(os.path.abspath(__file__)); CAP = 30.; GAP = .002; KAP = np.inf   # KAP: log of the largest speed ratio along an edge

def table(n):
    V, T, _ = disk(n); T = np.asarray(T); A = np.zeros((V, V)); opp = {}
    for t in T:
        A[np.ix_(t, t)] = 1 / 7
        for i in range(3): opp[t[i], t[(i + 1) % 3]] = t[(i + 2) % 3]
    np.fill_diagonal(A, 0); p = np.zeros(V); p[0] = 1; q = []
    for _ in range(n): p = p @ A; q.append(p)
    full = np.where((A > 0).sum(1) == 7)[0]; g = np.full(V, -1); g[full] = np.arange(len(full)); return np.array(q), full, np.array([np.where(A[v] > 0)[0] for v in full]), np.array([(b, opp[0, b], opp[b, 0]) for b in range(1, 8)]), g

class Terms:
    def __init__(s, n): s.n = n; s.q, s.full, s.nb, s.st, s.g = table(n)
    def __call__(s, X, W):
        """the terms at the centre; X, W may carry leading axes"""
        X, W = np.broadcast_arrays(X, W); dot = lambda a, b: (a * b).sum(-1); q = s.q.T; D = X - X[..., :1, :]; d2 = dot(D, D); r = np.sqrt(dot(W, W)); u = W / r[..., None]; lr = np.log(r); L = np.clip(lr - lr[..., :1], -60, 60); th = [np.tanh(a * L) for a in (.12, .4, 1., 3.)]
        a, b = dot(D, u[..., :1, :]), dot(D, u); uu = dot(u, u[..., :1, :]); m = np.exp(-np.abs(L)); out = []
        for k in range(s.n):                                               # pairs k + 1 steps of the walk apart: sizes, directions and distance
            for t in th: out += [t @ q[:, k], (t * d2) @ q[:, k] / (k + 1)]
            out += [z @ q[:, k] for z in (th[2] * uu, a + b, (a - b) * th[1], (a - b) * th[3], (a + b) * uu, (a + b) * m)]
        i, c, d = s.st.T; E = D[..., i, :]; C, F = D[..., c, :], D[..., d, :]; p = np.clip(dot(E, W[..., :1, :] + W[..., i, :]) / 2 / np.minimum(r[..., :1], r[..., i]), -1, 1); n1, n2 = np.cross(E, C), np.cross(F, E); f = np.arctan2(dot(np.cross(n2, n1), E), dot(n1, n2)); a = np.sign(p) * np.sqrt(np.abs(p) + 1e-9)
        for w in (1., f, f * f, np.abs(f)): out += [(w * z).mean(-1) for z in (p, p ** 3, a, a * m[..., i], p * m[..., i], th[1][..., i], th[3][..., i], th[1][..., i] * np.abs(p), th[3][..., i] * p * p)]
        S = X[..., s.nb, :] - X[..., s.full, None, :]; mv = S.mean(-2); uf = u[..., s.full, :]; h = dot(S, uf[..., None, :]); Lf = lr[..., s.nb] - lr[..., s.full, None]; t = np.tanh(.4 * Lf); two = np.where((s.q[1] > 0) & (s.g >= 0))[0]
        for z in (dot(mv, mv), dot(mv, uf), (h ** 2).mean(-1), (h ** 4).mean(-1), t.mean(-1), np.tanh(2 * Lf).mean(-1), (t * t).mean(-1), (t * h).mean(-1)): out += [z[..., s.g[i]].mean(-1) - z[..., 0], z[..., s.g[two]] @ s.q[1][two] - z[..., 0]]
        return np.stack(out, -1)
    def slope(s, X, W, w, h=1e-6):
        """derivatives of w . terms for the corners and for the velocities in units of their size, by central differences"""
        n = X.size; r = np.linalg.norm(W, axis=1); out = []
        for k in range(2):
            g = np.zeros(n)
            for a in range(0, n, 96):
                j = np.arange(a, min(n, a + 96)); I = np.zeros((len(j), n)); I[np.arange(len(j)), j] = h; I = I.reshape(-1, *X.shape)
                g[j] = ((s(X + I, W[None]) - s(X - I, W[None])) if k == 0 else (s(X[None], W + I * r[:, None]) - s(X[None], W - I * r[:, None]))) @ w / (2 * h)
            out.append(g)
        return np.concatenate(out)

class Duel(Patch):
    def J(s, X, W, _=None): return float(s.t(X, W) @ s.w) if hasattr(s, 'w') else 99.
    def lp(self, floor, rho, less=None):
        def solve(c, A_ub, b_ub, A_eq, b_eq, bounds, method, options):
            M, X, W, V = self.M, self.X, self.W, self.V; q3 = len(M.ci); o = 3 * V; mg = M.margins(X, W); A = A_ub.tocsr(); A = sp.hstack([A[:, :2 * o], sp.csr_matrix((A.shape[0], 1))]).tocsr(); b = b_ub.copy(); m = len(M.open); t = self.rim(X, W)
            b[:q3] = mg - np.minimum(1.3 * floor, mg.min() + min(.1 * floor, .1 * rho)); b[q3:q3 + m] = np.where(t < RIM, -min(.05 * rho, .01), np.minimum(b[q3:q3 + m], t - RIM))
            if less is not None: b[:q3 + m] -= less
            if getattr(self, 'part', False) and len(b) > q3 + m:           # parts that have come closer than they should must move apart again, or the attack freezes there
                I, _, dist, _ = M.mesh.contacts(X, GAP + 2 * np.sqrt(3) * rho); want = GAP * np.where(side.near(M, I), side.NEAR, 1.); assert len(dist) == len(b) - q3 - m; b[q3 + m:] = np.where(dist < want, -np.minimum(want - dist, .05 * rho), dist - want)
            L = np.log(np.linalg.norm(W, axis=1)); d = L[M.E[:, 0]] - L[M.E[:, 1]]; k = np.where(abs(d) > KAP - 4 * rho)[0]
            if len(k):                                                     # no edge joins speeds further apart than the cap
                u = W / np.linalg.norm(W, axis=1)[:, None]; e = M.E[k]; row = np.repeat(np.arange(len(k)), 3); col = lambda v: (o + 3 * v[:, None] + np.arange(3)).ravel()
                G = sp.csr_matrix((np.r_[u[e[:, 0]].ravel(), -u[e[:, 1]].ravel()], (np.r_[row, row], np.r_[col(e[:, 0]), col(e[:, 1])])), shape=(len(k), 2 * o + 1)); room = .98 * KAP; A = sp.vstack([A, G, -G]).tocsr(); b = np.r_[b, np.maximum(room - d[k], 0), np.maximum(room + d[k], 0)]
            bd = bounds.copy(); bd[-1] = [0, 0]; return real(np.r_[np.nan_to_num(self.t.slope(X, W, self.w)), 0], A_ub=A, b_ub=b, A_eq=A_eq, b_eq=b_eq, bounds=bd, method=method, options=options)
        return solve

def steep(M, W): L = np.log(np.linalg.norm(W, axis=1)); return abs(L[M.E[:, 0]] - L[M.E[:, 1]]).max()
def soften(a):
    import gentle as G
    X, W, sec = a; p = G.Gentle(X, W / np.linalg.norm(W[0]), .25); p.part = False; rho = .1; j = p.J(p.X, p.W); end = time.time() + sec
    try:
        while time.time() < end and rho > 1e-4 and j > .95 * KAP:
            y = p.move(.001, rho, j)
            if y is None: rho /= 2; continue
            p.X, V = y; p.W = V / np.linalg.norm(V[0]); j = p.J(p.X, p.W); rho = min(.2, rho * 1.4)
    except Exception: pass
    finally: side.linprog = real
    return p.X, p.W, j
def crosses(M, X): side.gap_of(M, X); return M.mesh.crossings(X)

class Fair(Duel):
    def move(self, floor, rho, j):
        self.part = True; y = self.one(floor, rho, j); self.part = False; return y or self.one(floor, rho, j)
    def one(self, floor, rho, j):
        M = self.M; one = np.ones(len(M.E)); nil = np.zeros(len(M.E)); less = None; t0 = self.rim(self.X, self.W); goal = min(1.3 * floor, M.margins(self.X, self.W).min() + min(.1 * floor, .1 * rho)); g0 = side.gap_of(M, self.X)
        for again in range(3):
            side.linprog = self.lp(floor, rho, less); y, _ = programme(M, self.X, self.W, one, nil, rho, 2 * floor, GAP); y = y and settle(M, *y, one, nil)
            if y is None or not self.J(*y) < j - 1e-5 or steep(M, y[1]) > KAP: return None
            m = M.margins(*y); t = self.rim(*y)
            if m.min() >= .5 * floor and all(M.turns(*y)): return y if side.gap_of(M, y[0]) >= .5 * min(GAP, g0) and not crosses(M, y[0]) else None
            miss = np.concatenate([np.maximum(0, goal - m), np.maximum(0, np.minimum(RIM, .5 * np.abs(t0)) - t)]); less = 1.3 * miss if less is None else less + 1.3 * miss
        return None

def pieces(X, W, N, n, turn=0):
    """the parts of a disk of N layers within n steps of each corner that has them all, in disk(n)'s order"""
    V, T, R = disk(N); v, t, _ = disk(n); opp = lambda T: {(q[i], q[(i + 1) % 3]): q[(i + 2) % 3] for q in np.asarray(T).tolist() for i in range(3)}; big, small = opp(T), opp(t); out = []
    for o in range(V):
        if R[o] > N - n: continue
        first = sorted(b for a, b in big if a == o); m = {0: o, 1: first[turn % len(first)]}; todo = [(0, 1), (1, 0)]; seen = set(todo)
        while todo:
            a, b = todo.pop(); c = small.get((a, b))
            if c is None: continue
            m.setdefault(c, big[m[a], m[b]]); assert m[c] == big[m[a], m[b]]; e = {(a, c), (c, a), (b, c), (c, b)} - seen; seen |= e; todo += e
        i = [m[k] for k in range(v)]; out.append((X[i], W[i] / np.linalg.norm(W[o])))
    return out

def attack(a):
    X, W, n, w, sec, floor, fair, kick = a; p = (Fair if fair else Duel)(X, W / np.linalg.norm(W[0]), .25); p.t, p.w = Terms(n), w; end = time.time() + sec; rho = .1; F = [p.t(p.X, p.W)]
    try:
        if kick:                                                           # a few moves in a random direction, so that attacks do not all end at one place
            p.w = np.random.default_rng(kick).normal(size=len(w)) * w.std()
            for _ in range(4):
                y = p.move(floor, .1, p.J(p.X, p.W))
                if y is None: break
                p.X, W = y; p.W = W / np.linalg.norm(W[0]); F.append(p.t(p.X, p.W))
            p.w = w
        j = p.J(p.X, p.W)
        while time.time() < end and rho > 2e-4:
            y = p.move(floor, rho, j)
            if y is None: rho /= 2; continue
            p.X, W = y; p.W = W / np.linalg.norm(W[0]); j = p.J(p.X, p.W); rho = min(.15, rho * 1.4); F.append(p.t(p.X, p.W))
    except Exception as e: print('attack stopped:', type(e).__name__, str(e)[:80], flush=True)
    finally: side.linprog = real
    return p.X, p.W, np.array(F), p.J(p.X, p.W), rho <= 2e-4

def fit(F, w):
    """the best rule on all rows, solved on the tight ones"""
    n = F.shape[1]; on = np.argsort(F @ w)[:600] if w is not None else np.arange(min(len(F), 600))
    while True:
        z = linprog(np.r_[np.zeros(n), -1], np.c_[-F[on], np.ones(len(on))], np.zeros(len(on)), bounds=[(-CAP, CAP)] * n + [(None, None)], method='highs'); w, eta = z.x[:n], z.x[-1]; v = F @ w; bad = np.where(v < eta - 1e-6)[0]; bad = np.setdiff1d(bad, on)
        if not len(bad): return w, eta
        on = np.r_[on, bad[np.argsort(v[bad])[:400]]]

def run(n, seed, minutes, fair=False):
    from multiprocessing import Pool
    rng = np.random.default_rng([seed, int(time.time())]); d = os.path.join(side.ROOT, 'zero'); os.makedirs(d, exist_ok=True); path = os.path.join(d, f'{"fair" if fair else "duel"}_{n}_{seed}.npz' if KAP == np.inf else f'cap_{np.exp(KAP):.4g}_{n}_{seed}.npz'); v = disk(n)[0]; t = Terms(n); S = []; w = None; it = 0; end = time.time() + 60 * minutes; per = {3: 25, 4: 150}[n]; last = 0
    if os.path.exists(path): z = np.load(path); S = list(zip(z['X'], z['W'])); F = z['F'].astype(float); w = z['w']; it = int(z['it']); print('resuming at round', it, 'patches', len(F), flush=True)
    else:
        for f in sorted(glob.glob(os.path.join(HERE, 'sheets', 'outward_*.json')) + (glob.glob(os.path.join(HERE, 'sheets', 'side_*.json')) if fair else [])):   # side_* cross nowhere
            X, W, _ = load(f)
            if fair:
                N = next(k for k in range(1, 12) if disk(k)[0] == len(X))
                if N >= n: P = pieces(X, W, N, n, int(rng.integers(7))); P = [P[i] for i in rng.permutation(len(P))[:120]]; S += [q for q in P if not crosses(Duel(*q, .25).M, q[0])]
            elif len(X) >= v: S.append((X[:v], W[:v]))
        if KAP < np.inf:
            S += [q for f in sorted(glob.glob(os.path.join(d, f'fair_{n}_*.npz')) + glob.glob(os.path.join(d, f'cap_*_{n}_*.npz'))) for z in [np.load(f)] for q in zip(z['X'], z['W'])]
            k = np.array([steep(Duel(*q, .25).M, q[1]) for q in S]); ok = [S[i] for i in np.where(k <= KAP)[0]]; o = np.where(k > KAP)[0]; o = o[k[o].argsort()]; o = o[np.unique(np.linspace(0, len(o) - 1, 24).astype(int))] if len(o) else o
            with Pool(4) as pool: S = ok + [q[:2] for q in pool.map(soften, [(*S[i], 40 if n == 3 else 150) for i in o], chunksize=1) if q[2] <= KAP]
            assert S, 'no starting patch under the cap'
        print('starting patches', len(S), flush=True)
        assert S, 'no starting patch'
        F = np.array([t(X, W) for X, W in S])
    with Pool(4) as pool:
        while time.time() < end - 1.5 * per:
            w, eta = fit(F, w); val = np.array([t(X, W) @ w for X, W in S]); o = val.argsort(); pick = [o[0], o[min(len(o) - 1, int(rng.integers(1, 8)))], rng.integers(len(S)), rng.integers(min(len(S), 6))] if it % 3 else rng.integers(len(S), size=4)
            R = pool.map(attack, [(*S[i], n, w, per, .001, fair, int(rng.integers(1, 2 ** 31)) if k else 0) for k, i in enumerate(pick)], chunksize=1); it += 1; S += [(r[0], r[1]) for r in R if len(r[2]) > 1]; F = np.vstack([F] + [r[2] for r in R])
            if len(S) > 500: val = np.array([t(X, W) @ w for X, W in S]); S = [S[i] for i in val.argsort()[:300]] + S[-100:]
            if len(F) > 40000: F = np.vstack([F[np.argsort(F[:-5000] @ w)[:20000]], F[-5000:]])
            if time.time() - last > 240 or eta < .01:
                last = time.time(); np.savez(path + '.tmp.npz', X=np.array([x for x, _ in S]), W=np.array([x for _, x in S]), F=F[np.argsort(F @ w)[:12000]].astype(np.float32), w=w, it=it); os.replace(path + '.tmp.npz', path)
                print(f'steps {n} seed {seed} round {it}: margin on all patches seen {eta:.4f}; lowest attack {min(r[3] for r in R):.4f}, finished attacks {sum(r[4] for r in R)}; {len(F)} rows; {(end - time.time()) / 60:.0f} min left', flush=True)
            if eta < .01: print('NO RULE: these terms cannot do it'); return
    print('time is up; margin', round(eta, 4))

def test():
    X, W, _ = load(os.path.join(HERE, 'sheets', 'outward_4.json')); v = disk(3)[0]; X, W = X[:v], W[:v] / np.linalg.norm(W[0]); t = Terms(3); rng = np.random.default_rng(1); w = rng.normal(size=len(t(X, W))); g = t.slope(X, W, w); r = np.linalg.norm(W, axis=1)[:, None]
    for _ in range(3): a, b = rng.normal(size=X.shape), rng.normal(size=X.shape); e = 1e-6; d = (t(X + e * a, W + e * b * r) - t(X - e * a, W - e * b * r)) @ w / (2 * e); assert abs(d - g @ np.r_[a.ravel(), b.ravel()]) < 1e-4 * (1 + abs(d)); 
    print('terms', len(w), 'derivatives agree')
    for n in (3, 4):                                                       # the pieces are disks of unit triangles in disk(n)'s order, and still move outwards
        X, W, _ = load(os.path.join(HERE, 'sheets', 'outward_5.json')); P = pieces(X, W, 6, n, 2); T = np.asarray(disk(n)[1]); M = [Duel(*q, .25).M for q in P]
        assert max(abs(np.linalg.norm(x[T[:, i]] - x[T[:, i - 1]], axis=1) - 1).max() for x, _ in P for i in range(3)) < 1e-9 and min(m.margins(*q).min() for m, q in zip(M, P)) > 0; print(n, 'steps:', len(P), 'pieces,', sum(not crosses(m, q[0]) for m, q in zip(M, P)), 'without crossing')

if __name__ == '__main__':
    if sys.argv[1] == 'cap': KAP = np.log(float(sys.argv.pop(2))); sys.argv[1] = 'fair'
    test() if sys.argv[1] == 'test' else run(int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), sys.argv[1] == 'fair')
