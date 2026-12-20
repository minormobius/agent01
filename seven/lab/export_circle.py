# Writes ../circle/data.js for the page at /seven/circle/: the sheet over the stress-free base surface (base4.py) with the
# correction from circle.py, in a form the browser can rebuild at any start angle.
#   python3 export_circle.py [sheets/circle_base4_128.npz] [--layers 8]
# Corners are numbered breadth first from the centre, so a corner's parent comes before it and the corners of the first n
# layers are a prefix; triangles are sorted by layer. Nothing here is trusted by the page: ../seven.selftest.mjs rebuilds
# the sheet from this file and measures every edge.
import numpy as np, json, sys, argparse, collections
from surf import Surface, lattice, develop
from leaf4 import closed_surface, turn

ap = argparse.ArgumentParser(); ap.add_argument('sol', nargs='?', default='sheets/circle_base4_128.npz'); ap.add_argument('--layers', type=int, default=8)
ap.add_argument('--out', default='../circle/data.js'); a = ap.parse_args()
z = np.load(a.sol); eps = float(z['eps']); Q = int(z['q']); C = z['C']; K = (C.shape[2] - 1) // 2
S = Surface(*lattice(str(z['surface']), 3)); cls, nc, btris = closed_surface(S)
M = {}
for (u, v), m in zip(z['edges'], z['M']): M[int(u), int(v)] = m; M[int(v), int(u)] = np.linalg.inv(m)
V, tris, ringno, img, timg = develop(S, a.layers); nb = collections.defaultdict(set)
for tr in tris:
    for i in range(3): nb[tr[i]].add(tr[(i + 1) % 3]); nb[tr[(i + 1) % 3]].add(tr[i])
order = [0]; par = {0: -1}; dist = {0: 0}                                # breadth first: new number = place in order
for u in order:
    for v in sorted(nb[u]):
        if v not in par: par[v] = u; dist[v] = dist[u] + 1; order.append(v)
new = {v: i for i, v in enumerate(order)}; assert len(order) == V
lay = lambda tr: max(dist[v] for v in tr); T = sorted(([new[v] for v in tr] for tr in tris), key=lambda t: (max(dist[order[i]] for i in t), t))
P = np.rint(np.array([S.P[img[v]] for v in order]) * 2 ** .5).astype(int); assert np.abs(P / 2 ** .5 - np.array([S.P[img[v]] for v in order])).max() < 1e-12
c = [int(cls[img[v]]) for v in order]
counts = [sum(1 for t in T if max(dist[order[i]] for i in t) <= n) for n in range(1, a.layers + 1)]
corners = [sum(1 for v in order if dist[v] <= n) for n in range(1, a.layers + 1)]
r = lambda x, d=13: [round(float(y), d) for y in np.asarray(x).ravel()]
out = dict(surface=str(z['surface']), eps=eps, q=Q, K=K, nc=nc, layers=a.layers, triangles=counts, corners=corners,
           L=r(z['L'], 15), u=r(z['u'], 15), C=r(C), M=[[i, j] + r(m, 15) for (i, j), m in sorted(M.items())],
           par=[new[par[v]] if par[v] >= 0 else -1 for v in order], cls=c, P=P.ravel().tolist(), T=[i for t in T for i in t])
src = ('// Made by lab/export_circle.py from ' + a.sol.split('/')[-1] + '. Not trusted: the selftest and the page rebuild the sheet and measure it.\n'
       '// corner v sits at L.P[v]/sqrt2 + u[cls v] + (eps t(v)) w + D[cls v](t(v)), with t(v) = turn(M[cls par v][cls v], t(par v));\n'
       '// D[a](t) = C[a][.][0] + sum_k C[a][.][k] cos(q k t) + C[a][.][K + k] sin(q k t), k = 1..K.\n'
       'export const CIRCLE = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(a.out, 'w').write(src); print(f'{a.out}: {len(src) / 1e3:.0f} kB; {V} corners, triangles by layer {counts}, corners {corners}; frequency up to {Q * K}')
