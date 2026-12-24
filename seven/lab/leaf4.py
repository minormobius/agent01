# A sheet in R^4 from a formula: no solver.  The never-rejoining sheet X covers a forever surface S in R^3.
# Put corner v at (P[img v], eps * t(v)) in R^3 x R: its place on S, lifted along the fourth axis by a height t.
# The heights come from a flat connection on the closed surface S / lattice (24 corners, genus 3): every directed
# edge a->b of that surface carries a matrix M_ab of SL(2,R) close to the identity, with M_ba = M_ab^-1 and the
# product round every triangle equal to the identity.  A matrix turns directions in the plane, so it moves the
# angle of a direction, and near the identity that is a map of the real line.  t is carried along edges of X:
#       t(v) = M_ab . t(u)      for an edge u->v of X lying over a->b.
# Flat means t does not depend on the path.  Two copies of one triangle of S then have heights in the same order
# at all three corners (each M is increasing), so they cannot cross; and two corners of X over one point of S
# have different heights unless a loop of S fixes the starting angle, which a generic choice avoids.
# Edge lengths are sqrt(1 + eps^2 dt^2): off unit by second order, and as near 1 as wanted.
#   python3 leaf4.py <plain|mixed> <n> [--eps E] [--eta H] [--seed S] [--periods N] [--pairs] [--out FILE]
import numpy as np, sys, json, time, argparse, collections, itertools
from scipy.optimize import least_squares
from scipy.linalg import expm
from surf import Surface, lattice, develop

def closed_surface(S):
    """the surface modulo its lattice: class of every point, and the triangles as triples of classes"""
    q = np.rint(S.P * 2 ** .5).astype(int) % 4; keys = sorted(set(map(tuple, q))); idx = {k: i for i, k in enumerate(keys)}
    cls = np.array([idx[tuple(k)] for k in q]); tris = sorted(set(tuple(sorted(cls[t])) for t in S.T if all(S.full(v) for v in t)))
    return cls, len(keys), tris

def connection(nc, tris, eta, seed):
    """matrices on the directed edges of the closed surface, flat on every triangle"""
    rng = np.random.default_rng(seed); edges = sorted(set(frozenset(e) for t in tris for e in itertools.combinations(t, 2)))
    nbr = collections.defaultdict(list)
    for e in edges: a, b = tuple(e); nbr[a].append(b); nbr[b].append(a)
    known = {}; seen = {0}; st = [0]                                   # a spanning tree carries the identity
    while st:
        a = st.pop()
        for b in nbr[a]:
            if b not in seen: seen.add(b); st.append(b); known[frozenset((a, b))] = ('tree',)
    plan = []; gens = 0
    while len(known) < len(edges):
        hit = False
        for t in tris:
            un = [e for e in map(frozenset, itertools.combinations(t, 2)) if e not in known]
            if len(un) == 1:
                x, y = tuple(un[0]); z = next(v for v in t if v != x and v != y); known[un[0]] = ('det', x, y, z); plan.append((x, y, z)); hit = True
        if not hit:
            e = next(e for e in edges if e not in known); x, y = tuple(e); known[e] = ('gen', x, y, gens); plan.append((x, y, -1 - gens)); gens += 1
    def build(p):
        M = {}
        for e, k in known.items():
            if k[0] == 'tree': a, b = tuple(e); M[a, b] = M[b, a] = np.eye(2)
        for x, y, z in plan:
            if z < 0:
                u = p[3 * (-1 - z): 3 * (-1 - z) + 3]; G = expm(np.array([[u[0], u[1] + u[2]], [u[1] - u[2], -u[0]]]))
            else: G = np.linalg.inv(M[z, x] @ M[y, z])                # M_zx M_yz M_xy = 1
            M[x, y] = G; M[y, x] = np.linalg.inv(G)
        return M
    def res(p):
        M = build(p); return np.concatenate([(M[c, a] @ M[b, c] @ M[a, b] - np.eye(2)).ravel() for a, b, c in tris])
    p0 = eta * rng.standard_normal(3 * gens); sol = least_squares(res, p0, xtol=1e-15, ftol=1e-15, gtol=1e-15)
    M = build(sol.x); worst = np.abs(res(sol.x)).max()
    return M, gens, worst, max(np.abs(m - np.eye(2)).max() for m in M.values())

def turn(M, t):
    d = np.array([np.cos(t), np.sin(t)]); e = M @ d; return t + np.arctan2(d[0] * e[1] - d[1] * e[0], d @ e)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('n', type=int); ap.add_argument('--eps', type=float, default=1.0)
    ap.add_argument('--eta', type=float, default=0.15); ap.add_argument('--seed', type=int, default=0); ap.add_argument('--periods', type=int, default=3)
    ap.add_argument('--pairs', action='store_true'); ap.add_argument('--out', default=''); a = ap.parse_args(); t0 = time.time()
    S = Surface(*lattice(a.surface, a.periods)); cls, nc, btris = closed_surface(S)
    M, gens, worst, size = connection(nc, btris, a.eta, a.seed)
    print(f'closed surface: {nc} corners, {len(btris)} triangles; connection with {gens} free loops, flat to {worst:.1e}, matrices within {size:.3f} of the identity', flush=True)
    V, tris, ringno, img, timg = develop(S, a.n); tris = [tuple(t) for t in tris]; c = [cls[img[v]] for v in range(V)]
    nb = collections.defaultdict(set)
    for t in tris:
        for i in range(3): nb[t[i]].add(t[(i + 1) % 3]); nb[t[(i + 1) % 3]].add(t[i])
    t = np.full(V, np.nan); t[0] = 0.3; q = collections.deque([0])
    while q:
        u = q.popleft()
        for v in nb[u]:
            if np.isnan(t[v]): t[v] = turn(M[c[u], c[v]], t[u]); q.append(v)
    path = max(abs(t[v] - turn(M[c[u], c[v]], t[u])) for u in nb for v in nb[u])
    x = np.array([np.append(S.P[img[v]], a.eps * t[v]) for v in range(V)])
    L = np.array([np.linalg.norm(x[u] - x[v]) for u in nb for v in nb[u] if u < v])
    # the check the argument rests on: over one triangle (edge, corner) of S, the copies are strictly ordered, the same way at every corner
    over = collections.defaultdict(list)
    for ti, tr in enumerate(tris): over[timg[ti]].append(sorted(tr, key=lambda v: img[v]))
    bad = 0; gap = np.inf; most = 0
    for k, lst in over.items():
        H = np.array([[t[v] for v in tr] for tr in lst]); o = np.argsort(H[:, 0]); H = H[o]; most = max(most, len(lst))
        if len(lst) > 1:
            d = np.diff(H, axis=0); bad += int((d <= 0).any(1).sum()); gap = min(gap, d.min())
    byc = collections.defaultdict(list)
    for v in range(V): byc[img[v]].append(t[v])
    cgap = min(np.diff(np.sort(h)).min() for h in byc.values() if len(h) > 1)
    print(f'{a.surface}, {a.n} layers: {V} corners, {len(tris)} triangles; heights agree along all edges to {path:.1e}; span of heights {t.min():.2f} to {t.max():.2f}')
    print(f'  edge lengths {L.min():.6f} to {L.max():.6f} (eps {a.eps})')
    print(f'  up to {most} copies over one triangle of the surface; copies out of order: {bad}; smallest height gap between copies of a triangle {a.eps * gap:.3e}, of a corner {a.eps * cgap:.3e} ({time.time() - t0:.0f}s)', flush=True)
    if a.pairs:
        from four import MeshD, gap_of
        Mh = MeshD(tris, V); print(f'  pair against pair (four.py): crossings {Mh.crossings(x)}, closest approach {gap_of(Mh, x):.3e} ({time.time() - t0:.0f}s)', flush=True)
    if a.out: json.dump(dict(P=x.tolist(), T=[list(map(int, tr)) for tr in tris]), open(a.out, 'w'))
