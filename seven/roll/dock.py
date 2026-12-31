# Put halves of two independently rolled sheets together at the seam (seam.py), turned to fit as well as they can. How badly do the seams fit, and how
# often does one half run through the other? Triangles that touch the seam are left out.   python3 dock.py DIR 3 4 5 6   with DIR/*/sheet_N.bin
import sys, glob, numpy as np; from seam import cut
def fit(P, Q):                                             # turn and shift Q onto P
    p, q = P.mean(0), Q.mean(0); u, s, w = np.linalg.svd((Q - q).T @ (P - p)); d = np.sign(np.linalg.det(u @ w)); R = u @ np.diag([1, 1, d]) @ w; return R, p, q, np.sqrt((((Q - q) @ R + p - P) ** 2).sum(1).mean())
def through(p, q, T):                                      # which edges p-q pass through which triangles T: number of pairs
    a, b, c = T[:, 0], T[:, 1], T[:, 2]; n = np.cross(b - a, c - a); hit = 0
    for k in range(0, len(p), 64):
        P, Q = p[k:k + 64, None], q[k:k + 64, None]; s = ((P - a) * n).sum(2); t = ((Q - a) * n).sum(2); ok = s * t < 0; X = P + (s / (s - t + 1e-300))[..., None] * (Q - P)
        for i, j in ((a, b), (b, c), (c, a)): ok &= (np.cross(j - i, X - i) * n).sum(2) > 0
        hit += ok.sum()
    return int(hit)
rng = np.random.default_rng(1)
for n in map(int, sys.argv[2:]):
    F = sorted(glob.glob(f'{sys.argv[1]}/*/sheet_{n}.bin'))[:60]; X = [np.fromfile(f, np.float64, offset=8).reshape(-1, 3) for f in F]; C = [cut(n, k) for k in range(7)]; res = []; near = []
    for _ in range(60):
        i, j = rng.choice(len(X), 2, replace=False); best = None
        for k in range(7):
            P, Q = X[i][C[0][3]], X[j][C[k][3]]; R, p, q, e = fit(P, Q)
            if best is None or e < best[0]: best = (e, k, R, p, q)
        e, k, R, p, q = best; V, T, r, seam, side = C[k]; Y = (X[j] - q) @ R + p; A = C[0][1][C[0][4] == 0]; B = T[side == 1]; sA, sB = set(C[0][3]), set(seam); A = A[[not (set(t) & sA) for t in A.tolist()]]; B = B[[not (set(t) & sB) for t in B.tolist()]]
        ed = lambda T: np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); ea, eb = ed(A), ed(B); near.append(e); res.append(through(X[i][ea[:, 0]], X[i][ea[:, 1]], Y[B]) + through(Y[eb[:, 0]], Y[eb[:, 1]], X[i][A]))
        if n > 5 and len(res) >= 16: break
    res = np.array(res); print(f'{n} layers: {len(res)} pairs of halves from different sheets, seam off by {np.median(near):.2f} (best {min(near):.2f}); places where one half runs through the other: median {int(np.median(res))}, least {res.min()}; clean {100 * (res == 0).mean():.0f}%', flush=True)
