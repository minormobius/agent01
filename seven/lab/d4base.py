# A base surface for circle.py with every corner ON the D4 lattice (papers/p1/NOTE-four.md, "The base can be a lattice").
#
# base4.py finds its base surface by Newton's method, so its coordinates are floating point numbers.  Here the same
# pattern (24 corners a period, 84 edges, 56 triangles, three periods) is searched for on the lattice D4 itself, in
# coordinates scaled by sqrt 2: D4 = integer points with even sum, and the unit steps are the 24 roots
# (+-1, +-1, 0, 0) and permutations.  Unknowns: a lattice point q_c for each corner class and three period vectors
# p_i in D4.  Every edge a -> b, which on the flat surface crosses n periods, must be a root:
#       q_b + n.p - q_a  in  roots.
# The search is exhaustive inside a box round the flat surface (every corner within --box of its flat place in x, y, z
# and within --wbox in w; the same for the periods).  For each surface found it reports, in exact integer arithmetic,
# the rank of the rigidity matrix (84 rows, 96 columns, periods fixed; computed modulo a prime, which can only
# undercount), and in floating point whether a block of it is embedded in R^4 and after the direction normal to its
# three periods is dropped (the direction the sheet's storeys are stacked along).
#   python3 d4base.py <plain|mixed> [--box 1] [--wbox 2] [--out base.npz] [--list]
# --out keeps the surface of full rank whose shadow has the largest gap, turned by a reflection with rational entries
# so that the normal to its periods is the fourth axis: the form circle.py --base reads.
import numpy as np, sys, itertools, collections, time, argparse
from surf import Surface, lattice
from leaf4 import closed_surface
import geom
from four import MeshD

def structure(name):
    """the flat surface as a periodic graph: for each edge a < b of the closed surface, how many periods it crosses"""
    S = Surface(*lattice(name, 3)); cls, nc, btris = closed_surface(S); Pi = np.rint(S.P * 2 ** .5).astype(int); nbr = collections.defaultdict(set)
    for t in S.T:
        for i in range(3): nbr[t[i]].add(t[(i + 1) % 3]); nbr[t[(i + 1) % 3]].add(t[i])
    c0 = S.P.mean(0); v0 = min((v for v in range(len(S.P)) if S.full(v)), key=lambda v: np.linalg.norm(S.P[v] - c0)); rep = {cls[v0]: v0}; qu = [v0]
    for u in qu:                                                           # one point of each class, reached breadth first
        for v in sorted(nbr[u]):
            if cls[v] not in rep: rep[cls[v]] = v; qu.append(v)
    edges = {}
    for t in S.T:
        for i in range(3):
            u, v = t[i], t[(i + 1) % 3]; a, b = cls[u], cls[v]
            if a < b:
                n = Pi[rep[a]] + (Pi[v] - Pi[u]) - Pi[rep[b]]; assert (n % 4 == 0).all(); assert edges.setdefault((a, b), tuple(n // 4)) == tuple(n // 4)
    flat = {c: tuple(int(x) for x in Pi[rep[c]] - Pi[rep[0]]) + (0,) for c in range(nc)}
    return S, cls, nc, btris, rep, edges, flat

ROOTS = sorted(set(itertools.chain.from_iterable(itertools.permutations((a, b, 0, 0)) for a in (1, -1) for b in (1, -1)))); RS = set(ROOTS)
add = lambda x, y: tuple(i + j for i, j in zip(x, y)); sub = lambda x, y: tuple(i - j for i, j in zip(x, y))
across = lambda n, p: tuple(sum(n[i] * (p[i] or (0, 0, 0, 0))[k] for i in range(3)) for k in range(4))

def search(nc, btris, edges, flat, box, wbox, tcap=3600):
    E = sorted(edges); inc = collections.defaultdict(list); sols = []; t0 = time.time()
    for (a, b) in E: inc[a].append((b, edges[a, b])); inc[b].append((a, tuple(-x for x in edges[a, b])))
    known = lambda n, p: all(n[i] == 0 or p[i] is not None for i in range(3))
    def fits(c, q, p):                                                     # the edges at c that can be read off are roots, and no two are the same
        seen = set()
        for (b, n) in inc[c]:
            if b in q and known(n, p):
                r = sub(add(q[b], across(n, p)), q[c])
                if r not in RS or r in seen: return False
                seen.add(r)
        return True
    def go(q, p):
        if time.time() - t0 > tcap: return
        for (a, b) in E:                                                   # an edge with both ends placed and one period unknown fixes that period
            n = edges[a, b]
            if a in q and b in q:
                unk = [i for i in range(3) if n[i] != 0 and p[i] is None]
                if len(unk) == 1 and abs(n[unk[0]]) == 1:
                    i = unk[0]; base = sub(add(q[b], across(n, p)), q[a])
                    for r in ROOTS:
                        pi = tuple(n[i] * x for x in sub(r, base)); p2 = list(p); p2[i] = pi
                        if max(abs(pi[k] - (4 if k == i else 0)) for k in range(3)) > box or abs(pi[3]) > wbox: continue
                        if all(fits(c, q, p2) for c in q): go(q, p2)
                    return
        if len(q) == nc:
            if all(pi is not None for pi in p): sols.append((dict(q), list(p)))
            return
        best = None                                                        # the unplaced corner with the fewest places left
        for c in range(nc):
            if c in q: continue
            cand = None
            for (b, n) in inc[c]:
                if b in q and known(n, p):
                    at = add(q[b], across(n, p)); here = {sub(at, r) for r in ROOTS}; cand = here if cand is None else cand & here
            if cand is not None and (best is None or len(cand) < len(best[1])): best = (c, cand)
        if best is None: return
        c, cand = best
        for x in sorted(cand):
            if max(abs(x[k] - flat[c][k]) for k in range(3)) > box or abs(x[3]) > wbox: continue
            q[c] = x
            if fits(c, q, p) and all(fits(b, q, p) for (b, n) in inc[c] if b in q): go(q, p)
            del q[c]
    tri = next(t for t in btris if 0 in t); b1, b2 = [x for x in tri if x != 0]; assert edges[0, b1] == (0, 0, 0) and edges[0, b2] == (0, 0, 0)
    go({0: (0, 0, 0, 0), b1: flat[b1], b2: flat[b2]}, [None, None, None])  # one triangle is held where the flat surface has it
    return sols, time.time() - t0 < tcap

def rank_mod(R, pr=1000003):
    """rank of an integer matrix modulo a prime: at most its rank over the rationals"""
    A = [[int(x) % pr for x in row] for row in R]; r = 0
    for col in range(len(A[0])):
        piv = next((i for i in range(r, len(A)) if A[i][col]), None)
        if piv is None: continue
        A[r], A[piv] = A[piv], A[r]; inv = pow(A[r][col], -1, pr); A[r] = [x * inv % pr for x in A[r]]
        for i in range(len(A)):
            if i != r and A[i][col]: f = A[i][col]; A[i] = [(x - f * y) % pr for x, y in zip(A[i], A[r])]
        r += 1
        if r == len(A): break
    return r

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('--box', type=int, default=1); ap.add_argument('--wbox', type=int, default=2)
    ap.add_argument('--out', default=''); ap.add_argument('--list', action='store_true'); a = ap.parse_args(); t0 = time.time()
    S, cls, nc, btris, rep, edges, flat = structure(a.surface); E = sorted(edges)
    sols, done = search(nc, btris, edges, flat, a.box, a.wbox)
    print(f'{a.surface}: {len(sols)} surfaces on D4 within the box ({"search complete" if done else "stopped early"}, {time.time() - t0:.0f}s)', flush=True)
    # a small block of the surface for the crossing tests, its corners named by class as above
    S2 = Surface(*lattice(a.surface, 2)); P2 = np.array(S2.P, float); T2 = np.array(S2.T); key = lambda x: tuple(np.rint(x * 2 ** .5).astype(int) % 4)
    k3 = {key(S.P[v]): cls[v] for v in range(len(S.P))}; c2 = np.array([k3[key(x)] for x in P2]); M4 = MeshD([tuple(t) for t in T2], len(P2)); M3 = geom.Mesh(T2, len(P2))
    P3 = np.array(S.P, float); r2 = 2 ** .5; tally = collections.Counter(); best = None
    for k, (q, p) in enumerate(sols):
        Q = np.array([q[c] for c in range(nc)]); p = np.array(p); ev = np.array([Q[b] + np.array(edges[x, b]) @ p - Q[x] for x, b in E]); assert all(tuple(e) in RS for e in ev)
        R = np.zeros((len(E), 4 * nc), dtype=object)
        for i, (x, b) in enumerate(E): R[i, 4 * b:4 * b + 4] = ev[i]; R[i, 4 * x:4 * x + 4] = -ev[i]
        rank = rank_mod(R); sv = np.linalg.svd(R.astype(float) / r2, compute_uv=False); four = np.linalg.matrix_rank(np.vstack([Q, p]).astype(float)) == 4
        nu = np.linalg.svd(p.astype(float))[2][3]; nu = np.rint(nu / np.abs(nu)[np.abs(nu) > 1e-9].min()).astype(int); assert (p @ nu == 0).all()
        L = p.T / 4.0; u = np.array([Q[c] / r2 - L @ P3[rep[c]] for c in range(nc)]); x = P2 @ L.T + u[c2]; c4 = M4.crossings(x)
        B = np.linalg.svd(nu[None].astype(float))[2][1:]; y = x @ B.T; c3 = M3.crossings(y.copy()) if c4 == 0 else -1; gap = M3.gap(y.copy()) if c3 == 0 else 0.0
        tally[(rank, 'embedded, and its shadow too' if c3 == 0 else 'embedded, shadow crosses' if c4 == 0 else 'meets itself' if four else 'flat')] += 1
        if a.list or (rank == len(E) and c3 == 0):
            print(f'  #{k}: periods {p.tolist()}, normal {nu.tolist()}; heights of the corners along the normal {sorted(set((Q @ nu).tolist()))}; rank {rank} of {len(E)} (exact), '
                  f'smallest singular values {sv[-1]:.4f} {sv[-2]:.4f} {sv[-3]:.4f}; in R^4 {"embedded" if c4 == 0 else str(c4) + " crossings"}; normal dropped: {"embedded, gap %.3f" % gap if c3 == 0 else "crosses" if c3 > 0 else "-"}', flush=True)
        if rank == len(E) and c3 == 0 and (best is None or (round(gap, 6), round(sv[-1], 6)) > best[0]): best = ((round(gap, 6), round(sv[-1], 6)), k, Q, p, nu, L, u)
    print('by rank and embedding:'); [print(f'   rank {r}, {what}: {n}') for (r, what), n in sorted(tally.items())]
    if best and a.out:
        (gap, s1), k, Q, p, nu, L, u = best
        # turn the surface so that the normal to its periods is the fourth axis.  If the normal is a vertex of the 24-cell
        # there is a symmetry of D4 that does it (a signed Hadamard matrix over 2, or a signed permutation), and the turned
        # surface has integer coordinates again; otherwise a reflection with rational entries.
        if sorted(abs(nu).tolist()) == [1, 1, 1, 1]:
            G = np.array([[1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1], [1, 1, 1, 1]]) * nu[None, :]; assert (G % 2 == 0).sum() == 0; turn = G / 2.0
        elif sorted(abs(nu).tolist()) == [0, 0, 0, 1]:
            i = int(np.argmax(abs(nu))); order = [j for j in range(4) if j != i] + [i]; turn = np.eye(4)[order]; turn[3] *= nu[i]
        else:
            n = nu / np.linalg.norm(nu); v = n - np.array([0, 0, 0, 1.]); turn = np.eye(4) - 2 * np.outer(v, v) / (v @ v)
        Qt = Q @ turn.T; pt = p @ turn.T; lattice = np.abs(Qt - np.rint(Qt)).max() < 1e-12
        if lattice: Qt = np.rint(Qt).astype(int); pt = np.rint(pt).astype(int); Qt = Qt - Qt[0]; assert (Qt.sum(1) % 2 == 0).all() and (pt[:, 3] == 0).all()
        np.savez(a.out, L=turn @ L, u=u @ turn.T, surface=a.surface, q=Qt if lattice else Q, p=pt if lattice else p, nu=np.array([0, 0, 0, 1]) if lattice else nu, turned=lattice)
        print(f'kept #{k} (shadow gap {gap:.3f}, smallest singular value {s1:.4f}) -> {a.out}' + (f'; turned by a symmetry of D4: periods {pt.tolist()}, corners on the levels w = {sorted(set(Qt[:, 3].tolist()))}' if lattice else ''))
