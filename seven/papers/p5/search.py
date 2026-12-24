"""Optional search for dual witnesses. Verification uses only check.py."""
import json
from pathlib import Path
import numpy as np
from scipy import sparse
from scipy.optimize import linprog

here = Path(__file__).resolve().parent
frames = here.parents[1] / "lab/refit/bridges/complete"
targets = {"side_6": [149, 2700, 97000, 2700000],
           "side_6b": [138, 5300, 270000, 10500000]}


def generate(name):
    data = json.loads((frames / name / "frame.json").read_text())
    x = np.array(data["X"][:1625], float) / float(data["Q"])
    t = np.array(data["T"][:2240])
    u, v, w = x[t].transpose(1, 0, 2)
    normals = np.cross(v - u, w - u)
    stars = [[] for p in x]
    neighbors = [set() for p in x]
    for j, triangle in enumerate(t):
        for i in triangle:
            stars[i].append(j)
            neighbors[i].update(triangle)

    def witness(center, k, q):
        ids, ring = [], {center}
        for level in range(k+1):
            ids.extend(sorted(ring))
            if level < k:
                ring = set.union(*(neighbors[i] for i in ring)) - set(ids)
        index = {i: j for j, i in enumerate(ids)}
        pairs = sorted((j, index[h]) for j, i in enumerate(ids)
                       for h in neighbors[i] if h in index and j < index[h])
        a, b = np.array(pairs).T
        e = x[ids][b] - x[ids][a]

        def col(ind):
            return (3 * ind[:, None] + np.arange(3)).ravel()

        edges = sparse.csr_matrix(
            (np.r_[e.ravel(), -e.ravel()],
             (np.tile(np.arange(len(e)).repeat(3), 2), np.r_[col(a), col(b)])),
            shape=(len(e), 3 * len(ids)))
        blocks = [normals[stars[i]] for i in ids]
        n = sparse.block_diag(blocks, format="csr")
        h = np.array([z.sum(axis=0) for z in blocks])
        root = np.r_[h[0], np.zeros(h.size - 3)]
        outer = h.copy()
        outer[:-len(ring)] = 0
        objective = outer.ravel() / len(ring) - q * root - 1e-5 * h.ravel()
        z = linprog(objective, A_ub=-n, b_ub=np.zeros(n.shape[0]),
                    A_eq=sparse.vstack([edges, root]), b_eq=np.r_[np.zeros(len(e)), 1],
                    bounds=(None, None), method="highs-ds",
                    options={"primal_feasibility_tolerance": 1e-9,
                             "dual_feasibility_tolerance": 1e-9})
        assert z.success and z.fun > 0
        beta = -z.ineqlin.marginals
        beta[:7] += z.fun
        return [round(y * 10**12) for y in np.r_[z.eqlin.marginals[:-1], beta]]

    return [[witness(i, k, targets[name][k - 2] / 100) for i in range(count)]
            for k, count in enumerate((85, 29, 8, 1), 2)]


if __name__ == "__main__":
    rows = {name: generate(name) for name in targets}
    (here / "duals.json").write_text(json.dumps(rows, separators=(",", ":")) + "\n")
