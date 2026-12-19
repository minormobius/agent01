# Unzip in four dimensions.  The never-rejoining sheet lies on a forever surface S (in R^3) in many coincident
# copies.  In R^3 the copies over one place can only be stacked in a line, and unzip.py jams at five layers.
# In R^4 there are two directions across the surface, and the sheet has a coordinate that tells its copies
# apart everywhere at once: its own position in the hyperbolic disc.  So:
#   1. lay the n-layer sheet out in the hyperbolic plane ({3,7}, corner 0 at the centre) and read each corner's
#      point z in the Poincare disc;
#   2. put corner v at  P[img v] + eps * (z_1 * m, z_2)  in R^3 x R,  m a direction at the surface point that all
#      seven faces there see from the same side.  Copies of one corner are then apart, by eps times their
#      distance in the disc;
#   3. the edges are now off unit length by about eps.  Take them to 1 by four.py's small steps.
#   python3 unzip4.py <icosa|plain|mixed> <n> [--eps E] [--out DIR] [--minutes M] [--cap G] [--dmax D] [--scan]
# --scan only reports step 2 (crossings, gap, edge error) for the given eps.
import numpy as np, sys, json, time, os, argparse, collections
from scipy.optimize import linprog
from surf import Surface, icosa, lattice, develop
from four import MeshD, gap_of, ripen, widen, report

def disc(tris, V):
    """Poincare-disc points of the corners of the {3,7} sheet, corner 0 at the centre"""
    F = np.longdouble; A = 2 * F(np.pi) / 7; ch = np.cos(A) / (1 - np.cos(A)); sh = (ch * ch - 1) ** F(.5); J = np.array([1, 1, -1], F)
    def on(p): p = p.copy(); p[2] = (1 + p[0] * p[0] + p[1] * p[1]) ** F(.5); return p     # back onto the hyperboloid
    H = {}; t0 = next(t for t in tris if 0 in t); k = t0.index(0); a, b = t0[(k + 1) % 3], t0[(k + 2) % 3]
    H[0] = np.array([0, 0, 1], F); H[a] = np.array([sh, 0, ch], F); H[b] = np.array([sh * np.cos(A), sh * np.sin(A), ch], F)
    edge = collections.defaultdict(list)
    for ti, t in enumerate(tris):
        for i in range(3): edge[frozenset((t[i], t[(i + 1) % 3]))].append(ti)
    done = {tris.index(t0)}; q = collections.deque([tris.index(t0)])        # breadth first: short chains of mirrors
    while q:
        ti = q.popleft(); t = tris[ti]
        for i in range(3):
            a, b = t[i], t[(i + 1) % 3]; c = t[(i + 2) % 3]
            for tj in edge[frozenset((a, b))]:
                if tj in done: continue
                d = next(v for v in tris[tj] if v != a and v != b)
                n = J * np.cross(H[a], H[b]); r = on(H[c] - 2 * (J * H[c] @ n) / (J * n @ n) * n)     # c mirrored in the line ab
                assert d not in H or np.abs(H[d] - r).max() < 1e-7 * r[2], 'the sheet does not close up in the hyperbolic plane'
                H.setdefault(d, r); done.add(tj); q.append(tj)
    return np.array([H[v][:2] / (1 + H[v][2]) for v in range(V)], float)

def fanned(S, n, eps):
    V, tris, ringno, img, timg = develop(S, n); tris = [tuple(t) for t in tris]; z = disc(tris, V); m = {}
    for sv in set(img.values()):
        Nk = S.N[S.ring(sv)[1]] if S.full(sv) else S.N[S.at[sv]]
        res = linprog([0, 0, 0, -1], A_ub=np.hstack([-Nk, np.ones((len(Nk), 1))]), b_ub=np.zeros(len(Nk)), bounds=[(-1, 1)] * 3 + [(None, None)], method='highs')
        m[sv] = res.x[:3] / np.linalg.norm(res.x[:3])
    x = np.array([np.append(S.P[img[v]] + eps * z[v, 0] * m[img[v]], eps * z[v, 1]) for v in range(V)])
    return x, tris, img

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('n', type=int); ap.add_argument('--eps', type=float, default=0.3)
    ap.add_argument('--out', default='.'); ap.add_argument('--minutes', type=float, default=1e9); ap.add_argument('--cap', type=float, default=0.0)
    ap.add_argument('--dmax', type=float, default=0.05); ap.add_argument('--frac', type=float, default=0.25); ap.add_argument('--keep', type=float, default=0.8)
    ap.add_argument('--opens', type=int, default=4); ap.add_argument('--widen', type=int, default=100); ap.add_argument('--scan', action='store_true'); ap.add_argument('--push', action='store_true')
    a = ap.parse_args(); a.out = os.path.abspath(os.path.join(os.environ.get('SEVEN_DATA', ''), a.out)); t0 = time.time(); deadline = t0 + 60 * a.minutes
    os.chdir(os.path.dirname(os.path.abspath(__file__)))                 # surf.py reads fcc444_all.json from here
    S = Surface(*(icosa(2) if a.surface == 'icosa' else lattice(a.surface))); n = a.n
    x, T, img = fanned(S, n, a.eps); M = MeshD(T, len(x)); L0 = M.lengths(x); base = np.array([np.append(S.P[img[v]], 0) for v in range(len(x))])
    copies = max(collections.Counter(img.values()).values())
    print(f'{a.surface}, {n} layers, fanned by {a.eps} along the disc: {len(x)} corners on {len(set(img.values()))} points of the surface (up to {copies} copies at one), '
          f'crossings {M.crossings(x)}, smallest gap {gap_of(M, x):.3e}, edge lengths {L0.min():.3f} to {L0.max():.3f}', flush=True)
    if a.scan: sys.exit(0)
    os.makedirs(a.out, exist_ok=True); ck = os.path.join(a.out, f'unzip4_{n}.npz'); tau = 0.0; moves = 0
    status = lambda **k: json.dump(k, open(os.path.join(a.out, 'status.json'), 'w'))
    if os.path.exists(ck): z = np.load(ck); x = z['x']; L0 = z['L0']; tau = float(z['tau']); moves = int(z['moves']); print(f'resuming at {tau:.5f} after {moves} moves', flush=True)
    elif M.crossings(x): status(state='failed', why='the fanned sheet crosses itself'); sys.exit(3)
    x, moves = ripen(a, M, x, L0, tau, moves, deadline, ck, status, n, t0); np.savez(ck, x=x, L0=L0, tau=1.0, moves=moves)
    out = os.path.join(a.out, f'unzipped4_{n}.json'); dump = lambda y: json.dump(dict(P=y.tolist(), T=[list(map(int, t)) for t in T]), open(out, 'w'))
    dump(x); report(M, x, n, t0, 'UNZIPPED')
    x, g = widen(M, x, a.widen, deadline, print, save=lambda y, it: dump(y), cap=a.cap or None); dump(x); report(M, x, n, t0, 'WIDENED')
    far = np.linalg.norm(x - base, axis=1).max()
    status(state='unzipped', layers=n, gap=float(g), moves=moves, moved=float(far)); print(f'no corner ended further than {far:.3f} from its place on the surface', flush=True)
