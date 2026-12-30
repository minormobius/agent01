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
# the last fold at a corner one step inside the rim may be moved to another rim triangle: RIM="corner:face,..." names the new reversed face
import os
def sgn(f): a,b,c=(pos(img[v]) for v in faces[f][:3]); return 1 if np.cross(b-a,c-a)[2]>0 else -1
SGN={f:sgn(f) for f in faces}; STAR=collections.defaultdict(list)
for f,(a,b,c,_) in faces.items():
    for v in (a,b,c): STAR[v].append(f)
outer=lambda f: any(dist[v]==rad for v in faces[f][:3])
def minority(v):
    fs=STAR[v]; assert len(fs)==7; p=[f for f in fs if SGN[f]>0]; q_=[f for f in fs if SGN[f]<0]; m_=min(p,q_,key=len); assert len(m_)<2,(v,len(m_)); return m_[0] if m_ else None
def options(v):
    "rim triangles that could carry the fold at v without upsetting another complete corner"
    f0=minority(v)
    if f0 is None or not outer(f0): return []
    private=lambda f: all(dist[w]==rad or w==v for w in faces[f][:3])
    return [f for f in STAR[v] if f!=f0 and outer(f) and private(f)] if private(f0) else []
def refold(ch):
    for v,f1 in ch.items(): f0=minority(v); assert f1 in options(v); SGN[f0]*=-1; SGN[f1]*=-1
    done=set(f for f in faces if not outer(f)); new={v:img[v] for v in range(len(img)) if dist[v]<rad}; q_=list(done)
    for f in q_:
        a0=faces[f][:3]
        for a,b,c in (a0,a0[1:]+a0[:1],a0[2:]+a0[:2]):
            if (b,a) not in edge: continue
            w,g=edge[b,a]; A_,B_,C_=new[a],new[b],new[c]
            W_=C_ if SGN[f]!=SGN[g] else (third(A_,B_) if third(A_,B_)!=C_ else third(B_,A_))
            assert new.setdefault(w,W_)==W_,'inconsistent rim'
            if g not in done: done.add(g); q_.append(g)
    for v in new: img[v]=new[v]
    assert all(sgn(f)==SGN[f] for f in faces)
rim=os.environ.get('RIM','')
if rim: refold({int(p.split(':')[0]):int(p.split(':')[1]) for p in rim.split(',')})
PT=os.environ.get('PATCH','')   # "a-b:k,..." keep only the triangles touching a corner within k steps of a shortest walk from a to b
if PT:
    adj=collections.defaultdict(set)
    for a_,b_ in edge: adj[a_].add(b_);adj[b_].add(a_)
    core=set()
    for q_ in ([] if PT[0]=='@' else PT.split(',')):
        ab,k_=q_.split(':');a_,b_=map(int,ab.split('-'));pr={a_:None};L_=[a_]
        for v_ in L_:
            for w_ in sorted(adj[v_]):
                if w_ not in pr: pr[w_]=v_;L_.append(w_)
        w_=b_;c_=set()
        while w_ is not None: c_.add(w_);w_=pr[w_]
        for _ in range(int(k_)): c_|={y for x in c_ for y in adj[x]}
        core|=c_
    keep_=set(json.load(open(PT[1:]))['patch']) if PT[0]=='@' else {f for f,t in faces.items() if set(t[:3])&core}
    faces={f:t for f,t in faces.items() if f in keep_};faces_old=sorted(faces);ren={f:k for k,f in enumerate(faces_old)}
    faces={ren[f]:faces[f] for f in faces_old};edge={e:(c,ren[f]) for e,(c,f) in edge.items() if f in ren}
n = len(img); bad = 0
for (a, b), (c, f) in edge.items():
    if (b, a) in edge: w, ns = cross(img[a], img[b], img[c], faces[f][3]); g = edge[b, a]; bad += (w != img[g[0]] or ns != faces[g[1]][3]) if not (rim or PT) else 0
Eg = sorted({(min(a, b), max(a, b)) for a, b in edge}); P = np.array([pos(c) for c in img]); err = max(abs(np.linalg.norm(P[a] - P[b]) - 1) for a, b in Eg)
fib = collections.defaultdict(list)
for k, (i, j, l, s) in faces.items(): fib[frozenset((img[i], img[j], img[l]))].append(k)
print(f"centre {centre} radius {rad}: {n} corners, {len(faces)} faces, {len(fib)} base faces, most layers {max(map(len, fib.values()))}, inconsistent {bad if not rim else 'rim refolded'}, edge error {err:.1e}", flush=True)
