# How stiff is the never-rejoining sheet itself, and the base under a character?  Two measurements (floating point)
# that the certificate of sos.py must agree with: both are upper bounds for the gap it proves.
#
#   python3 sheetgap.py sheet [first] [last]     stresses on the edges of the n-layer sheet over the lattice base, forces at
#                                                every corner they touch: the least singular value.  Finitely supported
#                                                stresses, so each value is an upper bound for the infinite sheet and they fall to it.
#   python3 sheetgap.py characters [starts]      the base's rigidity matrix twisted by a character of its surface group
#                                                (a phase on every edge, flat): the least singular value, minimised by descent.
import numpy as np, sys, time, scipy.sparse as sp, scipy.sparse.linalg as sla, scipy.linalg as sl
from sos import sheet

def edges_of(T):
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [0, 2]]]), 1); return np.unique(e, axis=0)

if sys.argv[1] == 'sheet':
    for n in range(int(sys.argv[2]) if len(sys.argv) > 2 else 4, (int(sys.argv[3]) if len(sys.argv) > 3 else 10) + 1):
        t0 = time.time(); Z, T, c = sheet('sheets/base_d4.npz', n); ed = edges_of(T); E = (Z[ed[:, 1]] - Z[ed[:, 0]]) / np.sqrt(2); ne = len(ed)
        r = np.repeat(np.arange(ne), 8); col = np.concatenate([4 * ed[:, [1]] + np.arange(4), 4 * ed[:, [0]] + np.arange(4)], 1).ravel()
        R = sp.csr_matrix((np.concatenate([E, -E], 1).ravel(), (r, col)), shape=(ne, 4 * len(Z))); G = (R @ R.T).tocsc()
        w, U = (np.linalg.eigh(G.toarray()) if ne < 600 else sla.eigsh(G, k=4, sigma=-1e-3, which='LM')); o = np.argsort(w)[:4]; s = U[:, o[0]]
        print(f'{n} layers: {ne} edges; least singular values {np.round(np.sqrt(np.maximum(w[o], 0)), 5)}; the lowest stress is spread over {1 / (s ** 4).sum():.0f} edges ({time.time() - t0:.0f} s)', flush=True)
else:
    from scipy.optimize import minimize
    from surf import Surface, lattice
    from leaf4 import closed_surface
    from d4base import structure
    zb = np.load('sheets/base_d4.npz'); S, cls, nc, btris, rep, edges, flat = structure(str(zb['surface'])); q = zb['q']; p = zb['p']; ed = sorted(edges); ne = len(ed); idx = {e: i for i, e in enumerate(ed)}
    E = np.array([(q[b] + np.array(edges[a, b]) @ p - q[a]) / np.sqrt(2) for a, b in ed]); assert abs((E * E).sum(1) - 1).max() < 1e-12
    Tm = np.zeros((len(btris), ne)); d = np.zeros((ne, nc))                # a character is a phase on each edge whose product round every triangle is 1
    for r, (a, b, c) in enumerate(btris): Tm[r, idx[a, b]] += 1; Tm[r, idx[b, c]] += 1; Tm[r, idx[a, c]] -= 1
    for i, (a, b) in enumerate(ed): d[i, b] = 1; d[i, a] = -1
    ker = sl.null_space(Tm); cob = sl.orth(d); H = sl.orth(ker - cob @ (cob.T @ ker)); print(f'characters: a torus of dimension {H.shape[1]}')
    def s2(x):
        zph = np.exp(1j * (H @ x)); R = np.zeros((ne, nc * 4), complex)
        for i, (a, b) in enumerate(ed): R[i, 4 * b:4 * b + 4] = zph[i] * E[i]; R[i, 4 * a:4 * a + 4] -= E[i]
        return np.linalg.svd(R, compute_uv=False)[-1] ** 2
    print(f'at the trivial character: {np.sqrt(s2(np.zeros(H.shape[1]))):.5f}'); rng = np.random.default_rng(1)
    out = [np.sqrt(minimize(s2, rng.uniform(-40, 40, H.shape[1]), method='BFGS', options=dict(gtol=1e-10)).fun) for t in range(int(sys.argv[2]) if len(sys.argv) > 2 else 20)]
    v, n = np.unique(np.round(out, 4), return_counts=True); print('local minima of the least singular value over characters (value: times found):', dict(zip(v.tolist(), n.tolist())))
