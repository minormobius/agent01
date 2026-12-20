# No self-stress in any unitary representation: a sum-of-squares certificate for the lattice base (papers/p1/NOTE-four.md).
#
# R is the rigidity operator of the never-rejoining sheet laid over the base surface: a stress s on the edges goes to
# the forces R* s at the corners.  R R* is a matrix on the edges of the sheet, invariant under the deck group (the
# surface group of the base), with entries 2 on the diagonal and +-(e . f) for two edges at a common corner.  Sought:
#       R R* - lam  =  sum over corners v of the sheet of   P_{class of v}  placed on the edges within d steps of v,
# with 24 positive semidefinite matrices P_c, one for each corner of the closed surface.  The right side is invariant
# and is a sum of squares in the group algebra, so in EVERY unitary representation of the surface group
# R R* >= lam: stresses are resisted with least singular value sqrt(lam), on the base, on every cover of it, on the
# infinite sheet and in the representations on functions on a circle that circle.py uses.
#
# This file finds P by semidefinite programming (needs cvxpy and clarabel; d = 2 takes 15 minutes and 10 GB), then
# writes a certificate in integers: lower triangular L_c with P_c = L_c L_c^T / 4^bits.  sos_check.py checks the
# certificate with integers only and states the bound it proves; nothing computed here is trusted.
#   python3 sos.py [--d 2] [--out sheets/sos_d4_2.npz] [--base sheets/base_d4.npz] [--bits 40] [--from saved.pkl]
import numpy as np, sys, time, collections, pickle, argparse, scipy.sparse as sp
from surf import Surface, lattice, develop
from leaf4 import closed_surface

def sheet(base, n):
    """the n-layer sheet over the base: integer positions (lattice units), triangles, class of each corner"""
    zb = np.load(base); S = Surface(*lattice(str(zb['surface']), 3)); cls, nc, btris = closed_surface(S)
    V, tris, ringno, img, timg = develop(S, n); img = np.array([img[v] for v in range(V)]); X = S.P[img] @ zb['L'].T + zb['u'][np.array(cls)[img]]
    Z = np.rint(X * np.sqrt(2)).astype(int); assert np.abs(Z / np.sqrt(2) - X).max() < 1e-9
    return Z, np.array(tris), np.array(cls)[img]

class Windows:
    """the edges within d steps of a corner, named the same way at every corner of one class"""
    def __init__(self, Z, T, cls, d, depth):
        self.Z = Z; self.cls = cls; self.d = d; nb = collections.defaultdict(set)
        for t in T:
            for i in range(3): nb[int(t[i])].add(int(t[(i + 1) % 3])); nb[int(t[(i + 1) % 3])].add(int(t[i]))
        self.vec = lambda a, b: tuple(int(x) for x in Z[b] - Z[a]); self.nb = {v: sorted(s, key=lambda u: self.vec(v, u)) for v, s in nb.items()}
        core = self.ball(0, depth); self.table = {}
        for v in core:
            if cls[v] not in self.table: self.table[cls[v]] = {k: i for i, k in enumerate(sorted(self.window(v).values()))}
        self.m = len(self.table[0]); assert len(self.table) == 24 and all(len(t) == self.m for t in self.table.values())
        seen = {}
        for v in core:                                                         # one edge of each class: an edge is known by the class of an end and its direction from there
            for u in self.nb[v]:
                if (cls[v], self.vec(v, u)) not in seen and (cls[u], self.vec(u, v)) not in seen: seen[cls[v], self.vec(v, u)] = (min(u, v), max(u, v))
        self.reps = sorted(seen.values()); assert len(self.reps) == 84
    def ball(self, v, r):
        lab = {v: ()}; dist = {v: 0}; q = [v]
        for u in q:
            if dist[u] == r: continue
            assert len(self.nb[u]) == 7, 'the sheet is too small for this window'
            for x in self.nb[u]:
                if x not in lab: lab[x] = lab[u] + (self.vec(u, x),); dist[x] = dist[u] + 1; q.append(x)
        return lab
    def window(self, v):
        lab = self.ball(v, self.d); return {(u, x): tuple(sorted([lab[u], lab[x]])) for u in lab for x in self.nb[u] if x in lab and u < x}
    def gram2(self, e, f):
        """(R R*)_{ef} in lattice units, where edges have length sqrt 2: an integer, twice the entry for unit edges"""
        if e == f: return 4
        s = set(e) & set(f)
        if not s: return 0
        w = s.pop(); E = self.Z[e[1]] - self.Z[e[0]]; Fv = self.Z[f[1]] - self.Z[f[0]]; return int(E @ Fv) * (1 if (e[0] == w) == (f[0] == w) else -1)
    def rows(self):
        """for each edge e0 of the 84 and each window holding it: (corner class, index of e0, {other edge: its index})"""
        out = {}
        for e0 in self.reps:
            near = set(self.ball(e0[0], self.d)) & set(self.ball(e0[1], self.d)); out[e0] = []
            for v in sorted(near):
                W = self.window(v); t = self.table[self.cls[v]]; assert set(W.values()) == set(t), 'windows of one class differ'
                out[e0].append((int(self.cls[v]), t[W[e0]], {f: t[name] for f, name in W.items()}))
        return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--d', type=int, default=2); ap.add_argument('--base', default='sheets/base_d4.npz'); ap.add_argument('--out', default='')
    ap.add_argument('--bits', type=int, default=40); ap.add_argument('--from', dest='saved', default=''); ap.add_argument('--pad', type=float, default=1e-7); a = ap.parse_args()
    d = a.d; Z, T, cls = sheet(a.base, 5 + 2 * d); Wn = Windows(Z, T, cls, d, 4); m = Wn.m; rows = Wn.rows()
    if a.saved: P = pickle.load(open(a.saved, 'rb'))['P']
    else:
        import cvxpy as cp
        iu = np.triu_indices(m); nvar = len(iu[0]); pos = -np.ones((m, m), int); pos[iu] = np.arange(nvar); pos = np.maximum(pos, pos.T)
        index = {}; A = collections.defaultdict(float)
        for e0, wins in rows.items():
            for c, i0, others in wins:
                for f, j in others.items(): A[index.setdefault((e0, f), len(index)), c, pos[i0, j]] += 1.0
        nr = len(index); g = np.zeros(nr); diag = np.zeros(nr)
        for (e, f), r in index.items(): g[r] = Wn.gram2(e, f); diag[r] = float(e == f)
        print(f'window of radius {d}: {m} edges, {24 * nvar} unknowns in 24 blocks, {nr} equations', flush=True)
        Pv = [cp.Variable((m, m), PSD=True) for c in range(24)]; mu = cp.Variable(); expr = -g + mu * diag
        for c in range(24):
            k = [(r, j, x) for (r, cc, j), x in A.items() if cc == c]; M = sp.csr_matrix(([x for r, j, x in k], ([r for r, j, x in k], [j for r, j, x in k])), shape=(nr, nvar)); expr = expr + M @ Pv[c][iu]
        t0 = time.time(); prob = cp.Problem(cp.Maximize(mu), [expr == 0]); prob.solve(solver='CLARABEL'); P = [p.value for p in Pv]
        print(f'{prob.status}: R R* - lam is a sum of squares for lam up to {mu.value / 2:.6f} (least singular value {np.sqrt(max(mu.value, 0) / 2):.5f}), {time.time() - t0:.0f} s; '
              f'equation error {np.abs(expr.value).max():.1e}; least eigenvalue of a block {min(np.linalg.eigvalsh(p)[0] for p in P):.1e}', flush=True)
    if a.out:
        L = np.array([np.rint(np.linalg.cholesky((p + p.T) / 2 + a.pad * np.eye(m)) * 2.0 ** a.bits) for p in P]).astype(np.int64)
        np.savez_compressed(a.out, L=L, bits=a.bits, d=d, base=a.base.split('/')[-1]); print(f'{a.out}: 24 lower triangular integer matrices of size {m}, scale 2^{a.bits}; now run sos_check.py')
