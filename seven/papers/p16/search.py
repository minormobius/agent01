"""Optional LP discovery. Only speeds.py certifies the inequalities."""

import numpy as np, json
from pathlib import Path
from scipy.optimize import linprog

P = Path(__file__).resolve().parent.parent / "p15"
z = json.loads((P / "rim32.json").read_text())
x = np.array(z["X"], float) / float(z["Q"])
T = np.array(z["T"])
edge = sorted({tuple(sorted((a, b))) for t in z["T"] for a, b in zip(t, t[1:] + t[:1])})
t = tuple(x[T].transpose(1, 0, 2))
normals = np.cross(t[1] - t[0], t[2] - t[0])
stars = [[] for _ in x]
links = [set() for _ in x]
for i, tri in enumerate(z["T"]):
    for a, b in zip(tri, tri[1:] + tri[:1]):
        stars[a].append(i)
        links[a].add(b)
        links[b].add(a)
H = [normals[q].sum(0) for q in stars]
F = sorted(set(range(85, 232)) - set(z["slow"]))
# Two useful supports found by removing stars admitting free motions.
ids0 = sorted(
    set(range(85)) - set([36, 43, 46, 47, 61, 62, 63, 74, 75, 79, 80, 81, 82, 83, 84])
)
ids1 = sorted(set(range(85)) - set([36, 46, 47, 61, 62, 63, 79, 80, 81, 82, 83, 84]))


def model(ids):
    n = len(ids)
    ix = {k: idx for idx, k in enumerate(ids)}
    edges = [(i, j) for i, j in edge if i in ix and j in ix]
    num = len(edges)
    m = num + sum(len(stars[i]) for i in ids)
    A = np.zeros((3 * n, m + 1))

    def put(i, j, v):
        k = 3 * ix[i]
        A[k : k + 3, j] = v

    for k, (i, j) in enumerate(edges):
        put(i, k, x[i] - x[j])
        put(j, k, x[j] - x[i])
    k = num
    for i in ids:
        for a in stars[i]:
            put(i, k, normals[a])
            k += 1
    A[:, -1] = np.hstack([H[i] for i in ids])
    return A, ix, num


def get(ids, j, eta=2):
    A, ix, num = model(ids)
    m = A.shape[1] - 1
    for i in sorted(links[j] & set(ids)):
        e = x[j] - x[i]
        sign = 1 if np.dot(e, np.array(z["V"][i], float)) > 0 else -1
        b = np.zeros(len(A))
        b[:3] = -eta * H[0]
        b[3 * ix[i] : 3 * ix[i] + 3] += sign * e
        al = linprog(
            np.r_[np.zeros(m), -1.0],
            A_eq=A,
            b_eq=b,
            bounds=[(-1e8, 1.0e8)] * num
            + [(0.0, 1.0e8)] * (m - num)
            + [(1.0e-10, 0.001)],
            method="highs-ds",
            options={
                "dual_feasibility_tolerance": 1.0e-9,
                "primal_feasibility_tolerance": 1.0e-9,
                "maxiter": 2000,
            },
        )
        if al.success:
            print(
                "success",
                len(ids),
                j,
                i,
                -al.fun,
                np.abs(al.x).max(),
                np.abs(A @ al.x - b).max(),
                flush=True,
            )
            return (i, sign, ids, al.x[-1], al.x[:-1])
    return None


D = 10**17
r = {}
for j in F:
    ids = [ids0, ids1]
    if j in (190, 194):
        ids = [ids0 + [{190: 115, 194: 117}[j]]]
    for v in ids:
        d = get(v, j)
        if d and d[3] > 1.0e-8 and max(abs(d[4])) < 1.0e6:
            i, sign, ids, eps, c = d
            r[str(j)] = [int(i), sign, ids, round(eps * D), [round(y * D) for y in c]]
            break
    else:
        print("FAIL", j)
for k in [115, 117]:
    print(k, np.linalg.svd(normals[stars[k]], compute_uv=False))
print("n", len(r))
Path("all.json").write_text(json.dumps(r, separators=(",", ":")))
