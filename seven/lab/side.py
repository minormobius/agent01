# Three dimensions: grow a sheet that can still be pushed to one side.
#
# An endless sheet in ordinary space must come back close to itself: large pieces lie almost flat against others. Take
# the difference of two such pieces and scale it up. What is left is a velocity U on the piece with
#     (Pj - Pi) . (Uj - Ui) = 0   on every edge       (no edge stretches, to first order)
#     n . Ui >= 0                 for every oriented face n at every corner i     (the other piece stays on one side)
# So a sheet that goes on for ever is made of patches that carry such a field. This grower keeps one, strictly positive,
# while it adds layers. Unknowns: the corners x and the velocities U together, 6 numbers a corner.
#
#   margin = least over all corners i and faces f at i of  (unit normal of f) . Ui / |Ui|
#
# A positive margin, with the seven triangles going round Ui once, also makes every star embedded: it is a graph over the
# plane across Ui. By default distant parts of the sheet MAY cross (the weaker question: if even this jams, so does the
# real one); --gap G keeps them G apart as well.
#
#   python3 side.py grow --upto 6 --seed 1 --out side/s1 [--minutes 300] [--cap 0.1] [--gap 0] [--starts 40]
#   python3 side.py check <side_N.json>
# A layer is budded with short edges and ripened to length 1 in steps (as in four.py): each step is one linear programme,
# then a Newton settle to exact lengths and an exact field. Files go to $SEVEN_DATA or tmp/, under --out.
import argparse, collections, json, os, sys, time, warnings
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
from scipy.sparse.linalg import splu
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disk import disk

ROOT = os.environ.get('SEVEN_DATA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tmp')
ROOM = .35                                                              # radians kept free at an open corner
unit = lambda a: a / np.linalg.norm(a, axis=-1, keepdims=True)

class Side:
    """the abstract sheet: faces T (all turning the same way), edges E, and the rows the programmes need"""
    def __init__(self, T, V):
        self.T = T = np.array(T); self.V = V
        self.E = E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
        self.ci = np.concatenate([T[:, 0], T[:, 1], T[:, 2]])           # corners: at ci, the face goes on to cj, ck
        self.cj = np.concatenate([T[:, 1], T[:, 2], T[:, 0]]); self.ck = np.concatenate([T[:, 2], T[:, 0], T[:, 1]])
        full = np.bincount(self.ci, minlength=V) == 7; nx = {}           # an open corner: its first and last neighbour
        nin = {(int(i), int(k)) for i, k in zip(self.ci, self.ck)}; nout = {(int(i), int(j)) for i, j in zip(self.ci, self.cj)}
        first = {i: j for i, j in nout - nin}; last = {i: k for i, k in nin - nout}
        self.open = np.array([(i, first[i], last[i]) for i in sorted(first)]).reshape(-1, 3)
    def room(self, x, U):
        """at each open corner, the angle still free round its velocity, and its gradients in the two neighbours and in U/|U|"""
        i, j, k = self.open.T; u = unit(U)[i]; a = x[j] - x[i]; b = x[k] - x[i]; ap = a - (a * u).sum(1)[:, None] * u; bp = b - (b * u).sum(1)[:, None] * u
        t = np.arctan2((np.cross(ap, bp) * u).sum(1), (ap * bp).sum(1)) % (2 * np.pi)
        ga = -np.cross(u, a) / (ap * ap).sum(1)[:, None]; gb = np.cross(u, b) / (bp * bp).sum(1)[:, None]
        tq = -(np.cross(a, ga) + np.cross(b, gb)); return 2 * np.pi - t, -ga, -gb, -np.cross(tq, u)
    def dets(self, x, U):
        a = x[self.cj] - x[self.ci]; b = x[self.ck] - x[self.ci]; n = np.cross(a, b); return a, b, n
    def margins(self, x, U):
        a, b, n = self.dets(x, U); u = U[self.ci]
        return (n * u).sum(1) / (np.linalg.norm(n, axis=1) * np.linalg.norm(u, axis=1))
    def tilts(self, x, U):
        """the margins and their Jacobian in (dx, dv): |U| may change and so may the size of a triangle, only the turns count"""
        ci, cj, ck = self.ci, self.cj, self.ck; a, b, n = self.dets(x, U); u = unit(U)[ci]; N = np.linalg.norm(n, axis=1)[:, None]; nh = n / N; now = (nh * u).sum(1); q = len(ci); k = np.repeat(np.arange(q), 3); w = u - now[:, None] * nh
        ga = np.cross(b, w) / N; gb = np.cross(w, a) / N; col = lambda v: (3 * v[:, None] + np.arange(3)).ravel(); o = 3 * self.V
        return now, sp.csr_matrix((np.concatenate([ga.ravel(), gb.ravel(), -(ga + gb).ravel(), (nh - now[:, None] * u).ravel()]), (np.concatenate([k] * 4), np.concatenate([col(cj), col(ck), col(ci), o + col(ci)]))), shape=(q, 2 * o))
    def turns(self, x, U):
        """how often the triangles at each corner go round its velocity: (full corners all once, open corners all short of once)"""
        a, b, n = self.dets(x, U); u = unit(U)[self.ci]
        pa = a - (a * u).sum(1)[:, None] * u; pb = b - (b * u).sum(1)[:, None] * u
        ang = np.arctan2((np.cross(pa, pb) * u).sum(1), (pa * pb).sum(1)); s = np.zeros(self.V); np.add.at(s, self.ci, ang)
        full = np.bincount(self.ci, minlength=self.V) == 7
        return bool((np.abs(s[full] - 2 * np.pi) < 1e-6).all()), bool((s[~full] < 2 * np.pi).all())
    def rows(self, x, U):
        """the two equations of an edge: Jacobian in (dx, dv) with dU_i = r_i dv_i, r_i = |U_i|, each row scaled to size 1"""
        E = self.E; m = len(E); r = np.linalg.norm(U, axis=1); d = x[E[:, 0]] - x[E[:, 1]]; w = U[E[:, 0]] - U[E[:, 1]]
        s = np.maximum(r[E[:, 0]], r[E[:, 1]]) * np.linalg.norm(d, axis=1); k = np.repeat(np.arange(m), 3)
        c0 = (3 * E[:, [0]] + np.arange(3)).ravel(); c1 = (3 * E[:, [1]] + np.arange(3)).ravel(); o = 3 * self.V
        ln = np.linalg.norm(d, axis=1)[:, None]; dl = (d / ln).ravel(); f = ((d * w).sum(1) / s)[:, None]; ws = (w / s[:, None] - f * d / ln ** 2).ravel()    # f d(s)/s: the scale moves too
        d0 = (d * (r[E[:, 0]] / s)[:, None]).ravel(); d1 = (d * (r[E[:, 1]] / s)[:, None]).ravel()
        big = (r[E[:, 0]] >= r[E[:, 1]])[:, None]; u = U / r[:, None]; d0 = d0 - (f * big * u[E[:, 0]]).ravel(); d1 = d1 + (f * ~big * u[E[:, 1]]).ravel()
        A = sp.csr_matrix((np.concatenate([dl, -dl, ws, -ws, d0, -d1]),
                           (np.concatenate([k, k, m + k, m + k, m + k, m + k]), np.concatenate([c0, c1, c0, c1, o + c0, o + c1]))), shape=(2 * m, 2 * o))
        return A, r, s, d, w
    def resid(self, x, U, L, q):
        """what is left to make up: lengths L, field residual q (given in the scaled units of `rows`)"""
        A, r, s, d, w = self.rows(x, U)
        return A, r, np.concatenate([L - np.linalg.norm(d, axis=1), q - (d * w).sum(1) / s])

def settle(M, x, U, L, q, its=12):
    for _ in range(its):
        A, r, b = M.resid(x, U, L, q)
        if np.abs(b).max() < 1e-13: break
        S = (A @ A.T + 1e-13 * sp.identity(A.shape[0])).tocsc()
        try: z = A.T @ splu(S).solve(b)
        except RuntimeError: return None
        if not np.isfinite(z).all() or np.abs(z).max() > .5: return None
        x = x + z[:3 * M.V].reshape(-1, 3); U = U + r[:, None] * z[3 * M.V:].reshape(-1, 3)
    return (x, U) if np.abs(M.resid(x, U, L, q)[2]).max() < 1e-10 else None

NEAR = .1                                                               # parts one step apart along the sheet need only this share of --gap:
                                                                        # they meet at a fold, and the margin already keeps every star embedded
def near(M, I):
    """which contacts join parts with an edge of the sheet between them"""
    if not hasattr(M, 'keys'): e = M.E.astype(np.int64); M.keys = np.unique(np.concatenate([e[:, 0] * M.V + e[:, 1], e[:, 1] * M.V + e[:, 0]]))
    I = I.astype(np.int64); pairs = [(0, 1), (0, 2), (0, 3)], [(0, 2), (0, 3), (1, 2), (1, 3)]
    adj = lambda a, b: np.isin(I[:, a] * M.V + I[:, b], M.keys)
    edge = adj(0, 1) & ~adj(1, 2) | ~adj(1, 3)                          # two edges, or a corner and a triangle (then 1, 2, 3 are joined)
    return adj(0, 2) | adj(0, 3) | adj(1, 2) & edge | adj(1, 3) & edge | adj(0, 1) & ~edge

def settle_kept(M, x, U, L, q, keep, its=25):
    """settle, but a margin about to fall under `keep` is held there as one more equation: on a thin new triangle the smallest repair of an edge can turn the
    face right over. (Contacts are not held: in tight places that took moves larger than the step itself.)"""
    held = np.zeros(len(M.ci), bool)
    for _ in range(its):
        A, r, b = M.resid(x, U, L, q); now, G = M.tilts(x, U)
        if np.abs(b).max() < 1e-13: break
        held &= now < keep + .02
        for again in range(6):
            h = np.where(held)[0]; K = sp.vstack([A, G[h]]).tocsr(); S = (K @ K.T + 1e-12 * sp.identity(K.shape[0])).tocsc()
            try: z = K.T @ splu(S).solve(np.concatenate([b, keep - now[h]]))
            except RuntimeError: return None
            low = (now + G @ z < keep - 1e-6) & ~held
            if not low.any(): break
            held |= low
        if not np.isfinite(z).all() or np.abs(z).max() > .5: return None
        x = x + z[:3 * M.V].reshape(-1, 3); U = U + r[:, None] * z[3 * M.V:].reshape(-1, 3)
    return (x, U) if np.abs(M.resid(x, U, L, q)[2]).max() < 1e-10 else None

def programme(M, x, U, L, q, rho, cap, gap=0.0, limit=600, wide=False):
    """one linear programme: the move (dx, dU), at most rho a coordinate, that meets the new lengths and field and leaves
    the largest margin, up to cap; or, with wide, the largest gap, the margins kept."""
    A, r, b = M.resid(x, U, L, q); o = 3 * M.V; ci, cj, ck = M.ci, M.cj, M.ck; a, bb, n = M.dets(x, U); u = U[ci] / r[ci][:, None]
    N = np.linalg.norm(n, axis=1); now = (n * u).sum(1) / N; q3 = len(ci); k = np.repeat(np.arange(q3), 3); col = lambda v: (3 * v[:, None] + np.arange(3)).ravel()
    ga = np.cross(bb, u) / N[:, None]; gb = np.cross(u, a) / N[:, None]; gu = n / N[:, None]
    gu = gu - now[:, None] * u                                          # |U| may change: only the turn of U counts
    nh = n / N[:, None]; fa = np.cross(bb, nh) / N[:, None] * now[:, None]; fb = np.cross(nh, a) / N[:, None] * now[:, None]
    ga = ga - fa; gb = gb - fb                                          # the same for the size of the triangle
    G = sp.csr_matrix((-np.concatenate([ga.ravel(), gb.ravel(), -(ga + gb).ravel(), gu.ravel()]),
                       (np.concatenate([k] * 4), np.concatenate([col(cj), col(ck), col(ci), o + col(ci)]))), shape=(q3, 2 * o))
    ub = [sp.hstack([G, sp.csr_matrix(np.full((q3, 1), 0. if wide else 1.))])]; rhs = [now - np.minimum(.95 * now.min(), .5 * cap) if wide else now]
    if len(M.open):                                                     # an open corner must keep room for its last triangles
        t, g1, g2, g3 = M.room(x, U); i, j, k3 = M.open.T; m = len(t); kk = np.repeat(np.arange(m), 3); f = np.minimum(t - ROOM, .5 * t)
        ub.append(sp.csr_matrix((-np.concatenate([g1.ravel(), g2.ravel(), -(g1 + g2).ravel(), g3.ravel()]),
                                 (np.concatenate([kk] * 4), np.concatenate([col(j), col(k3), col(i), o + col(i)]))), shape=(m, 2 * o + 1))); rhs.append(np.maximum(f, 0))
    if gap:
        from geom import Mesh
        if not hasattr(M, 'mesh'): M.mesh = Mesh(M.T, M.V)
        I, W, dist, g = M.mesh.contacts(x, gap + 2 * np.sqrt(3) * rho); c = len(dist); share = np.where(near(M, I), NEAR, 1.) if c else 1.
        if c:
            nr = g / dist[:, None]; kk = np.repeat(np.arange(c), 12); cc = (3 * I[:, :, None] + np.arange(3)).reshape(c, 12).ravel()
            J = sp.csr_matrix((-(W[:, :, None] * nr[:, None, :]).reshape(c, 12).ravel(), (kk, cc)), shape=(c, 2 * o))
            ub.append(sp.hstack([J, sp.csr_matrix((share if wide else np.zeros(c))[:, None])])); rhs.append(dist if wide else dist - np.minimum(gap * share, dist * .95))
    c = np.zeros(2 * o + 1); c[-1] = -1
    bounds = np.column_stack([np.full(2 * o + 1, -rho), np.full(2 * o + 1, rho)]); bounds[-1] = [-1, 1.1 * gap if wide else cap]
    ln = np.linalg.norm(x[M.E[:, 0]] - x[M.E[:, 1]], axis=1); sh = np.full(M.V, 9.); np.minimum.at(sh, M.E[:, 0], ln); np.minimum.at(sh, M.E[:, 1], ln)
    rx = np.repeat(np.minimum(rho, .4 * sh), 3); bounds[:o, 0] = -rx; bounds[:o, 1] = rx      # a corner moves less than its shortest edge
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')
        for tol in (1e-5, 1e-7, 0):                                      # the last with the solver's own settings
            s = linprog(c, A_ub=sp.vstack(ub).tocsr(), b_ub=np.concatenate(rhs), A_eq=sp.hstack([A, sp.csr_matrix((A.shape[0], 1))]).tocsr(), b_eq=b, bounds=bounds,
                        method='highs-ipm', options=dict(time_limit=limit, run_crossover='off', ipm_optimality_tolerance=tol, optimality_tolerance=tol) if tol else dict(time_limit=limit))
            if s.x is not None or s.status in (1, 2): break
    if s.x is None or s.status not in (0, 1): return None, 'no programme (status %s)' % s.status
    z = s.x[:-1]; return (x + z[:o].reshape(-1, 3), U + r[:, None] * z[o:].reshape(-1, 3)), s.x[-1]

def gap_of(M, x, reach=.5, plain=False):
    """the least distance between parts that share no corner; unless plain, parts one step apart count 1/NEAR times"""
    from geom import Mesh
    if not hasattr(M, 'mesh'): M.mesh = Mesh(M.T, M.V)
    I, W, d, g = M.mesh.contacts(x, reach)
    if len(d) and not plain: d = d / np.where(near(M, I), NEAR, 1.)
    return float(d.min()) if len(d) else reach

def step(M, x, U, L, q, rho, cap, need, gap=0.0, wide=False):
    """one programme, settled and tested. Where the plain settle spoils a margin or the clearance, settle again with those held"""
    y, m = programme(M, x, U, L, q, rho, cap, gap, wide=wide); why = m
    if y is None: return None, m
    g0 = gap_of(M, x) if gap else 0; least = (1.01 if wide else .85) * min(gap, g0)
    for kept in (False, True):
        if kept and not wide: least *= .6                               # a little clearance may go: `grow` wins it back after each move
        z = settle_kept(M, *y, L, q, min(1.1 * need, max(1.02 * need, .9 * M.margins(*y).min()))) if kept else settle(M, *y, L, q); why = 'does not settle'
        if z is None: continue
        mm = M.margins(*z).min(); t = M.turns(*z); g1 = gap_of(M, z[0]) if gap else 0
        if mm < need: why = 'margin %.1e under %.1e' % (mm, need)
        elif not all(t): why = 'a corner goes round twice'
        elif gap and g1 < least: why = 'gap %.1e after %.1e' % (g1, g0)
        elif gap and M.mesh.crossings(z[0]): why = 'a crossing'
        else: return z, mm
    return None, why

def bud(x, U, L, eps):
    """one more layer, small: a new corner just outside every rim edge, the rest fanned round each rim corner"""
    V0 = len(x); V, T, ring = disk(L + 1); X = np.zeros((V, 3)); W = np.zeros((V, 3)); X[:V0] = x; W[:V0] = U
    T = np.array(T); T0 = [tuple(t) for t in disk(L)[1]]; assert [tuple(t) for t in T[:len(T0)]] == T0
    nxt = {}                                                            # the fan of new faces round each old corner
    for t in T[len(T0):].tolist():
        for j in range(3): nxt[(t[j], t[(j + 1) % 3])] = t[(j + 2) % 3]
    old = {}
    for t in T0:
        for j in range(3): old[(t[j], t[(j + 1) % 3])] = t[(j + 2) % 3]
    rim = [(a, b) for (a, b) in old if (b, a) not in old]; u = unit(U); done = set()
    pre = Side(T0, V0); free = dict(zip(pre.open[:, 0].tolist(), pre.room(x, U)[0].tolist())); wide = lambda v, d: np.linalg.norm(d - (d @ u[v]) * u[v])
    for a, b in rim:                                                    # face a,b,c lies inside; the new one is b,a,new
        p = nxt[(b, a)]; e = unit(x[b] - x[a]); pa = unit(u[a] - (u[a] @ e) * e); pb = unit(u[b] - (u[b] @ e) * e); w = unit(pa + pb); out = np.cross(e, w); 
        X[p] = (x[a] + x[b]) / 2 + min(eps, *(.1 * free[v] * wide(v, x[b] - x[a]) for v in (a, b))) * unit(out)     # small where little room is left
        c = unit(X[p] - x[a]), unit(X[p] - x[b]); w = (U[a] + U[b]) / 2; C = np.array(c)
        W[p] = w + np.linalg.lstsq(C, np.array([c[0] @ (U[a] - w), c[1] @ (U[b] - w)]), rcond=None)[0]; done.add(p)
    back = {a: b for a, b in rim}; fwd = {b: a for a, b in rim}
    for v in back:                                                      # round v the new faces run from the edge to back[v] ... to fwd[v]
        f1 = nxt[(back[v], v)]; f2 = nxt[(v, fwd[v])]; ch = [f2]        # walk the fan from f2 to f1
        while ch[-1] != f1: ch.append(nxt[(v, ch[-1])])
        w = u[v]; pr = lambda y: (y - x[v]) - ((y - x[v]) @ w) * w; e1 = unit(pr(X[f2])); e2 = np.cross(w, e1); z = pr(X[f1])
        ang = np.arctan2(z @ e2, z @ e1) % (2 * np.pi)
        for k, p in enumerate(ch[1:-1], 1): t = ang * k / (len(ch) - 1); X[p] = x[v] + eps * (np.cos(t) * e1 + np.sin(t) * e2); W[p] = U[v]; done.add(p)
    assert len(done) == V - V0; M = Side(T, V)
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n = unit(n); at = {}
    for f, t in enumerate(T.tolist()):
        for v in t: at.setdefault(v, []).append(f)
    for a, b in rim:                                                    # a tip whose velocity faces the wrong way: add speed along the normal of its
        p = nxt[(b, a)]; N = n[at[p]]; g = lambda y: (N @ unit(y)).min()                   # first face, which leaves its two equations exact
        if g(W[p]) > .05: continue
        e = unit(np.cross(X[p] - x[a], X[p] - x[b])); e = e * np.sign(e @ N.sum(0)); z = max(np.linalg.norm(U[a]), np.linalg.norm(U[b]))
        ys = [W[p] + k * z * e for k in np.geomspace(1e-3, 30, 60)]; m = np.array([g(y) for y in ys]); W[p] = ys[int(np.argmax(m >= .5 * m.max()))]     # no faster than it need be
        if m.max() < .05:                                               # none will do: the best way to face, its equations met while the layer grows
            w = unit(N.sum(0))
            for k in range(400): w = unit(w + N[np.argmin(N @ w)] / (k + 2))
            if g(w) > m.max(): W[p] = w * z
    return M, X, W

def grown(M, L0, t):
    """the lengths when a layer that began at L0 is t grown. Spokes, the heights of the tips over their edges and the whole new angle at each old corner grow
    in proportion, and lengths follow. Asked for lengths alone, a low tip would jump (over a unit edge its sides grow with the square of its height), and a
    corner could be led through flat, where seven angles make 360 degrees and no small move changes their sum"""
    if not hasattr(M, 'plan'):
        V0 = min(disk(k)[0] for k in range(1, 12) if disk(k + 1)[0] == M.V) if M.V > 8 else 0
        at = {(a, b): i for i, (a, b) in enumerate(np.sort(M.E, 1).tolist())}; e = lambda a, b: at[min(a, b), max(a, b)]; tip = []; fan = []
        for f in M.T.tolist():
            new = [v for v in f if v >= V0]; old = [v for v in f if v < V0]
            if len(new) == 1: tip += [(e(new[0], v), v) for v in old]
            if len(new) == 2: fan.append((e(*new), e(old[0], new[0]), e(old[0], new[1]), old[0]))
        M.plan = np.array(sorted(tip), int).reshape(-1, 2), np.array(fan, int).reshape(-1, 4)
    (tip, tv), (c, a, b, fv) = (p.T for p in M.plan); mix = lambda y, z: y ** (1 - t) * z ** t; at = lambda v, y: np.bincount(v, y, M.V)
    L = L0 ** (1 - t); h0 = np.sqrt(np.maximum(L0[tip] ** 2 - .25, 1e-20)); h = mix(h0, .75 ** .5); L[tip] = np.sqrt(.25 + h * h)
    th = np.arccos(np.clip((L0[a] ** 2 + L0[b] ** 2 - L0[c] ** 2) / (2 * L0[a] * L0[b]), -1, 1)); own = mix(th, np.pi / 3); n = at(tv, 1. + 0 * h) + at(fv, 1. + 0 * th)
    all_ = mix(np.maximum(at(tv, np.arctan(2 * h0)) + at(fv, th), 1e-9), n * np.pi / 3); left = np.maximum(all_ - at(tv, np.arctan(2 * h)), .5 * at(fv, own))
    th = np.minimum(own * (left / np.maximum(at(fv, own), 1e-9))[fv], np.maximum(th, 3.1))
    L[c] = np.sqrt((L[a] - L[b]) ** 2 + 4 * L[a] * L[b] * np.sin(th / 2) ** 2); return L

def mend(M, x, U, a):
    """a fresh bud with a corner on the wrong side: move the small new corners until every margin is positive"""
    A, r, s, d, w = M.rows(x, U); L = np.linalg.norm(d, axis=1); rho = .03; g = M.margins(x, U).min()
    for _ in range(40):
        A, r, s, d, w = M.rows(x, U); q = (d * w).sum(1) / s            # only the lengths are held: the field is mended while the layer grows
        y, m = programme(M, x, U, L, q, rho, .3 * a.cap, a.gap)
        p = y; y = p and settle(M, *p, L, q); m = M.margins(*y).min() if y else -9
        if p and m <= g + 1e-6: y = settle_kept(M, *p, L, q, M.margins(*p).min() - 1e-3); m = M.margins(*y).min() if y else -9
        if m <= g + 1e-6:
            rho /= 2
            if rho < 1e-3: break
            continue
        x, U = y; g = m; rho = min(rho * 1.3, .1)
        if g > .2 * a.cap: break
    return x, U, g

def save(path, M, x, U, extra=None):
    json.dump(dict(P=x.tolist(), T=M.T.tolist(), U=unit(U).tolist(), logU=np.log(np.linalg.norm(U, axis=1)).tolist(), **(extra or {})), open(path, 'w'))

def star(rng):
    """a random corner of seven unit triangles, going once round a velocity"""
    M = Side(disk(1)[1], 8); one = np.ones(len(M.E)); nil = np.zeros(len(M.E))
    while True:
        t = np.arange(7) * 2 * np.pi / 7; x = np.vstack([np.zeros(3), np.column_stack([np.cos(t), np.sin(t), rng.normal(size=7) * .8])]); x[1:] = unit(x[1:])
        U = np.tile([0, 0, 1.], (8, 1)); L = np.linalg.norm(x[M.E[:, 0]] - x[M.E[:, 1]], axis=1)
        for tau in np.linspace(0, 1, 26)[1:]:
            y, m = step(M, x, U, L + tau * (1 - L), nil, .15, .3, 1e-3)
            if y is None: break
            x, U = y
        else: return M, x, U

def grow(a):
    out = os.path.join(ROOT, a.out); os.makedirs(out, exist_ok=True); end = time.time() + 60 * a.minutes; ck = os.path.join(out, 'side.npz')
    status = lambda **k: json.dump(k, open(os.path.join(out, 'status.json'), 'w')); t0 = time.time(); say = lambda *s: print(*s, flush=True)
    rng = np.random.default_rng(a.seed); tau = 0.0; h = .05; moves = 0; tried = 0; loose = 0; far = 8.
    if os.path.exists(ck):
        z = np.load(ck); L, x, U, tau, h, moves, tried = int(z['L']), z['x'], z['U'], float(z['tau']), float(z['h']), int(z['moves']), int(z['tried']); L0, q0 = z['L0'], z['q0']; n = L + 1 if tau < 1 else L
        M = Side(*disk(n)[1::-1]) ; say(f'resuming at layer {n}, {tau:.4f} grown, after {moves} moves')
        if tau < 1 and str(z.get('by')) != 'angles':                             # saved when edges grew on another schedule: start the rest of the layer afresh
            A, r, s, d, w = M.rows(x, U); L0 = np.linalg.norm(d, axis=1); q0 = (d * w).sum(1) / s; tau = 0.0; h = .02
    else:
        M, x, U = star(rng); L = 1; tau = 1.0; say(f'a random corner, margin {M.margins(x, U).min():.3f}'); L0 = q0 = np.zeros(0)
    while time.time() < end:
        one = np.ones(len(M.E)); nil = np.zeros(len(M.E))
        if tau >= 1:                                                    # a finished layer: widen, keep, bud the next
            best = M.margins(x, U).min(); rho = .1
            for _ in range(a.widen):
                if best >= .98 * a.cap or time.time() > end: break
                y, m = step(M, x, U, one, nil, rho, a.cap, best, a.gap)
                if y and a.gap and gap_of(M, y[0]) < min(.9 * a.gap, gap_of(M, x)): y = None   # room to one side is not worth the clearance
                if y is None or m < best * 1.003:
                    rho /= 3
                    if rho < 2e-3: break
                if y is not None: x, U = y; best = max(best, m)
            n = int(np.searchsorted([disk(k)[0] for k in range(1, 12)], M.V)) + 1; r = np.log10(np.linalg.norm(U, axis=1))
            say(f'LAYERS {n}: {len(M.T)} triangles, margin {best:.3e}, gap {gap_of(M, x):.3f} (all parts {gap_of(M, x, plain=True):.4f}), |U| over 10^{r.max() - r.min():.1f}, centre 10^{r[0] - r.max():.1f} of the largest, {moves} moves ({time.time() - t0:.0f}s)')
            save(os.path.join(out, f'side_{n}.json'), M, x, U, dict(layers=n, margin=best)); status(state='grown', layers=n, margin=best, moves=moves, seed=a.seed)
            if n >= a.upto: return
            for eps in ((.1, .05, .02, .01, .2) if not a.gap else (.05, .03, .02, .01, .005)):
                M1, x1, U1 = bud(x, U, n, eps); mm = M1.margins(x1, U1).min()
                gap_of(M1, x1)                                                  # sets up the contact search
                if a.gap and M1.mesh.crossings(x1): continue                # lower tips instead: mending is slow and does not undo a crossing
                if mm <= .1 * a.cap: x1, U1, mm = mend(M1, x1, U1, a)
                if mm > 0 and all(M1.turns(x1, U1)) and (not a.gap or (gap_of(M1, x1) > 1e-4 and not M1.mesh.crossings(x1))): break
            else: say(f'  cannot bud layer {n + 1}: margin {mm:.1e}, turns {M1.turns(x1, U1)}'); status(state='no bud', layers=n, margin=best); return
            M, x, U, L = M1, x1, U1, n; A, r, s, d, w = M.rows(x, U); L0 = np.linalg.norm(d, axis=1); q0 = (d * w).sum(1) / s; tau = 0.0; h = .02; tried = 0
            say(f'  budded layer {n + 1} at {eps}, margin {mm:.1e}')
        g = M.margins(x, U).min(); t1 = min(1.0, tau + h); need = min(.6 * g, .5 * a.cap)
        y, m = step(M, x, U, grown(M, L0, t1), (1 - t1) * q0, min(.25, max(.001, far * h)), a.cap, need, a.gap); moves += 1
        if y is None and str(m).startswith('no programme') and far < 200 and far * h < .25:
            far *= 3; continue                                          # no move this short makes the step: let corners go further before asking for less
        if y is None:
            tried += 1; h /= 2
            if a.loud: say(f'  move {moves} failed at {tau:.4f}, step {2 * h:.1e}: {m}')
            if h < a.least and loose < 4 and time.time() < end:         # stuck: use the freedom left at this size, then try again
                loose += 1; h = .01; g0 = g; Lh, qh = grown(M, L0, tau), (1 - tau) * q0
                for rho in (.1, .05, .02, .02, .005, .005, .002):
                    for wide in (False, True) if a.gap else (False,):
                        z, _ = step(M, x, U, Lh, qh, rho, 2 * a.cap, (.4 if wide else .98) * M.margins(x, U).min(), a.gap, wide=wide)
                        if z: x, U = z
                say(f'  stuck at {tau:.4f}, margin {g0:.2e} (last: {m}); loosened to {M.margins(x, U).min():.2e}'); continue
            if h < a.least:
                say(f'JAMMED on layer {L + 1} at {tau:.4f}: margin {g:.2e}; last: {m} ({time.time() - t0:.0f}s)'); status(state='jammed', layers=L, grown=tau, margin=g, moves=moves, seed=a.seed, why=str(m)); return
        else:
            x, U = y; tau = t1; h = min(h * 1.4, .1); loose = 0; far = max(8., far * .8)
            for rho in (.05, .015) if a.gap else ():                    # keep the sheet apart: one programme for the gap when it is under target
                if gap_of(M, x) >= .95 * a.gap: break
                z, _ = step(M, x, U, grown(M, L0, tau), (1 - tau) * q0, rho, a.cap, .4 * min(a.cap, m), a.gap, wide=True)
                if z: x, U = z; break
            for k in range(4):                                          # little room to one side left: win some back at this size before growing on
                g = M.margins(x, U).min()
                if g > .3 * a.cap: break
                best = None
                for rho in (.05, .015, .005):
                    z, mm = step(M, x, U, grown(M, L0, tau), (1 - tau) * q0, rho, a.cap, 1.1 * g, a.gap)
                    if z: best = z; break
                if not best: break
                x, U = best; m = mm
            if a.loud or moves % 10 == 0: say(f'  move {moves} layer {L + 1} grown {tau:.4f} margin {m:.2e}{f" gap {gap_of(M, x):.3f}" if a.gap else ""} step {h:.1e} ({time.time() - t0:.0f}s)')
        np.savez(ck, by='angles', x=x, U=U, tau=tau, h=h, moves=moves, tried=tried, L0=L0, q0=q0, L=L if tau < 1 else L + 1)
        status(state='running', layers=L, grown=tau, margin=float(M.margins(x, U).min()), moves=moves, seed=a.seed)
    say(f'out of time on layer {L + 1} at {tau:.4f}')

def check(path):
    m = json.load(open(path)); x = np.array(m['P']); U = np.array(m['U']) * np.exp(np.array(m['logU']))[:, None]; M = Side(m['T'], len(x)); E = M.E
    n = next(k for k in range(1, 12) if disk(k)[0] == len(x)); d = x[E[:, 0]] - x[E[:, 1]]; w = U[E[:, 0]] - U[E[:, 1]]; r = np.linalg.norm(U, axis=1)
    from geom import Mesh
    print(f'{path}: {n} layers in R^3, the abstract sheet matches: {sorted(map(tuple, m["T"])) == sorted(map(tuple, disk(n)[1]))}; {len(M.T)} triangles; edges {np.abs(np.linalg.norm(d, axis=1) - 1).max():.1e}; '
          f'field {np.abs((d * w).sum(1) / np.maximum(r[E[:, 0]], r[E[:, 1]])).max():.1e}; least margin {M.margins(x, U).min():.3e}; once round: {M.turns(x, U)}; crossings {Mesh(M.T, M.V).crossings(x)}; gap {gap_of(M, x, plain=True):.4f}, or {gap_of(M, x):.4f} counting parts one step apart 1/{NEAR} times')

if __name__ == '__main__':
    p = argparse.ArgumentParser(); s = p.add_subparsers(dest='do', required=True); g = s.add_parser('grow'); c = s.add_parser('check'); c.add_argument('path')
    for k, v in dict(upto=6, seed=1, widen=30, starts=40).items(): g.add_argument('--' + k, type=int, default=v)
    for k, v in dict(minutes=300., cap=.1, gap=0., least=1e-4).items(): g.add_argument('--' + k, type=float, default=v)
    g.add_argument('--out', default='side/s'); g.add_argument('--loud', action='store_true'); a = p.parse_args()
    if a.do == 'check': check(a.path); sys.exit()
    out, seed, end = a.out, a.seed, time.time() + 60 * a.minutes
    for k in range(a.starts):                                           # a start that jams is left as it is and a new one begun
        a.out, a.seed, a.minutes = f'{out}-{k}', seed + 1000 * k, (end - time.time()) / 60; st = os.path.join(ROOT, a.out, 'status.json')
        if os.path.exists(st) and json.load(open(st))['state'] in ('jammed', 'no bud'): continue
        if a.minutes < .02: break
        print(f'start {k}, seed {a.seed}', flush=True); grow(a)
        if json.load(open(st))['state'] not in ('jammed', 'no bud'): break
