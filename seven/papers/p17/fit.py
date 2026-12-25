"""Optional floating-point search for the two motion fields. Run in an empty directory."""

import sys
from pathlib import Path
from balls import source, levels, here
import json
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
from scipy.sparse.linalg import splu
from fractions import Fraction


def graph(path):
    d = json.loads(path.read_text())
    x, u = [np.array(d[k], float) / float(d["Q"]) for k in ["X", "V"]]
    t = np.array(d["T"])
    adj = [set() for _ in x]
    for a, b, c in d["T"][:2240]:
        for i, j in ((a, b), (b, c), (c, a)):
            adj[i].add(j)
            adj[j].add(i)
    return x, u, t, adj


def solve(tag, r, i, n, target=3.3, margin=1.0e-4, cone=0.015):
    path = source / ("side_6" + ("b" if tag == "D" else "")) / "frame.json"
    x, v, t, adj = graph(path)
    ball = levels(adj, i, n - 2)
    a = (3 - 5**0.5) / 2
    s = np.linalg.norm(v, axis=1)
    w = v / s[:, None]
    print(
        tag,
        r,
        i,
        n,
        "starting",
        max(a ** (h - n) * (s[j] / s[r]) ** 0.25 for j, h in ball.items()),
        flush=True,
    )
    s /= s[r]
    a1, b, c = t.T
    edges = np.unique(
        np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), axis=1),
        axis=0,
    )
    ray = x[edges[:, 1]] - x[edges[:, 0]]
    norm = np.cross(x[b] - x[a1], x[c] - x[a1])

    def cols(idx):
        return 3 * idx[..., None] + np.arange(3)

    def mat(q, k):
        return sp.csr_matrix(
            (q.ravel(), k.ravel(), np.arange(len(q) + 1) * int(k.size / len(q))),
            shape=(len(q), 3 * len(x)),
        )

    e = mat(
        (s[edges] * [1, -1] / s[edges].max(1)[:, None])[:, :, None] * ray[:, None, :],
        cols(edges),
    )
    order = np.arange(len(t)).repeat(3)
    m = mat(-norm[order], cols(t.ravel()))
    sys.path.insert(0, str(here.parent / "p3"))
    from audit import surface

    fans, bdy, _ = surface(len(v), t.tolist())
    cuts = []
    sites = []
    th = []
    for j in bdy:
        rays = x[fans[j]] - x[j]
        z = np.cross(rays[0], rays[-1])
        if len(rays) < 4:
            continue
        cuts.append(z * (-1 if z @ w[j] > 0 else 1))
        sites.append(j)
        th.append(min(0.5, abs(z @ w[j]) * 0.5))
    rhs = -margin * np.r_[np.ones(m.shape[0]), th]
    m = sp.vstack([m, mat(np.array(cuts), cols(np.array(sites)))])
    p = np.zeros_like(x)
    p[r] = -w[r]
    p[413 if tag == "C" else 402] = -w[413 if tag == "C" else 402]
    lim = np.full(len(s), 16.0)
    for j, h in ball.items():
        lim[j] = min(16.0, (target * a ** (n - h)) ** 4 / 1.74 / s[j])
    bounds = np.c_[-lim.repeat(3), lim.repeat(3)]
    nv = len(x)
    lims = sp.eye(nv, format="csr")
    d = sp.eye(3 * nv, format="csr")
    limcol = lims[np.arange(nv).repeat(3)]
    active = sp.vstack([lims[t.ravel()] * cone, sp.csr_matrix((len(sites), nv))])
    M = sp.bmat([[m, active], [d, -limcol], [-d, -limcol]], format="csr")
    E = sp.hstack([e, sp.csr_matrix((len(edges), nv))])
    res = linprog(
        np.r_[p.ravel(), np.zeros(nv)],
        M,
        np.r_[rhs, np.zeros(6 * nv)],
        E,
        np.zeros(e.shape[0]),
        bounds=np.vstack([bounds, np.c_[np.zeros(nv), lim]]),
        method="highs-ipm",
        options={
            "time_limit": 60,
            "primal_feasibility_tolerance": 1e-9,
            "dual_feasibility_tolerance": 1e-9,
        },
    )
    print(tag, r, i, n, res.message, res.fun, flush=True)
    if not res.success:
        return
    res.x = res.x[: 3 * nv]
    u = res.x.reshape(-1, 3) * s[:, None]
    h = np.linalg.norm(u, axis=1)
    print(
        "score",
        max(a ** (d - n) * (h[j] / h[r]) ** 0.25 for j, d in ball.items()),
        "residual",
        abs(e @ res.x).max(),
        "margin",
        (-m @ res.x).min(),
        h.min(),
        h.max(),
        flush=True,
    )
    np.savez(
        tag + "c" + str(cone) + "_" + str(n) + "_" + str(r) + "_" + str(i),
        u=u,
        x=x,
        r=r,
        n=n,
        i=i,
        t=t,
    )


def restore(tag):
    p = np.load(tag + ".npz")
    x = p["x"]
    v = 100 * p["u"]
    t = p["t"]
    data = json.loads(
        (
            source / ("side_6" + ("b" if tag[0] == "D" else "")) / "frame.json"
        ).read_text()
    )
    X = data["X"]
    Q = data["Q"]
    edges = np.unique(
        np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), axis=1),
        axis=0,
    )
    ray = x[edges[:, 1]] - x[edges[:, 0]]
    s = np.linalg.norm(v, axis=1)
    print(tag, "min", s.min(), "max", s.max())
    rs = np.max(s[edges], axis=1)
    c = ray[:, None, :] * ((s[edges] / rs[:, None]) * [-1, 1])[:, :, None]
    e = sp.csr_matrix(
        (
            c.ravel(),
            (3 * edges[..., None] + np.arange(3)).ravel(),
            np.arange(len(edges) + 1) * 6,
        ),
        shape=(len(edges), x.size),
    )
    factor = splu((e @ e.T).tocsc())
    R = [[X[j][l] - X[i][l] for l in range(3)] for i, j in edges]
    U = [[int(Fraction(float(a)) * Q) for a in u] for u in v]

    def apply():
        return [
            sum(r[k] * (U[i][k] - U[j][k]) for k in range(3))
            for r, (i, j) in zip(R, edges)
        ]

    for h in range(55):
        a = apply()
        print(h, max(map(abs, a)) / Q**2, flush=True)
        if max(map(abs, a)) < 10 ** (440 - 181):
            break
        b = np.array([ai / Q**2 for ai in a]) / rs
        step = (e.T @ factor.solve(b)).reshape(-1, 3) * s[:, None]
        for z, d in zip(U, step):
            for k in range(3):
                z[k] += int(Fraction(float(d[k])) * Q)
    else:
        raise ValueError("residual")
    b = np.array(U, float) / float(Q)
    print(
        "change",
        np.linalg.norm(b - v, axis=1).max(),
        np.max(np.linalg.norm(b - v, axis=1) / s),
    )
    Path(tag + ".json").write_text(json.dumps(U, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    for tag, r, i, target, margin, cone in [
        ("C", 1092, 6, 4.0, 0.0001, 0.02),
        ("D", 654, 3, 4.5, 0.000005, 0.012),
    ]:
        solve(tag, r, i, 7, target, margin, cone)
        restore(f"{tag}c{cone}_7_{r}_{i}")
