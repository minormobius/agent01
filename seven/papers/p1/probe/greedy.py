# Probe: grow the {3,7} disk layer by layer in R^d by random choices, never solving anything.
# Every edge is unit by construction. Reports whether the extension ever got stuck and the
# closest approach of triangles that share no corner.
#   python3 greedy.py <d> <layers> [seed] [grow]      'grow' skips the crossing test: only whether it continues
import sys, collections, numpy as np
from scipy.spatial import cKDTree

def disk_plan(n, q=7):
    """the abstract disk, as placement instructions: ring 1, then per layer the shared children
    (one per rim edge) and, per rim corner, the chain left-shared, own children..., right-shared"""
    tris = []; V = 1
    b = list(range(1, q + 1)); V += q
    for i in range(q): tris.append((0, b[i], b[(i + 1) % q]))
    deg = collections.Counter()
    for t in tris:
        for v in t: deg[v] += 1
    layers = []
    for r in range(2, n + 1):
        m = len(b); apex = []
        for i in range(m): apex.append(V); V += 1
        for i in range(m):
            tris.append((b[i], apex[i], b[(i + 1) % m]))
            deg[b[i]] += 1; deg[b[(i + 1) % m]] += 1; deg[apex[i]] += 1
        chains = []; newb = []
        for i in range(m):
            v = b[i]; left = apex[(i - 1) % m]; right = apex[i]
            need = q - deg[v]; chain = [left]
            for k in range(need - 1): chain.append(V); V += 1
            chain.append(right)
            for k in range(len(chain) - 1):
                tris.append((v, chain[k], chain[k + 1])); deg[v] += 1; deg[chain[k]] += 1; deg[chain[k + 1]] += 1
            chains.append((v, chain)); newb += [left] + chain[1:-1]
        layers.append((list(b), apex, chains)); b = newb
    return V, tris, layers

rng = None
def unit(x): return x / np.linalg.norm(x)
def perp(d, *dirs):
    """a random unit vector orthogonal to the given directions"""
    B = []
    for u in dirs:
        u = np.array(u, float)
        for e in B: u = u - (u @ e) * e
        if np.linalg.norm(u) > 1e-12: B.append(unit(u))
    w = rng.normal(size=d)
    for e in B: w = w - (w @ e) * e
    return unit(w)
def ang(v, a, b): return np.degrees(np.arccos(np.clip((a - v) @ (b - v), -1, 1)))
def step(d, v, a):
    """a point at distance 1 from v and from a (|v-a| = 1)"""
    return v + 0.5 * (a - v) + np.sqrt(0.75) * perp(d, a - v)
def last(d, v, a, b):
    """a point at distance 1 from v, a and b; None if a and b are more than 120 degrees apart seen from v"""
    A = a - v; Bv = b - v; c = A @ Bv
    if c < -0.5 + 1e-9: return None
    if 1 - c < 1e-12: return None
    # circumcentre of (0, A, B) in their plane: x = s (A + B), x.A = 1/2  ->  s = 1 / (2 (1 + c))
    s = 1 / (2 * (1 + c)); x = s * (A + Bv); h2 = 1 - x @ x
    if h2 < 1e-12: return None
    return v + x + np.sqrt(h2) * perp(d, A, Bv)
def fill(d, v, P, chain, margin=3.0, tries=2000):
    """place the inner points of chain round v, ends already placed. Returns False if stuck."""
    m = len(chain) - 1; B = P[chain[-1]]
    for k in range(1, m):
        prev = P[chain[k - 1]]; rest = m - k
        if rest == 1:
            x = last(d, v, prev, B)
            if x is None: return False
            P[chain[k]] = x
        else:
            for t in range(tries):
                x = step(d, v, prev)
                if ang(v, x, B) < 60 * rest - margin and ang(v, x, B) > margin: break
            else: return False
            P[chain[k]] = x
    return True

def grow(d, n, margin=3.0):
    V, tris, layers = disk_plan(n)
    P = np.zeros((V, d)); stuck = 0
    # ring 1: a closed chain of seven 60-degree steps round the origin
    while True:
        P[1] = unit(rng.normal(size=d))
        if fill(d, P[0], P, [1, 2, 3, 4, 5, 6, 7, 1], margin): break
    for b, apex, chains in layers:
        m = len(b); need = [len(c) - 1 for _, c in chains]
        for attempt in range(200):
            ok = True
            for i in range(m):
                u = P[b[i]]; w = P[b[(i + 1) % m]]
                for t in range(4000):
                    c = step(d, u, w)
                    good = True
                    # the corner b[i] has its left shared child apex[i-1] (placed if i > 0) and this one
                    if i > 0:
                        a = ang(u, P[apex[i - 1]], c)
                        if not (margin < a < 60 * need[i] - margin): good = False
                    if good and i == m - 1:
                        a = ang(w, c, P[apex[0]])
                        if not (margin < a < 60 * need[0] - margin): good = False
                    if good: break
                else: ok = False; break
                P[apex[i]] = c
            if ok: break
            stuck += 1
        else: return None, tris, stuck
        for v, chain in chains:
            for t in range(50):
                if fill(d, P[v], P, chain, margin): break
            else: return None, tris, stuck
    return P, tris, stuck

FACES = [(0,), (1,), (2,), (0, 1), (1, 2), (0, 2), (0, 1, 2)]
def tri_dist(A, B):
    """exact distance between two triangles in any dimension, by face pairs"""
    best = np.inf
    for fa in FACES:
        for fb in FACES:
            a0 = A[fa[0]]; b0 = B[fb[0]]
            cols = [A[i] - a0 for i in fa[1:]] + [-(B[j] - b0) for j in fb[1:]]
            if cols:
                M = np.array(cols).T
                x, *_ = np.linalg.lstsq(M, b0 - a0, rcond=None)
                la = x[:len(fa) - 1]; lb = x[len(fa) - 1:]
                if (la < -1e-12).any() or la.sum() > 1 + 1e-12 or (lb < -1e-12).any() or lb.sum() > 1 + 1e-12: continue
                r = a0 + M @ x - b0
            else: r = a0 - b0
            best = min(best, np.linalg.norm(r))
    return best

def clearance(P, tris, thr=0.05):
    """closest approach of triangles sharing no corner. Pairs separated by more than thr along the line
    of centres are skipped, so the answer is exact whenever it is below thr."""
    T = np.array(tris); C = P[T].mean(axis=1)
    pairs = cKDTree(C).query_pairs(2 / np.sqrt(3) + thr, output_type='ndarray')
    I = pairs[:, 0]; J = pairs[:, 1]
    share = (T[I][:, :, None] == T[J][:, None, :]).any(axis=(1, 2))
    I = I[~share]; J = J[~share]
    U = C[J] - C[I]; U /= np.linalg.norm(U, axis=1)[:, None]
    hi = np.einsum('pkd,pd->pk', P[T[I]], U).max(axis=1); lo = np.einsum('pkd,pd->pk', P[T[J]], U).min(axis=1)
    keep = (lo - hi) < thr
    best = np.inf; hits = 0
    for i, j in zip(I[keep], J[keep]):
        dd = tri_dist(P[T[i]], P[T[j]])
        if dd < 1e-9: hits += 1
        best = min(best, dd)
    return min(best, thr), hits, int(keep.sum())

if __name__ == '__main__':
    d = int(sys.argv[1]); n = int(sys.argv[2]); seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    rng = np.random.default_rng(seed)
    P, tris, stuck = grow(d, n)
    if P is None: print(f'd={d} n={n} seed={seed}: STUCK'); sys.exit(1)
    T = np.array(tris); E = set()
    for a, b, c in tris: E |= {(min(a, b), max(a, b)), (min(b, c), max(b, c)), (min(a, c), max(a, c))}
    E = np.array(sorted(E)); L = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)
    deg = np.bincount(T.ravel(), minlength=len(P))
    if 'grow' in sys.argv[4:]:
        print(f'd={d} n={n} seed={seed}: corners {len(P)} triangles {len(T)} full corners {(deg == 7).sum()} edge error {abs(L - 1).max():.1e} restarts {stuck}: continued, crossings not counted'); sys.exit(0)
    best, hits, near = clearance(P, tris)
    print(f'd={d} n={n} seed={seed}: corners {len(P)} triangles {len(T)} full corners {(deg == 7).sum()} '
          f'edge error {abs(L - 1).max():.1e} restarts {stuck} radius {np.linalg.norm(P, axis=1).max():.2f} '
          f'pairs tested {near} closest {best:.2e} crossings {hits}')
