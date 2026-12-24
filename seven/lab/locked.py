# Is the centre of a disk in ordinary space locked?  side.py's velocity exists or it does not; this looks for the proof
# that no one-sided velocity moves the centre (the rim can always be wiggled by itself).
# Weights w on the edges and l >= 0 on the corners of the faces, l >= 1 at the central corner, with at every corner i
#     sum over neighbours j of  w_ij (Pj - Pi)  =  sum over faces f at i of  l_if n_f
# Dot with a velocity U that stretches no edge and has n_f . Ui >= 0 everywhere, and add up: the left side vanishes, so
# n_f . U = 0 for the seven faces at the centre, and U is 0 there. Scale is no matter: small speeds cannot hide from this.
#   python3 locked.py <sheet.json> [layers ...]
import json, sys, os, numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from disk import disk
def certificate(P, T):
    T = np.array(T); u = np.unique(T); r = -np.ones(len(P), int); r[u] = np.arange(len(u)); P = P[u]; T = r[T]; n = len(P); v = T.ravel()
    N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]; NN = np.repeat(N, 3, 0)
    E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); d = P[E[:, 1]] - P[E[:, 0]]; m = len(E); q = len(v); ax = np.arange(3)
    k = np.repeat(np.arange(m), 3); A = sp.csr_matrix((np.concatenate([d.ravel(), -d.ravel(), -NN.ravel()]),
        (np.concatenate([(3 * E[:, [0]] + ax).ravel(), (3 * E[:, [1]] + ax).ravel(), (3 * v[:, None] + ax).ravel()]), np.concatenate([k, k, m + np.repeat(np.arange(q), 3)]))), shape=(3 * n, m + q))
    s = linprog(np.concatenate([np.zeros(m), np.ones(q)]), A_eq=A, b_eq=np.zeros(3 * n), bounds=[(None, None)] * m + [(1, None) if i == r[0] else (0, None) for i in v], method='highs', options=dict(time_limit=60))
    if s.x is None: return None, s.status
    z = s.x; return z[m:].min(), np.abs(A @ z).max(), np.abs(z).max()
if __name__ == '__main__':
    m = json.load(open(sys.argv[1])); P = np.array(m['P'], float); T = {frozenset(map(int, t)) for t in m['T']}
    for L in map(int, sys.argv[2:] or ['3']):
        assert {frozenset(t) for t in disk(L)[1]} <= T, 'not in the order of disk.py'
        c = certificate(P, disk(L)[1]); name = sys.argv[1].split('/')[-1]
        print(f'{name}, {L} layers: ' + ('no certificate (solver status %s): the centre is free, or not shown to be locked' % c[1] if c[0] is None else 'CENTRE LOCKED: least corner weight %.1e, balanced to %.1e, largest weight %.0f' % c), flush=True)
