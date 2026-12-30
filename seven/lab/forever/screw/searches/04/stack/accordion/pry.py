"""Fold a ball of the {3,7} tiling onto the FCC surface and ask for a first-order motion that separates all layers.
python3 pry.py BASE.json CENTRE RADIUS SECONDS"""
import sys, json, collections, itertools, time
import numpy as np
from scipy.sparse import coo_matrix
from scipy.optimize import linprog, milp, LinearConstraint, Bounds
path, centre, rad, secs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
d = json.load(open(path)); V = d['V']; q = np.array(d['q']); X = q[:3 * V].reshape(V, 3); L = q[3 * V:].reshape(2, 3)
ax = np.cross(L[0], L[1]); ax /= np.linalg.norm(ax); e = L[0] / np.linalg.norm(L[0]); R = np.array([e, np.cross(ax, e), ax]); X = (X - X[0]) @ R.T; L = L @ R.T
A = lambda p, q: (p[0] + q[0], p[1] + q[1]); N = lambda p: (-p[0], -p[1])
H = {}; spec = set()
for f in d['faces']:
    f = [(p, tuple(o)) for p, o in f]; sp = [[p, list(o)] for p, o in f] in d['special']
    for k in range(3):
        (u, x), (v, y), (w, z) = f[k], f[(k + 1) % 3], f[(k + 2) % 3]; H[u, v, A(y, N(x))] = (w, A(z, N(x)))
        if sp: spec.add((u, v, A(y, N(x))))
pos = lambda c: X[c[0]] + np.array(c[1]) @ L
def third(a, b):
    "third corner of the base face with directed edge ab"
    w, z = H[a[0], b[0], A(b[1], N(a[1]))]; return (w, A(z, a[1]))
isspec = lambda a, b: (a[0], b[0], A(b[1], N(a[1]))) in spec
# star of a tiling corner: cyclic list of (image, image, side) for its seven faces. A face is a frozen description: images of its corners in tiling order, and for a T face its side edge.
def cross(a, b, c, side):
    """from the tiling face with corner images a,b,c over edge ab: the image of the new corner and the new face's side (set of 2 images or None)"""
    if side is not None and side != frozenset((a, b)): return c, frozenset((a, b, c)) - (frozenset((a, b)) & side)
    # leave through an ordinary edge: the base face on the other side of ab from c
    w = third(a, b) if third(a, b) != c else third(b, a)
    return w, (frozenset((a, b)) if isspec(a, b) and third(a, b) == w or isspec(b, a) and third(b, a) == w else None)
img = [(centre, (0, 0))]; faces = {}; dist = [0]; edge = {}
def addface(i, j, k, side):
    f = len(faces); faces[f] = (i, j, k, side)
    for a, b, c in ((i, j, k), (j, k, i), (k, i, j)): assert (a, b) not in edge; edge[a, b] = (c, f)
# first face
u = img[0]; (v0, o0) = next((b, o) for (a, b, o) in H if a == centre); b = (v0, o0); c = third(u, b); img += [b, c]; dist += [1, 1]
sd = frozenset((u, b)) if isspec(u, b) else None; addface(0, 1, 2, sd)
def close(i):
    # walk to the clockwise end of the open fan, then add faces counterclockwise
    nb = {a: b for (x, a), (b, f) in edge.items() if x == i}; back = {b: a for a, b in nb.items()}
    s = next(iter(nb)); st = s
    while s in back and back[s] != st: s = back[s]
    if s in back: return
    fan = [s]
    while fan[-1] in nb: fan.append(nb[fan[-1]])
    while len(fan) < 8:
        p, c = fan[-1], fan[-2]; side = faces[edge[i, c][1]][3]; w, ns = cross(img[i], img[p], img[c], side)
        if len(fan) == 7: assert w == img[fan[0]], (w, img[fan[0]]); addface(i, p, fan[0], ns); fan.append(fan[0]); break
        t = len(img); img.append(w); dist.append(dist[i] + 1); addface(i, p, t, ns); fan.append(t)
i = 0
while i < len(img) and dist[i] < rad: close(i); i += 1
n = len(img); bad = 0
for (a, b), (c, f) in edge.items():
    if (b, a) in edge: w, ns = cross(img[a], img[b], img[c], faces[f][3]); g = edge[b, a]; bad += w != img[g[0]] or ns != faces[g[1]][3]
Eg = sorted({(min(a, b), max(a, b)) for a, b in edge}); P = np.array([pos(c) for c in img]); err = max(abs(np.linalg.norm(P[a] - P[b]) - 1) for a, b in Eg)
fib = collections.defaultdict(list)
for k, (i, j, l, s) in faces.items(): fib[frozenset((img[i], img[j], img[l]))].append(k)
print(f"centre {centre} radius {rad}: {n} corners, {len(faces)} faces, {len(fib)} base faces, most layers {max(map(len, fib.values()))}, inconsistent {bad}, edge error {err:.1e}", flush=True)
# pairs of faces over one base face; relation class = sign shared across corners and common neighbours
par = {}
def find(x):
    s = 1
    while par[x][0] != x: s *= par[x][1]; x = par[x][0]
    return x, s
def join(x, y, s):
    a, sa = find(x); b, sb = find(y)
    if a != b: par[a] = (b, sa * s * sb)
    else: assert sa * sb == s, 'contradiction'
key = lambda a, b: ((a, b), 1) if a < b else ((b, a), -1)
cor = {}   # corner of face over image
for k, (i, j, l, s) in faces.items(): cor[k] = {img[i]: i, img[j]: j, img[l]: l}
rows = []; vp = {}
for bf, ks in fib.items():
    c = [pos(x) for x in bf]; nn = np.cross(c[1] - c[0], c[2] - c[0]); nn *= np.sign(nn[2]) / np.linalg.norm(nn)
    for a, b in itertools.combinations(ks, 2):
        vs = [(cor[a][x], cor[b][x]) for x in bf if cor[a][x] != cor[b][x]]; ids = []
        for x, y in vs:
            k, s = key(x, y); par.setdefault(k, (k, 1)); ids.append((k, s)); vp.setdefault(k, []).append(nn if s > 0 else nn)
        for (k, s), (k2, s2) in zip(ids, ids[1:]): join(k, k2, s * s2)
cls = sorted({find(k)[0] for k in par}); ci = {c: i for i, c in enumerate(cls)}
print(len(par), 'corner pairs,', len(cls), 'independent order choices', flush=True)
t0 = time.time(); m = len(cls); BIG = float(sys.argv[5]) if len(sys.argv) > 5 else 1000.
r, cc, vv, lo, hi = [], [], [], [], []; k = 0
for a, b in Eg:
    w = P[a] - P[b]
    for s in range(3): r += [k, k]; cc += [3 * a + s, 3 * b + s]; vv += [w[s], -w[s]]
    lo.append(0); hi.append(0); k += 1
for (a, b), ns in vp.items():
    c, s = find((a, b)); z = 3 * n + ci[c]; seen = set()
    for nn in ns:
        t = tuple(np.round(nn, 9))
        if t in seen: continue
        seen.add(t)
        # s*(u_a-u_b).nn >= 1 if z=1, <= -1 if z=0
        for sg in (1, -1):
            for q_ in range(3): r += [k, k]; cc += [3 * a + q_, 3 * b + q_]; vv += [sg * s * nn[q_], -sg * s * nn[q_]]
            r.append(k); cc.append(z); vv.append(-sg * 2 * BIG); lo.append(1 - 2 * BIG if sg > 0 else 1); hi.append(np.inf); k += 1
M = coo_matrix((vv, (r, cc)), shape=(k, 3 * n + m)).tocsr(); lb = np.r_[-np.full(3 * n, BIG / 2), np.zeros(m)]; ub = np.r_[np.full(3 * n, BIG / 2), np.ones(m)]
res = milp(np.zeros(3 * n + m), constraints=LinearConstraint(M, lo, hi), bounds=Bounds(lb, ub), integrality=np.r_[np.zeros(3 * n), np.ones(m)], options={'time_limit': secs})
print('RESULT', res.status, res.message[:80], f'{time.time() - t0:.0f}s', flush=True)
if res.x is not None:
    u = res.x[:3 * n].reshape(n, 3); print('largest motion', np.abs(u).max(), 'edge residual', max(abs((P[a] - P[b]) @ (u[a] - u[b])) for a, b in Eg)); json.dump({"P": P.tolist(), "u": u.tolist(), "faces": [list(f[:3]) for f in faces.values()], "centre": centre, "radius": rad}, open(f"pry_{centre}_{rad}.json", "w"))
