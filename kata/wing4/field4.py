"""W2: a computed round wing's flow, sampled for the page at /wing4/flow/.

Reads a saved disc4.py state (the .npz from the kata-data branch, with its .json beside it) and writes

    data/field-<tag>.json   the axes (x, s, y: stream, span radius, thickness), the wing, the scales, the layout
    data/field-<tag>.bin    Int16, little-endian: ux, us, uy, p on the grid (x fastest, then s, then y), then p on the skin

The flow does not change under rotation in the span plane, so these three coordinates hold the whole four-dimensional
field: at a point (x, y, z, w), s = hypot(z, w) and the span-wise velocity us points along (z, w)/s. The axes are
stretched (fine at the section and the rim). Inside the wing the velocity is zero and p is the nearest fluid value's
stand-in, 0. The skin: p a hair outside the section's surface at NT points round the section by NS radii.

    python field4.py <state.npz>
"""
import sys, json, os
import numpy as np
from scipy.spatial import cKDTree
f = sys.argv[1]; d = np.load(f); tag = os.path.basename(f)[5:-4]; meta = json.load(open(f[:-4] + ".json")); a = meta["a"]; al = np.radians(meta["alpha"]); tau = meta["tau"]
Pn, T = d["P"], d["t"]; nv = Pn.shape[1]; u, p = d["u"][:, :nv], d["p"]          # the velocity at the mesh's vertices (the P2 solution's first nv values): linear in each tetrahedron here
V0 = Pn[:, T[0]]; E = np.stack([Pn[:, T[i]] - V0 for i in (1, 2, 3)], axis=1); Ei = np.linalg.inv(E.transpose(2, 0, 1)); tree = cKDTree(Pn[:, T].mean(axis=1).T)
def axis(parts):                                    # [(from, to, step), ...] joined
    return np.unique(np.round(np.concatenate([np.arange(lo, hi - 1e-9, h) for lo, hi, h in parts] + [[parts[-1][1]]]), 6))
xs = axis([(-3.0, -1.0, 0.125), (-1.0, 1.5, 0.05), (1.5, 9.0, 0.125)])
ss = axis([(0.0, a - 1.0, 0.1), (a - 1.0, a + 1.0, 0.05), (a + 1.0, a + 4.0, 0.15)])
ys = axis([(-2.4, -0.6, 0.15), (-0.6, -0.24, 0.06), (-0.24, 0.24, 0.03), (0.24, 0.6, 0.06), (0.6, 2.4, 0.15)])
ca, sa = np.cos(al), np.sin(al)
def inside(x, s, y, grow=0.0):                      # the wing: an ellipse section, nose up by alpha, out to s = a
    xb, yb = x * ca - y * sa, x * sa + y * ca; return ((xb / (0.5 + grow)) ** 2 + (yb / (0.5 * tau + grow)) ** 2 < 1) & (s < a + grow)
def probe(vals, pts, K=24):                        # linear interpolation in the tetrahedron holding each point (of the K with the nearest centres; else the one it is least outside)
    out = np.zeros((len(vals), pts.shape[1])); miss = 0
    for j in range(0, pts.shape[1], 20000):
        q = pts[:, j:j + 20000]; _, cand = tree.query(q.T, k=K); lam = np.einsum("nkij,nkj->nki", Ei[cand], q.T[:, None, :] - V0.T[cand]); bary = np.concatenate([1 - lam.sum(-1, keepdims=True), lam], -1)
        best = bary.min(-1).argmax(-1); r = np.arange(q.shape[1]); bb = bary[r, best]; miss += int((bb.min(-1) < -1e-6).sum()); bb = np.clip(bb, 0, None); bb /= bb.sum(-1, keepdims=True); nodes = T[:, cand[r, best]].T
        for c, v in enumerate(vals): out[c, j:j + 20000] = (v[nodes] * bb).sum(-1)
    return out, miss
Y, S, X = np.meshgrid(ys, np.maximum(ss, 1e-4), xs, indexing="ij"); pts = np.vstack([X.ravel(), S.ravel(), Y.ravel()]); fluid = ~inside(pts[0], pts[1], pts[2], 0.006)
vel = np.zeros((3, pts.shape[1])); pr = np.zeros(pts.shape[1]); k = np.where(fluid)[0]
got, lost = probe([u[0], u[1], u[2], p], pts[:, k]); vel[:, k] = got[:3]; pr[k] = got[3]
print(f"grid {len(xs)} x {len(ss)} x {len(ys)} = {pts.shape[1]} points, {int(fluid.sum())} in the fluid, {lost} outside every candidate tetrahedron (clamped to the nearest)", flush=True)
NT, NS = 64, 49; th = 2 * np.pi * (np.arange(NT) + 0.5) / NT; sk = a * np.sin(0.5 * np.pi * np.arange(NS) / (NS - 1)); sk[0] = 1e-4; sk[-1] = a - 0.02; off = 0.012
xb, yb = (0.5 + off) * np.cos(th), (0.5 * tau + off) * np.sin(th); xw, yw = xb * ca + yb * sa, -xb * sa + yb * ca
TT, SK = np.meshgrid(np.arange(NT), sk, indexing="xy"); skin, slost = probe([p], np.vstack([xw[TT.ravel()], SK.ravel(), yw[TT.ravel()]])); skin = skin[0]
print(f"skin {NT} x {NS}, {slost} clamped; pressure there from {skin.min():.3f} to {skin.max():.3f}", flush=True)
VS, PS = 8000.0, 16000.0                               # Int16 scales: velocity to 4.1, pressure to 2.05
q = lambda v, sc: np.clip(np.round(v * sc), -32767, 32767).astype("<i2")
with open(f"data/field-{tag}.bin", "wb") as o:
    for c in range(3): o.write(q(vel[c], VS).tobytes())
    o.write(q(pr, PS).tobytes()); o.write(q(skin, PS).tobytes())
json.dump(dict(tag=tag, a=a, alpha=meta["alpha"], Re=meta["Re"], tau=tau, CL=meta["CL"], CD=meta["CD"], x=xs.tolist(), s=ss.tolist(), y=ys.tolist(), vscale=VS, pscale=PS,
               skin=dict(nt=NT, ns=NS, s=sk.tolist(), off=off), lost=lost, skin_lost=slost, order="ux, us, uy, p on the grid (x fastest, then s, then y); then skin p (theta fastest, then s)"), open(f"data/field-{tag}.json", "w"))
