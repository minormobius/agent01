"""Refine a floating candidate by integer residuals with a sparse approximate right inverse."""

from pathlib import Path
from audit import edges, sub, dot
import numpy as np
from scipy import sparse as sp
from scipy.sparse.linalg import splu
import json

Q = 10**220


def lift(v):
    a, b = v.as_integer_ratio()
    return (Q * a) // b


def rebuild():
    d = np.load("candidate.npz")
    T = d["t"]
    ids = np.unique(T)
    T = np.searchsorted(ids, T)
    x = d["x"][ids]
    u = d["u"][ids]
    E = edges(T.tolist())
    ij = np.array(E)
    i, j = ij.T
    e = x[i] - x[j]
    m = len(E)
    col = (ij[:, :, None] * 3 + np.arange(3)).ravel()
    R = sp.csr_matrix(
        (np.hstack([e, -e]).ravel(), col, np.arange(m + 1) * 6), shape=(m, 3 * len(x))
    )
    L = splu((R @ R.T).tocsc())
    X = [[lift(a) for a in v] for v in x]
    V = [[lift(a) for a in v] for v in u]
    for positions in (True, False):
        Z = X if positions else V
        for k in range(30):
            y = [sub(X[a], X[b]) for a, b in E]
            err = (
                [(Q * Q - dot(p, p)) // 2 for p in y]
                if positions
                else [-dot(p, sub(V[a], V[b])) for p, (a, b) in zip(y, E)]
            )
            ma = max(map(abs, err))
            if ma * 10**187 < Q * Q:
                break
            step = (R.T @ L.solve(np.array([v / (Q * Q) for v in err]))).reshape(-1, 3)
            for p, v in zip(Z, step):
                for j in range(3):
                    p[j] += lift(v[j])
        else:
            raise ValueError("correction stalled")
        print("position" if positions else "motion", k, "passes")
    obj = dict(Q=Q, X=X, V=V, T=T.tolist(), ids=ids.tolist())
    Path("frame.json").write_text(json.dumps(obj, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    rebuild()
