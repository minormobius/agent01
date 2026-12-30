"""Build layers of theorem 1 on the certified patch ../02/patch.json, a Cantor set of them, and look at the three-layer test at the gaps. Floating point (numpy, scipy), nothing proved here.   python3 layers.py"""
import itertools, json, os
import numpy as np
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '02', 'patch.json'))); Q, T = D['Q'], np.array(D['faces']); P, V = np.array(D['points'], float) / Q, np.array(D['tangents'], float) / Q; n = len(P)
E = np.array(sorted({tuple(sorted(e)) for t in T.tolist() for e in itertools.combinations(t, 2)})); LAM, GEN, J, EPS, SIZE = 1 / 32, 5, 5, .05, .02; rng = np.random.default_rng(1)


def rig(X):
    R = np.zeros((len(E), 3 * n)); d = X[E[:, 0]] - X[E[:, 1]]; i = np.arange(len(E))
    for k in range(3): R[i, 3 * E[:, 0] + k] = d[:, k]; R[i, 3 * E[:, 1] + k] = -d[:, k]
    return R


R0 = np.linalg.pinv(rig(P)); proj = np.eye(3 * n) - R0 @ rig(P); V = (proj @ V.ravel()); W = [proj @ rng.normal(size=3 * n) for _ in range(J)]; theta = [V + EPS * w / np.abs(w).max() for w in W]


def place(y):                                                              # the exact placement over the flat motion y
    X = P + y.reshape(-1, 3)
    for _ in range(12):
        d = X[E[:, 0]] - X[E[:, 1]]; r = ((d * d).sum(1) - 1) / 2; X = X - (R0 @ r).reshape(-1, 3)
    return X


mean = [None] * J                                                          # mean motion of a piece of generation n
A = np.zeros((J, J))
for j in range(J): A[j, j] += 1; A[j, (j + 1) % J] -= 2 * LAM
mean = np.linalg.solve(A, (1 - 2 * LAM) * np.array(theta))


def ends(g, y):                                                            # displacement at the ends of all pieces of generation GEN
    if g == GEN: return [y]
    return ends(g + 1, y) + ends(g + 1, y + SIZE * LAM**g * ((1 - 2 * LAM) * theta[g % J] + LAM * mean[(g + 1) % J]))


L = [place(y) for y in ends(0, np.zeros(3 * n))]; err = max(np.abs(np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1) - 1).max() for x in L)
low = min((np.einsum('ij,ikj->ik', np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]), (z - x)[T]) / np.linalg.norm(z - x, axis=1)[T]).min() for x, z in zip(L, L[1:]))
print('%d layers, edge error %.0e, every face of a layer above the one before: least normal part of a step %.3f' % (len(L), err, low))


sec = []
for g in range(GEN): i = 2**(GEN - g - 1); sec.append(L[i] - L[i - 1])      # the gap of generation g nearest to layer 0
def cos(x, y): return x @ y / np.linalg.norm(x) / np.linalg.norm(y)


good = [(v, w) for v, w in E if min(abs(cos(L[0][w] - L[0][v], s[x])) for s in sec for x in (v, w)) > .05]
own = [max(abs(np.log(((L[0][w] - L[0][v]) @ s[w]) / ((L[0][w] - L[0][v]) @ s[v]))) for v, w in good) for s in sec]
print('both distances measured along the edge: log slope at most', ' '.join('%.0e' % x for x in own), 'on the gaps of generation 0 to %d (%d of %d edges, the rest nearly square to the motion)' % (GEN - 1, len(good), len(E)))
l = V.reshape(-1, 3) / np.linalg.norm(V.reshape(-1, 3), axis=1)[:, None]; S = np.array([[np.log((s[w] @ l[w]) / (s[v] @ l[v])) for v, w in E] for s in sec])
print('one fixed direction at each corner: change of log slope from one generation to the next, least over edges of the largest change %.1e, greatest %.1e; it does not fall with the scale' % (np.abs(np.diff(S, axis=0)).max(0).min(), np.abs(np.diff(S, axis=0)).max()))
rank = [np.linalg.svd(np.array([np.r_[s[v], s[w]] / np.linalg.norm(np.r_[s[v], s[w]]) for s in sec]))[1][4] for v, w in E]
print('fifth singular value of the five end motions of an edge, least over all edges %.1e (0 would leave room for another pair of directions)' % min(rank))
