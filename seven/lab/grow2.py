# Grow one more layer, with a way back.  grow.py enlarges the buds on one schedule and has no answer when a
# repair starts trading gap for length: the gap then falls geometrically and the run is lost.  This version
# keeps the last state whose lengths were right, returns to it when a repair runs away, widens the gap there,
# and tries again with a smaller step.  It writes a checkpoint, so a run cut off by a deadline picks up again.
#
#   python3 grow2.py <sheet.json> <layers in it> [--out DIR] [--minutes M] [--bud LAM] [--swing K]
#                    [--opens K] [--floor F] [--dmax D] [--widen MOVES] [--seed S] [--handover T] [--frac F]
#
# --handover T passes the run to finish.py's method once the layer is the fraction T grown (0: from the buds on).
#
# Writes DIR/grown_<n+1>.json and DIR/grown_wide_<n+1>.json when it gets there, DIR/status.json always.
import numpy as np, sys, json, time, os, argparse
from geom import Mesh
from solve import lp_step, polish
from grow import bud
from disk import disk

def move(M, x, s, gap, keep):
    """the longest fraction of s that crosses nothing and keeps `keep` of the gap; None if there is none"""
    a = 1.0
    while a > 1e-3:
        y = x + a * s
        if M.crossings(y) == 0 and M.gap(y) > keep * gap: return y, a
        a /= 2
    return None, 0

def grow2(xold, n, out='.', minutes=1e9, lam=None, swing=None, opens=6, floor=0.08, dmax=0.02, seed=0, handover=2.0, log=print):
    t0 = time.time(); ck = os.path.join(out, f'grow_{n+1}.npz'); rng = np.random.default_rng(seed)
    V1, T, _ = disk(n + 1)
    status = lambda **k: json.dump(k, open(os.path.join(out, 'status.json'), 'w'))
    if os.path.exists(ck):
        z = np.load(ck); x = z['x']; L0 = z['L0']; tau = float(z['tau']); dtau = float(z['dtau'])
        moves = int(z['moves']); backs = int(z['backs']); M = Mesh(T, len(x))
        log(f'resumed at {tau:.3f} grown after {moves} moves and {backs} returns', flush=True)
    else:
        ladder = [(lam, swing or 2.0)] if lam else [(0.3, 2.0), (0.3, 4.0), (0.2, 2.0), (0.2, 4.0), (0.12, 2.0), (0.12, 4.0), (0.07, 2.0), (0.07, 4.0), (0.04, 2.0), (0.02, 2.0), (0.01, 3.0)]
        for lam_, kappa in ladder:
            x, T1, V0 = bud(xold, n, lam_, kappa); M = Mesh(T, len(x)); cr = M.crossings(x); g = M.gap(x)
            log(f'  buds of size {lam_} (swing {kappa}): crossings {cr}, smallest gap {g:.2e}', flush=True)
            if cr == 0 and g > min(0.15 * lam_, 2e-3): break
        else:
            status(state='failed', why='no bud size fits'); return None
        if seed:                                   # a different start: nudge the new corners, keep what crosses nothing
            y = x.copy(); y[V0:] += 0.05 * g * rng.normal(size=(len(x) - V0, 3))
            if M.crossings(y) == 0 and M.gap(y) > 0.5 * g: x = y
        L0 = M.lengths(x); tau = 0.0; dtau = dmax; moves = 0; backs = 0
    L = lambda t: (1 - t) * L0 + t
    M.L = L(tau); tol = 3e-4; rho = 0.5; reps = 0; fails = 0; opened = 0; last_save = time.time()
    good = (x.copy(), tau, M.gap(x)); ref = good[2]
    def save():
        np.savez(ck, x=x, L0=L0, tau=tau, dtau=dtau, moves=moves, backs=backs)
    def advance():
        nonlocal tau
        step = min(dtau, 0.15 * (M.L / np.maximum(1 - L0, 1e-9)).min()); tau = min(1.0, tau + step); M.L = L(tau)
    while True:
        if time.time() - t0 > 60 * minutes:
            x, tau = good[0].copy(), good[1]; save()
            status(state='time', grown=tau, gap=good[2], moves=moves, returns=backs); log(f'out of time at {tau:.3f} grown', flush=True); return None
        if time.time() - last_save > 300:
            keepx, keept = x, tau; x, tau = good[0].copy(), good[1]; save(); x, tau = keepx, keept; last_save = time.time()
            status(state='running', grown=good[1], gap=good[2], moves=moves, returns=backs)
        err = np.abs(M.lengths(x) - M.L).max(); gap = M.gap(x); reach = min(0.69, max(0.02, 4 * gap)); moves += 1
        if tau >= handover and tau < 1 and err <= tol:
            save(); status(state='handover', grown=tau, gap=gap, moves=moves, returns=backs); log(f'handing over at {tau:.3f} grown, gap {gap:.3e}', flush=True); return 'handover'
        want = tol if tau < 1 else 1e-10
        if err > want:
            if reps >= 40 or gap < 0.35 * good[2] or fails > 8:
                # the repair ran away: back to the last good state, widen there, come on more slowly
                x, tau = good[0].copy(), good[1]; M.L = L(tau); dtau /= 2; backs += 1; reps = 0; fails = 0; rho = 0.5
                if dtau < 2e-5:
                    save(); status(state='failed', why='steps too small', grown=tau, gap=good[2], moves=moves, returns=backs)
                    log(f'gave up at {tau:.3f} grown: step below 2e-5', flush=True); return None
                g0 = M.gap(x)
                for k in range(opens):
                    if time.time() - t0 > 60 * minutes: break          # the deadline is checked here too: one return can take half an hour
                    g = M.gap(x); s, dmin, nC = lp_step(M, x, rho, 'open', reach=min(0.69, max(0.02, 4 * g)), tcap=min(max(floor, 2 * ref), 2 * g))
                    if s is None: break
                    y, a = move(M, x, s, g, 1.0)
                    if y is None: rho /= 2; continue
                    for _ in range(30):                    # bring the lengths back before the next widening
                        e = np.abs(M.lengths(y) - M.L).max()
                        if e <= tol or time.time() - t0 > 60 * minutes: break
                        gy = M.gap(y); s2, _, _ = lp_step(M, y, rho, 'repair', reach=min(0.69, max(0.02, 4 * gy)), floor=0.8 * gy)
                        if s2 is None: break
                        y2, a2 = move(M, y, s2, gy, 0.9)
                        if y2 is None: break
                        y = y2
                    if np.abs(M.lengths(y) - M.L).max() <= tol and M.gap(y) > g: x = y; rho = min(rho * 1.3, 8)
                    else: rho /= 2
                good = (x.copy(), tau, M.gap(x))
                log(f'  return {backs} to {tau:.3f} grown: gap {g0:.3e} -> {good[2]:.3e}, step now {dtau:.1e} ({time.time()-t0:.0f}s)', flush=True)
                advance(); opened = 0; continue
            mode = 'repair'; s, dmin, nC = lp_step(M, x, rho, 'repair', reach=reach, floor=0.6 * gap); keep = 0.85; reps += 1
        elif tau >= 1:
            y = polish(M, x)
            if M.crossings(y) == 0:
                status(state='grown', gap=float(M.gap(y, 1.2)), moves=moves, returns=backs); return y, T, M
            status(state='grown', gap=float(M.gap(x, 1.2)), moves=moves, returns=backs); return x, T, M     # unit to 1e-10 as it stands
        elif (opened < 1 and gap < floor) or (opened < opens and gap < 0.5 * ref):
            # lengths are right: widen once if the gap is under the floor, more if it has halved since its best
            mode = 'open'; tcap = 1.5 * gap if gap >= floor else min(floor, 1.5 * gap)
            s, dmin, nC = lp_step(M, x, rho, 'open', reach=reach, tcap=tcap); keep = 1.0; opened += 1; reps = 0
        else:
            good = (x.copy(), tau, gap); ref = max(ref, gap)
            dtau = min(dtau * 1.15, dmax); advance(); opened = 0; reps = 0; fails = 0; continue
        y = None
        if s is not None: y, a = move(M, x, s, gap, keep)
        if y is not None: x = y; rho = min(rho * (1.5 if a == 1 else 0.7), 8.0); fails = 0
        else: rho /= 2; fails += 1
        if moves % 25 == 0 or moves < 4:
            log(f'  it {moves:5d} grown {tau:.3f} {mode:6s} edge error {np.abs(M.lengths(x)-M.L).max():.1e} gap {M.gap(x):.3e} contacts {nC} room {rho:.2f} returns {backs} ({time.time()-t0:.0f}s)', flush=True)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('sheet'); ap.add_argument('n', type=int)
    ap.add_argument('--out', default='.'); ap.add_argument('--minutes', type=float, default=1e9)
    ap.add_argument('--bud', type=float); ap.add_argument('--swing', type=float)
    ap.add_argument('--opens', type=int, default=6); ap.add_argument('--floor', type=float, default=0.08)
    ap.add_argument('--dmax', type=float, default=0.02); ap.add_argument('--widen', type=int, default=0)
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--handover', type=float, default=2.0); ap.add_argument('--frac', type=float, default=0.25)
    a = ap.parse_args(); a.out = os.path.join(os.environ.get('SEVEN_DATA', ''), a.out); os.makedirs(a.out, exist_ok=True); t0 = time.time()
    from chain import widen
    m = json.load(open(a.sheet)); x = np.array(m['P']); n = a.n
    pre = os.path.join(a.out, f'wide_{n}.json')
    if a.widen and not os.path.exists(os.path.join(a.out, f'grow_{n+1}.npz')):
        if os.path.exists(pre): x = np.array(json.load(open(pre))['P'])
        else:
            x, g = widen(x, m['T'], iters=a.widen); json.dump(dict(P=x.tolist(), T=m['T']), open(pre, 'w'))
            print(f'widened {n} layers first: smallest gap {g:.4f} ({time.time()-t0:.0f}s)', flush=True)
    done = os.path.join(a.out, f'grown_{n+1}.json')
    if os.path.exists(done): print('already grown'); sys.exit(0)
    res = grow2(x, n, out=a.out, minutes=a.minutes - (time.time() - t0) / 60, lam=a.bud, swing=a.swing, opens=a.opens, floor=a.floor, dmax=a.dmax, seed=a.seed, handover=a.handover)
    if res == 'handover':
        from finish import finish
        res = finish(a.out, n, minutes=a.minutes - (time.time() - t0) / 60, frac=a.frac, dmax=a.dmax)
    if not res: sys.exit(3)
    y, T, M = res; M.L = None; T = [list(map(int, t)) for t in T]
    json.dump(dict(P=y.tolist(), T=T), open(done, 'w'))
    print(f'GROWN to {n+1} layers: {len(y)} corners, {len(T)} triangles, edge error {np.abs(M.lengths(y)-1).max():.1e}, crossings {M.crossings(y)}, smallest gap {M.gap(y,1.2):.4f} ({time.time()-t0:.0f}s)', flush=True)
    left = a.minutes - (time.time() - t0) / 60
    if left > 5:
        w, g = widen(y, T, iters=int(min(120, left * 60 / 12)))
        json.dump(dict(P=w.tolist(), T=T), open(os.path.join(a.out, f'grown_wide_{n+1}.json'), 'w'))
        print(f'WIDENED {n+1} layers: smallest gap {g:.4f}, crossings {M.crossings(w)} ({time.time()-t0:.0f}s)', flush=True)
