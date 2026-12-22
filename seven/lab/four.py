# Seven around in four dimensions: the grower of finish.py, with the contact model that four dimensions needs.
#
# What changes from three dimensions:
#   - Two triangles that share no corner can come closest with the inside of an edge of one against the
#     inside of the other (a line and a plane in R^4 are skew).  So contacts are corner-triangle, edge-edge
#     and edge-triangle.  An edge reaching a triangle is also how a crossing starts, so keeping all three
#     distances positive along a path keeps the sheet one-to-one.
#   - A crossing is one point where the insides of two triangles meet.  It is tested for after every move
#     (crossings()), since a move could jump over the moment an edge touches.
#   - A sheet lying in a hyperplane gains nothing from the fourth direction to first order, so `lift` pushes
#     the corners off it by a random amount before widening.
#
#   python3 four.py lift <sheet.json> [--amp A] [--seed S] [--moves K] [--out DIR] [--minutes M]
#       take a sheet (3 or 4 coordinates), add a fourth, and widen the smallest gap at unit lengths.
#       Writes DIR/wide4.json; DIR/lift.npz is the checkpoint and a second call resumes from it.
#   python3 four.py grow <sheet.json> <n> [--out DIR] [--minutes M] [--bud LAM] [--dmax D] [--frac F]
#                        [--opens K] [--widen MOVES] [--upto N]
#       grow layer n+1 on an n-layer sheet in R^4 by finish.py's method from the buds on, then widen; with
#       --upto N go on, layer after layer, to N layers.  Writes DIR/wide4_<k>.json for each layer finished
#       (DIR/grown4_<k>.json while it is still being widened); DIR/grow4_<k>.npz is the checkpoint and a second
#       call resumes.
#       A sheet in R^3 is lifted first (--amp, --seed, --moves as for lift).  --cap G: do not try to open gaps
#       beyond G.  Far cheaper, since at a gap of 0.8 every corner's own fan is a contact; the reported gap is then
#       a floor (it is measured out to 1.2 at the end of each layer all the same).  --slack S: with a cap, widen
#       between steps only when the gap is under S times the cap (default 1: whenever it is under the cap).
#       A second call goes on with the step and the room the first stopped at (they are in the checkpoint);
#       --dt0 and --rho0 give them for a checkpoint written before that.  A move that fails says why.
#       --lp-minutes M: how long one linear programme may take (default 30); see ripen() for what happens when one
#       runs out.  --lp-tol T: solve each programme only to an optimality gap of T and without crossover (1e-4 is
#       about ten times faster at 9 layers; every move is still settled and tested exactly as before).
import numpy as np, sys, json, time, os, argparse, warnings
import scipy.sparse as sp
from scipy.sparse.linalg import lsqr
from scipy.optimize import linprog, OptimizeWarning
from scipy.spatial import cKDTree
from geom import Mesh, pt_tri, seg_seg
from disk import disk
from grow import bud

WHY = ['']             # why the last move failed, for the log
LATE = [False]         # ... and whether that was the programme running out of time, which says nothing about the sheet
LPMIN = [30.0]         # minutes a programme may take (--lp-minutes)
LPTOL = [0.0]          # --lp-tol: stop the programme at this optimality gap and skip its crossover (0: the solver's defaults)
REACH = 1.0          # contacts further apart than this are not looked at; gaps in R^4 pass the 0.69 that R^3 never needed

class MeshD(Mesh):
    """the mesh in R^D, D >= 4: contacts carry five corners (the fifth unused, weight 0, for the 3D kinds)"""
    def contacts(self, x, reach):
        """every pair of parts sharing no corner and closer than reach: corner-triangle, edge-edge, and the inside
        of an edge against the inside of a triangle.  Rows of 5 corners and 5 weights, distance = |sum w_k x_k|.
        Done in slices, so memory follows the contacts found, not the candidates tried."""
        T = self.T; E = self.E; out = [[], [], [], [], []]
        cen = x[T].mean(1); mid = (x[E[:, 0]] + x[E[:, 1]]) / 2; tc = cKDTree(cen); tm = cKDTree(mid)
        def emit(I, W, ends=None):
            g = (x[I] * W[:, :, None]).sum(1); d = np.linalg.norm(g, axis=1); k = d < reach
            for o, v in zip(out, (I[k], W[k], d[k], g[k], (ends if ends is not None else np.zeros(len(I), bool))[k])): o.append(v)
        def pairs(tree, pts, ids, r):
            pr = tree.query_ball_point(pts, r); n = [len(p) for p in pr]
            return np.repeat(ids, n), np.fromiter((j for p in pr for j in p), int, sum(n))
        for c in range(0, self.V, 4000):                                 # corner against triangle
            vi, ti = pairs(tc, x[c:c + 4000], np.arange(c, min(self.V, c + 4000)), reach + 0.5774)
            k = (T[ti] != vi[:, None]).all(1); vi = vi[k]; ti = ti[k]
            w = pt_tri(x[vi], x[T[ti, 0]], x[T[ti, 1]], x[T[ti, 2]])
            emit(np.column_stack([vi, T[ti], vi]), np.column_stack([np.ones(len(vi)), -w, np.zeros(len(vi))]))
        for c in range(0, len(E), 4000):                                 # edge against edge
            ei, ej = pairs(tm, mid[c:c + 4000], np.arange(c, min(len(E), c + 4000)), reach + 1.0)
            k = ej > ei; e1 = E[ei[k]]; e2 = E[ej[k]]
            k = (e1[:, 0] != e2[:, 0]) & (e1[:, 0] != e2[:, 1]) & (e1[:, 1] != e2[:, 0]) & (e1[:, 1] != e2[:, 1]); e1 = e1[k]; e2 = e2[k]
            p, t = seg_seg(x[e1[:, 0]], x[e1[:, 1]], x[e2[:, 0]], x[e2[:, 1]])
            W = np.column_stack([1 - p, p, -(1 - t), -t, np.zeros(len(p))])
            emit(np.column_stack([e1, e2, e1[:, 0]]), W, (np.abs(W[:, :4]) < 1e-9).any(1))
        for c in range(0, len(E), 4000):                                 # inside of an edge against inside of a triangle
            ei, ti = pairs(tc, mid[c:c + 4000], np.arange(c, min(len(E), c + 4000)), reach + 0.5 + 0.5774)
            k = (T[ti] != E[ei, 0][:, None]).all(1) & (T[ti] != E[ei, 1][:, None]).all(1); ei = ei[k]; ti = ti[k]
            p = x[E[ei, 0]]; dv = x[E[ei, 1]] - p; a = x[T[ti, 0]]; e1 = x[T[ti, 1]] - a; e2 = x[T[ti, 2]] - a
            B = np.stack([dv, -e1, -e2], 2); G = np.einsum('nij,nik->njk', B, B); rhs = np.einsum('nij,ni->nj', B, a - p)
            ok = np.linalg.det(G) > 1e-12; G[~ok] = np.eye(3)
            z = np.linalg.solve(G, rhs[:, :, None])[:, :, 0]; u, v, w = z.T
            k = ok & (u > 0) & (u < 1) & (v > 0) & (w > 0) & (v + w < 1); ei = ei[k]; ti = ti[k]; u = u[k]; v = v[k]; w = w[k]
            emit(np.column_stack([E[ei], T[ti]]), np.column_stack([1 - u, u, -(1 - v - w), -v, -w]))
        I, W, d, g, ends = (np.concatenate(o) for o in out); self.ends = ends
        return I, W, d, g
    def crossings(self, x):
        """pairs of triangles sharing no corner whose insides meet in a point (D = 4).  A block of triangles at a
        time: a thin stack of many sheets has hundreds of candidates for each triangle"""
        T = self.T; cen = x[T].mean(1); tree = cKDTree(cen); hits = 0; e = -1e-12; step = 1500
        for lo in range(0, len(T), step):
            nb = tree.query_ball_point(cen[lo:lo + step], 2 * 0.5774 + 1e-9)
            I = np.repeat(np.arange(lo, lo + len(nb)), [len(v) for v in nb]); Jn = np.concatenate([np.asarray(v, dtype=np.int64) for v in nb])
            k = Jn > I; A = T[I[k]]; B = T[Jn[k]]
            keep = (A[:, :, None] != B[:, None, :]).all((1, 2)); A = A[keep]; B = B[keep]
            if not len(A): continue
            a = x[A[:, 0]]; b = x[B[:, 0]]
            Mx = np.stack([x[A[:, 1]] - a, x[A[:, 2]] - a, -(x[B[:, 1]] - b), -(x[B[:, 2]] - b)], 2)
            ok = np.abs(np.linalg.det(Mx)) > 1e-12; Mx[~ok] = np.eye(x.shape[1])
            z = np.linalg.solve(Mx, (b - a)[:, :, None])[:, :, 0]
            hits += int((ok & (z[:, 0] >= e) & (z[:, 1] >= e) & (z[:, 0] + z[:, 1] <= 1 - e) & (z[:, 2] >= e) & (z[:, 3] >= e) & (z[:, 2] + z[:, 3] <= 1 - e)).sum())
        return hits

def gap_of(M, x, guess=0.0, top=1.2):
    """the smallest gap, looked for no further out than it has to be (and never beyond `top`, which it returns
    if nothing is closer)"""
    r = min(top, guess + 0.25)
    while True:
        g = M.gap(x, r)
        if g < r or r >= top: return min(g, top)
        r = min(top, r + 0.3)

def rigid(M, x, L):
    E = M.E; D = x.shape[1]; nE = len(E)
    d = x[E[:, 0]] - x[E[:, 1]]; r = ((d * d).sum(1) - L * L) / 2
    rows = np.repeat(np.arange(nE), 2 * D); cols = np.concatenate([D * E[:, [0]] + np.arange(D), D * E[:, [1]] + np.arange(D)], 1).ravel()
    return sp.csr_matrix((np.concatenate([d, -d], 1).ravel(), (rows, cols)), shape=(nE, D * M.V)), r

def settle(M, x, L, its=8):
    """Newton on the lengths alone, towards the lengths L (least-norm corrections)"""
    for _ in range(its):
        R, r = rigid(M, x, L)
        if np.abs(r).max() < 1e-14: break
        x = x + lsqr(R, -r, atol=1e-15, btol=1e-15, iter_lim=20000)[0].reshape(x.shape)
    return x

def lp_open(M, x, L, rho, reach, cap=None):
    """one linearised move that keeps the lengths L to first order and widens the smallest gap (no further than
    `cap`, if given: contacts that cannot come down to it in one move are then left out, which is most of them)"""
    V = M.V; D = x.shape[1]; R, r = rigid(M, x, L)
    I, W, dist, g = M.contacts(x, reach); ends = M.ends
    nC = len(dist)
    if not nC: return None, 0
    room = np.full(V, reach); np.minimum.at(room, I.ravel(), np.repeat(dist, 5))
    box = np.minimum(rho * room, min(0.03, reach / 4))
    lmin = np.full(V, np.inf); np.minimum.at(lmin, M.E.ravel(), np.repeat(L, 2)); box = np.minimum(box, 0.15 * lmin)
    swing = D ** .5 * (np.abs(W) * box[I]).sum(1); tmax = (dist + swing).min()
    keep = (~ends) & (dist <= 3 * room[I].min(1)) & (dist - swing <= (tmax if cap is None else min(tmax, cap)))
    if not keep.any(): keep[np.argmin(dist)] = True
    I = I[keep]; W = W[keep]; dist = dist[keep]; g = g[keep]; nC = len(dist)
    nrm = g / dist[:, None]
    rows = np.repeat(np.arange(nC), 5 * D); cols = (D * I[:, :, None] + np.arange(D)).reshape(nC, 5 * D).ravel()
    J = sp.csr_matrix(((W[:, :, None] * nrm[:, None, :]).reshape(nC, 5 * D).ravel(), (rows, cols)), shape=(nC, D * V))
    # The programme only proposes a move: step() settles the lengths exactly and tests the gap and for crossings afterwards.
    # So it need not be solved to the solver's default 1e-7, nor pushed to a vertex.  At 9 layers the interior-point
    # method is within 1e-5 after 3 minutes and then spends 15 more getting to 1e-7 and far longer in crossover.
    opts = dict(time_limit=60 * LPMIN[0])
    if LPTOL[0]: opts.update(run_crossover='off', ipm_optimality_tolerance=LPTOL[0], optimality_tolerance=LPTOL[0])
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', OptimizeWarning)          # "unrecognized options ... passed to HiGHS verbatim"
        res = linprog(np.concatenate([np.zeros(D * V), [-1.0]]), A_ub=sp.hstack([-J, sp.csr_matrix(np.ones((nC, 1)))]).tocsr(), b_ub=dist,
                      A_eq=sp.hstack([R, sp.csr_matrix((len(r), 1))]).tocsr(), b_eq=-r,
                      bounds=[(-b, b) for b in np.repeat(box, D)] + [(None, cap)], method='highs-ipm', options=opts)
    LATE[0] = res.status == 1
    if res.status != 0: WHY[0] = (f'the programme ran out of its {LPMIN[0]:g} minutes' if LATE[0] else f'no programme (status {res.status})') + f', {nC} contacts'; return None, nC
    return res.x[:D * V].reshape(V, D), nC

def push(M, y, L, cap):
    """the cheap move, when gaps need not open beyond `cap`: Newton towards the lengths L while lifting every
    contact below `cap` by half its distance.  Least squares, no linear programme."""
    D = y.shape[1]; R, r = rigid(M, y, L)
    I, W, dist, g = M.contacts(y, cap); k = ~M.ends; I = I[k]; W = W[k]; dist = dist[k]; g = g[k]; nC = len(dist)
    if nC:
        nrm = g / dist[:, None]; rows = np.repeat(np.arange(nC), 5 * D); cols = (D * I[:, :, None] + np.arange(D)).reshape(nC, 5 * D).ravel()
        J = sp.csr_matrix(((W[:, :, None] * nrm[:, None, :]).reshape(nC, 5 * D).ravel(), (rows, cols)), shape=(nC, D * M.V))
        R = sp.vstack([R, J]).tocsr(); r = np.concatenate([r, -np.minimum(cap - dist, 0.5 * dist + 1e-4)])
    s = lsqr(R, -r, atol=1e-10, btol=1e-10, iter_lim=5000)[0].reshape(y.shape)
    return s * min(1.0, 0.05 / max(np.abs(s).max(), 1e-12)), nC

def step(M, y, L, rho, g, need, cap=None, how='lp'):
    """one move at lengths L with its Newton correction; the longest fraction of it that crosses nothing, has the
    lengths right and keeps `need` of the gap g (of `cap`, if the gap is above it).  The move is a linear programme
    ('lp'), the least-squares push ('push', capped only), or nothing but the Newton correction ('newton').
    Returns the new corners, the number of contacts in the move, and the new gap (measured up to cap + 0.15 if capped)."""
    top = cap + 0.15 if cap else 1.2; ge = min(g, cap) if cap else g; LATE[0] = False
    if how == 'newton': s, nC = np.zeros_like(y), 0
    elif how == 'push': s, nC = push(M, y, L, cap)
    else: s, nC = lp_open(M, y, L, rho, reach=min(REACH, top, max(0.02, 4 * ge)), cap=cap)
    if s is None: return None, nC, g
    a = 1.0
    while a > 0.05:
        w = settle(M, y + a * s, L); err = np.abs(M.lengths(w) - L).max()
        if err < 1e-9:
            gw = gap_of(M, w, ge, top)
            if gw > need * ge and M.crossings(w) == 0: return w, nC, gw
            WHY[0] = f'gap {gw:.4f} under {need * ge:.4f}' if gw <= need * ge else 'a crossing'
        else: WHY[0] = f'lengths off by {err:.1e}'
        if how == 'newton': break
        a /= 2
    return None, nC, g

def steps(M, y, L, rho, g, need, cap, cheap=False):
    """the programme; or, if `cheap` and capped, the cheapest move that works: Newton alone if it loses no gap, then
    the push, then the programme.  (Cheap moves hold the gap worse: on by --push only.)"""
    if cap and cheap:
        w, nC, gw = step(M, y, L, rho, g, 1.0 - 1e-9, cap, 'newton')
        if w is not None: return w, nC, gw, 'n'
        w, nC, gw = step(M, y, L, rho, g, need, cap, 'push')
        if w is not None: return w, nC, gw, 'p'
    return (*step(M, y, L, rho, g, need, cap, 'lp'), 'l')

def widen(M, x, moves, deadline, log, tag='widen', save=None, cap=None, cheap=False):
    top = cap + 0.15 if cap else 1.2
    L = np.ones(len(M.E)); g = gap_of(M, x, 0.0, top); rho = 2.0; t0 = time.time(); last = time.time()
    for it in range(moves):
        if time.time() > deadline or (cap and g >= cap): break
        y, nC, gy = step(M, x, L, rho, g, 1.0, cap, 'push') if cap and cheap else (None, 0, g)
        if y is None: y, nC, gy = step(M, x, L, rho, g, 1.0, cap)
        if y is None:
            if LATE[0]: log(f'  {tag} {it} stopped: {WHY[0]}', flush=True); break     # the same programme again would run out again
            rho /= 2
            if rho < 0.02: break
            continue
        gain = gy / g; x, g = y, gy; rho = min(rho * 1.3, 8)
        if it % 5 == 0: log(f'  {tag} {it} gap {g:.4f} contacts {nC} ({time.time()-t0:.0f}s)', flush=True)
        if save and time.time() - last > 300: save(x, it); last = time.time()
        if gain < 1.0005: break
    return x, g

def load(path):
    z = json.load(open(path)); return np.array(z['P'], float), [tuple(t) for t in z['T']]

def layers(V):
    n = 1
    while disk(n)[0] < V: n += 1
    assert disk(n)[0] == V; return n

def report(M, x, n, t0, what):
    print(f'{what}: {n} layers in R^{x.shape[1]}, {len(x)} corners, {len(M.T)} triangles, edge error {np.abs(M.lengths(x)-1).max():.1e}, '
          f'crossings {M.crossings(x)}, smallest gap {gap_of(M, x):.4f}, extent in each direction '
          f'{" ".join(f"{v:.2f}" for v in np.ptp(x,axis=0))} ({time.time()-t0:.0f}s)', flush=True)

def lift(a):
    t0 = time.time(); deadline = t0 + 60 * a.minutes; os.makedirs(a.out, exist_ok=True); ck = os.path.join(a.out, 'lift.npz')
    x3, T = load(a.sheet); n = layers(len(x3)); M = MeshD(T, len(x3)); one = np.ones(len(M.E)); done = 0
    if os.path.exists(ck): z = np.load(ck); x = z['x']; done = int(z['moves']); print(f'resuming after {done} moves', flush=True)
    else:
        x = np.zeros((len(x3), 4)); x[:, :x3.shape[1]] = x3
        if x3.shape[1] < 4 or a.amp > 0:
            rng = np.random.default_rng(a.seed); g0 = gap_of(M, x)
            amp = a.amp if a.amp > 0 else g0
            while True:                                   # the largest push off the hyperplane that crosses nothing
                y = x.copy(); y[:, 3] += amp * rng.uniform(-1, 1, len(x)); y = settle(M, y, one)
                if M.crossings(y) == 0 and gap_of(M, y) > 0.3 * g0: break
                amp /= 2
            print(f'lifted: fourth coordinate random within {amp:.3g}; gap {g0:.4f} -> {gap_of(M, y):.4f}', flush=True); x = y
    save = lambda y, it: np.savez(ck, x=y, moves=done + it)
    x, g = widen(M, x, a.moves - done, deadline, print, save=save); save(x, a.moves if time.time() < deadline else 0)
    wide = os.path.join(a.out, 'wide4.json'); json.dump(dict(P=x.tolist(), T=[list(map(int, t)) for t in T]), open(wide, 'w'))
    json.dump(dict(state='wide', gap=float(g), layers=n), open(os.path.join(a.out, 'status.json'), 'w'))
    report(M, x, n, t0, 'WIDE'); return wide

def grow(a):
    """layer after layer up to a.upto, each from the widened sheet of the one before; a second call resumes"""
    deadline = time.time() + 60 * a.minutes; os.makedirs(a.out, exist_ok=True); n = a.n; sheet = a.sheet
    for k in range(max(a.upto, n + 1), n, -1):
        if os.path.exists(os.path.join(a.out, f'wide4_{k}.json')): sheet = os.path.join(a.out, f'wide4_{k}.json'); n = k; break
    if n == a.n and load(sheet)[0].shape[1] < 4:                     # a sheet in R^3: lift and widen it first
        w = os.path.join(a.out, 'wide4.json'); sheet = w if os.path.exists(w) and not os.path.exists(os.path.join(a.out, 'lift.npz')) else lift(a)
        if time.time() > deadline: print('out of time while lifting', flush=True); sys.exit(4)
        os.remove(os.path.join(a.out, 'lift.npz'))
    while n < max(a.upto, a.n + 1):
        sheet = grow_one(a, sheet, n, deadline); n += 1

def ripen(a, M, x, L0, tau, moves, deadline, ck, status, n1, t0, dt=None, rho=None, ceil=None):
    """take the edge lengths from L0 to 1 in small steps, each a linear move with its Newton correction, widening
    in between; checkpoints to ck (with the step and the room, so that a second call goes on as the first would have:
    starting again from a step of 0.002 cost each runner round most of its time).  Returns the corners at unit lengths
    and the number of moves.
    A programme that runs out of time (LATE) is not a failure of the sheet: the step is halved for the retry, the room is
    left alone, and steps stay under 0.6 of the one that was too slow (`ceil`, which eases by a twentieth with each move
    made: at three quarters and a tenth, `four-13` ran into the limit again every third move).  A widening programme that runs out, or gains nothing, is not tried again for three steps."""
    L = lambda t: (1 - t) * L0 + t; cap = a.cap or None
    top = cap + 0.15 if cap else 1.2; g = gap_of(M, x, 0.0, top); rho = rho or 2.0; ceil = min(ceil or a.dmax, a.dmax); dt = min(dt or 0.002, ceil); fails = 0; noopen = 0; last = time.time(); span = np.maximum(1 - L0, 1e-9).max()
    while tau < 1:
        if time.time() > deadline or time.time() - last > 300:
            np.savez(ck, x=x, L0=L0, tau=tau, moves=moves, dt=dt, rho=rho, ceil=ceil); last = time.time(); status(state='running', layers=n1, grown=tau, gap=g, moves=moves)
            if time.time() > deadline: status(state='time', layers=n1, grown=tau, gap=g, moves=moves); print(f'out of time at {tau:.5f} grown', flush=True); sys.exit(4)
        for k in range(a.opens if (not cap or g < a.slack * cap) and not noopen else 0):   # widen at fixed lengths while that still gains (--slack: only once the gap is that far under the cap; a programme a step that gains 1% is half a layer-9 round)
            y, nC, gy = step(M, x, L(tau), rho, g, 1.0, cap, 'push' if cap and a.push else 'lp'); moves += 1
            if y is None:
                print(f'  move {moves:5d} did not widen, room {rho:.2f}: {WHY[0]} ({time.time()-t0:.0f}s)', flush=True)
                noopen = 3            # the next would be the same programme, or nearly: at 10 layers each is 25 minutes
                if not LATE[0]: rho = max(rho / 2, 0.05)
                break
            gain = gy / g; x, g = y, gy; rho = min(rho * 1.3, 8)
            if gain < 1.02: break
        h = min(dt, a.frac * (min(g, cap) if cap else g) / span, 1 - tau); t1 = tau + h   # one step on, small against the gap
        y, nC, gy, how = steps(M, x, L(t1), rho, g, a.keep, cap, a.push); moves += 1
        if y is None:
            print(f'  move {moves:5d} failed at step {h:.1e}, room {rho:.2f}: {WHY[0]} ({time.time()-t0:.0f}s)', flush=True)
            dt = h / 2; fails += 1
            if LATE[0]: ceil = 0.6 * h
            else: rho = max(rho / 2, 0.05)
            if fails > 12 or dt < 1e-7:
                np.savez(ck, x=x, L0=L0, tau=tau, moves=moves, dt=dt, rho=rho, ceil=ceil); status(state='failed', layers=n1, grown=tau, gap=g, moves=moves)
                print(f'gave up at {tau:.5f} grown: gap {g:.3e}, step {dt:.1e}', flush=True); sys.exit(3)
            continue
        x, tau, g = y, t1, gy; ceil = min(ceil * 1.05, a.dmax); dt = min(h * 1.5, ceil); fails = 0; rho = min(rho * 1.3, 8); noopen = max(noopen - 1, 0)
        print(f'  move {moves:5d} {how} grown {tau:.5f} gap {g:.3e} step {h:.1e} contacts {nC} room {rho:.2f} ({time.time()-t0:.0f}s)', flush=True)
    return x, moves

def grow_one(a, sheet, n, deadline):
    t0 = time.time()
    ck = os.path.join(a.out, f'grow4_{n+1}.npz'); V1, T, _ = disk(n + 1); M = None
    status = lambda **k: json.dump(k, open(os.path.join(a.out, 'status.json'), 'w'))
    if os.path.exists(ck):
        z = np.load(ck); x = z['x']; L0 = z['L0']; tau = float(z['tau']); moves = int(z['moves']); M = MeshD(T, len(x))
        ceil = float(z['ceil']) if 'ceil' in z.files else None
        dt, rho = (float(z['dt']), float(z['rho'])) if 'dt' in z.files else (a.dt0 or None, a.rho0 or None)   # --dt0, --rho0: for a checkpoint from before these were kept
        print(f'resuming at {tau:.5f} grown after {moves} moves' + (f', step {dt:.1e}, room {rho:.2f}' if dt else ''), flush=True)
    else:
        xold, _ = load(sheet); assert xold.shape[1] == 4 and len(xold) == disk(n)[0]
        for lam in [a.bud] if a.bud else [0.3, 0.2, 0.12, 0.07, 0.04, 0.02, 0.01]:
            x, T1, V0 = bud(xold, n, lam); M = MeshD(T, len(x))
            if M.crossings(x) == 0 and gap_of(M, x) > 0.02 * lam: break
        else: status(state='failed', why='no bud size fits'); print('no bud size fits', flush=True); sys.exit(3)
        L0 = M.lengths(x); tau = 0.0; moves = 0; dt = rho = ceil = None
        print(f'budded layer {n+1} at size {lam}: {len(x)} corners, gap {gap_of(M, x):.3e}', flush=True)
    x, moves = ripen(a, M, x, L0, tau, moves, deadline, ck, status, n + 1, t0, dt, rho, ceil)
    np.savez(ck, x=x, L0=L0, tau=1.0, moves=moves)
    out = os.path.join(a.out, f'grown4_{n+1}.json'); dump = lambda y: json.dump(dict(P=y.tolist(), T=[list(map(int, t)) for t in T]), open(out, 'w'))
    dump(x); report(M, x, n + 1, t0, 'GROWN'); status(state='grown', layers=n + 1, gap=float(gap_of(M, x)), moves=moves)
    def keep(y, it): dump(y); np.savez(ck, x=y, L0=L0, tau=1.0, moves=moves)
    x, g = widen(M, x, a.widen, deadline, print, save=keep, cap=a.cap or None, cheap=a.push); keep(x, 0)
    if time.time() > deadline: status(state='time', layers=n + 1, grown=1.0, gap=float(g), moves=moves); print('out of time while widening', flush=True); sys.exit(4)
    wide = os.path.join(a.out, f'wide4_{n+1}.json'); os.replace(out, wide)
    status(state='grown', layers=n + 1, gap=float(g), moves=moves, widened=True); report(M, x, n + 1, t0, 'WIDENED'); return wide

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('lift'); p.add_argument('sheet'); p.add_argument('--amp', type=float, default=0.0); p.add_argument('--seed', type=int, default=0)
    p.add_argument('--moves', type=int, default=400); p.add_argument('--out', default='.'); p.add_argument('--minutes', type=float, default=1e9)
    p = sub.add_parser('grow'); p.add_argument('sheet'); p.add_argument('n', type=int); p.add_argument('--out', default='.')
    p.add_argument('--minutes', type=float, default=1e9); p.add_argument('--bud', type=float, default=0.0); p.add_argument('--dmax', type=float, default=0.01)
    p.add_argument('--frac', type=float, default=0.25); p.add_argument('--keep', type=float, default=0.8); p.add_argument('--opens', type=int, default=4)
    p.add_argument('--widen', type=int, default=200); p.add_argument('--upto', type=int, default=0)
    p.add_argument('--amp', type=float, default=0.0); p.add_argument('--seed', type=int, default=0); p.add_argument('--moves', type=int, default=120)
    p.add_argument('--cap', type=float, default=0.0); p.add_argument('--push', action='store_true')
    p.add_argument('--dt0', type=float, default=0.0); p.add_argument('--rho0', type=float, default=0.0); p.add_argument('--slack', type=float, default=1.0); p.add_argument('--lp-minutes', type=float, default=30.0); p.add_argument('--lp-tol', type=float, default=0.0)
    a = ap.parse_args(); a.out = os.path.join(os.environ.get('SEVEN_DATA', ''), a.out); LPMIN[0] = getattr(a, 'lp_minutes', 30.0); LPTOL[0] = getattr(a, 'lp_tol', 0.0)
    if not os.path.isabs(a.sheet) and not os.path.exists(a.sheet):
        for base in (os.environ.get('SEVEN_DATA', ''), os.path.dirname(os.path.abspath(__file__))):
            if os.path.exists(os.path.join(base, a.sheet)): a.sheet = os.path.join(base, a.sheet); break
    (lift if a.cmd == 'lift' else grow)(a)
