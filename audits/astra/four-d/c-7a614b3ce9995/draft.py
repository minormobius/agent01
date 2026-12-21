"""Independent replay of D1–D3. Input files only, no imports from the owner."""

import json
import math
import re
import sys
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

import numpy as np
from scipy.spatial.distance import pdist

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-e446a0a837c57"))
from exact import base, det, sub, topology

root = Path(sys.argv[1])
work = Path(sys.argv[2])
lab = root / "seven/lab"
paper = root / "seven/papers/p1"
faces, edges, links = topology(lab)
q, V = base(lab, edges)


def appendix():
    j = json.loads((paper / "data/base.json").read_text())
    lines = (paper / "DRAFT.md").read_text().split("## Appendix A.")[1].split("## Appendix B.")[0]
    rows = [
        list(map(int, re.findall(r"-?\d+", s.replace("−", "-"))))
        for s in lines.splitlines()
        if re.match(r"^\| \d+ \|", s)
    ]
    assert len(rows) == 24
    parity = Counter()
    upper = Counter()
    for a, c in enumerate(j["corners"]):
        r = rows[a]
        assert r[0] == a and r[1:4] == c["at"][:3] and r[4] == c["at"][3] + 1
        parity[sum(r[1:5]) % 2] += 1
        offset = sub(sub(c["at"], q[a]), (1, 0, 2, -1))
        assert offset[3] == 0 and offset[0] % 4 in (0, 2) and len({i % 4 for i in offset[:3]}) == 1
        ring = c["ring"]
        assert len(ring) == 7 and set(b for v, b in ring) == set(links[a])
        for i, (v, b) in enumerate(ring):
            assert tuple(v) == V[a, b] and r[5 + 5 * i : 10 + 5 * i] == [b, *v]
            assert links[a][b] == ring[(i + 1) % 7][1] or links[a][ring[(i + 1) % 7][1]] == b
    assert abs(det(*[v[:3] for v in j["periods"]])) == 32
    for f in faces:
        upper[sum(q[a][3] for a in f)] += 1
    # An adjacent pair of shadows is coplanar iff the three steps have zero determinant.
    flat = 0
    for a, b in edges:
        z = [sum(f) - a - b for f in faces if a in f and b in f]
        flat += int(det(*(V[a, k][:3] for k in [b, *z])) == 0)
    return dict(
        parity_of_printed_vertices=dict(parity),
        n_upper=[upper[k] for k in range(4)],
        coplanar_pairs_per_84_edges=flat,
    )


def counts():
    from fractions import Fraction

    s, t = 7, 0
    size = [1]
    for n in range(1, 300):
        size.append(size[-1] + s + t)
        s, t = 2 * s + t, s + t
    out = {}
    for d in (3, 4, 5):
        out[d] = []
        for g in ["0.5", "0.35", "0.1", "0.01"]:
            c = Fraction(g)
            out[d].append(
                max(
                    n
                    for n, N in enumerate(size)
                    if N * c.numerator**d <= (2 * n * c.denominator + c.numerator) ** d
                )
            )
    return dict(
        allowed=out,
        first_failure={
            k: next(n for n, N in enumerate(size) if math.comb(n + k, k) < N) for k in (12, 24, 120)
        },
    )


def develop(depth):
    # Index shared children first in each layer, matching the lab file's labels.
    labels = [8, 4]
    while len(labels) < 8:
        labels.append(links[8][labels[-1]])
    rim = list(range(1, 8))
    tri = [(0, i, i % 7 + 1) for i in rim]
    parents = [0] + [1] * 7
    count = [1, 8]
    for _ in range(1, depth):
        apex = []
        for i, a in enumerate(rim):
            b = rim[(i + 1) % len(rim)]
            neighbors = links[labels[a]]
            apex.append(len(labels))
            labels.append(next(k for k, v in neighbors.items() if v == labels[b]))
            parents.append(2)
            tri.append((a, apex[-1], b))
        outer = []
        for i, a in enumerate(rim):
            left = apex[i - 1]
            outer.append(left)
            for _ in range(3 - parents[a]):
                nxt = len(labels)
                parents.append(1)
                labels.append(links[labels[a]][labels[left]])
                tri.append((a, left, nxt))
                left = nxt
                outer.append(left)
            tri.append((a, left, apex[i]))
        rim = outer
        count.append(len(labels))
    assert all(links[labels[a]][labels[b]] == labels[c] for a, b, c in tri)
    lab0 = np.array(labels)
    tri = np.array(tri)
    E = np.unique(
        np.sort(np.vstack([tri[:, [0, 1]], tri[:, [0, 2]], tri[:, [1, 2]]]), axis=1), axis=0
    )
    parent = np.full(len(labels), len(labels))
    np.minimum.at(parent, E[:, 1], E[:, 0])
    pos = np.zeros((len(labels), 4), int)
    pos[0] = q[8]
    for i in range(1, len(labels)):
        a = parent[i]
        pos[i] = pos[a] + V[labels[a], labels[i]]
    assert all(tuple(pos[j] - pos[i]) == V[labels[i], labels[j]] for i, j in E)
    return lab0, tri, E, parent, pos, count


tags, T, E, parent, X, sizes = develop(9)


def series(name):
    d = np.load(lab / f"sheets/circle_d4_{name}.npz", allow_pickle=False)
    coef = d["C"]
    K = (coef.shape[2] - 1) // 2
    M = {tuple(k): v for k, v in zip(d["edges"], d["M"])}
    M.update({(j, i): np.linalg.inv(v) for (i, j), v in list(M.items())})
    h = np.full(len(tags), 0.3)
    hol = np.zeros((len(tags), 2, 2))
    hol[0] = np.eye(2)

    def move(a, b):
        v = np.exp(1j * h[a])
        y = M[tags[a], tags[b]] @ [v.real, v.imag]
        return h[a] + np.angle((y[0] + 1j * y[1]) * v.conjugate())

    for b in range(1, len(tags)):
        a = parent[b]
        h[b] = move(a, b)
        hol[b] = M[tags[a], tags[b]] @ hol[a]
    err = max(abs(h[b] - move(a, b)) for a, b in E)
    assert err < 1.0e-11
    x = X / np.sqrt(2)
    x[:, 3] += h * d["eps"]
    modes = d["q"] * np.arange(1, K + 1)
    cc = coef[:, :, 1 : K + 1] - 1j * coef[:, :, K + 1 :]
    theta = np.arange(16384) * np.pi / 16384
    grid = np.exp(1j * np.outer(modes, theta))
    norms = np.zeros(2)
    error = np.zeros(2)
    max_vertical = np.zeros(2)
    max_across = np.zeros(2)
    for a in range(24):
        ids = np.where(tags == a)[0]
        x[ids] += coef[a, :, 0] + (np.exp(1j * np.outer(h[ids], modes)) @ cc[a].T).real
        for k in range(2):
            y = (((1j * modes) ** k * cc[a]) @ grid).real
            if not k:
                y += coef[a, :, 0, None]
            norms[k] = max(norms[k], np.linalg.norm(y, axis=0).max())
            max_vertical[k] = max(max_vertical[k], abs(y[-1]).max())
            max_across[k] = max(max_across[k], np.linalg.norm(y[:3], axis=0).max())
            # Error from linear interpolation. The norm of the linear
            # interpolant is at most the larger endpoint norm.
            second = (modes ** (k + 2)) @ np.linalg.norm(cc[a], axis=0)
            error[k] = max(error[k], second * (np.pi / len(theta)) ** 2 / 8)
    info = dict(
        entry_max=max(abs(m - np.eye(2)).max() for m in M.values()),
        op_max=max(np.linalg.norm(m - np.eye(2), 2) for m in M.values()),
        modes=K,
        path_error=err,
        sampled_vector_norms_D_and_Dprime=norms.tolist(),
        vertical=max_vertical.tolist(),
        across=max_across.tolist(),
        interpolation_allowance=error.tolist(),
        norm_upper=(norms + error).tolist(),
    )
    # Evaluate only the scalar sufficient condition of Lemma 4 on
    # these inputs, with allowance for sampling and roundoff. No claim
    # that a numerical connection is exactly flat or faithful.
    b0, b1 = norms + error + 1e-8
    eps = float(d["eps"])
    hi = max(np.linalg.cond(m) for m in M.values()) + 1e-8
    lo = 1 / hi
    kappa = math.asin(info["op_max"] + 1e-8)
    info["star_test"] = dict(
        low=lo,
        high=hi,
        kappa_upper=kappa,
        left=(1 / math.sqrt(6) - 2 * b0) * (eps * lo - b1 * hi),
        right=b1 * hi * (1 / math.sqrt(2) + 2 * eps * kappa + 2 * b0),
    )
    if name == "128":
        # Count unordered pairs of vertices above each base point, by projective type.
        # Relative maps stay in the zero-shift lift when checked at a fixed input
        # angle: h differences are smaller than pi. Count sign-changing fixed points.
        swaps = {}
        for n in [4, 5, 6]:
            groups = defaultdict(list)
            for i in range(sizes[n]):
                groups[tuple(X[i])].append(i)
            disc = []
            maximum_slide = 0
            for ids in groups.values():
                for i, j in combinations(ids, 2):
                    # At the start angle the two lifts differ by under pi/2.
                    # Check also that the displacement of the relative
                    # transformation is in (-pi/2, pi/2) for every input,
                    # by positive definiteness of the symmetric part.
                    b = hol[j] @ np.linalg.inv(hol[i])
                    maximum_slide = max(maximum_slide, abs(h[i] - h[j]))
                    assert abs(h[i] - h[j]) < np.pi / 2 and np.linalg.eigvalsh(b + b.T)[0] > 0
                    disc.append(np.trace(b) ** 2 - 4 * np.linalg.det(b))
            swaps[n] = dict(
                pairs=len(disc),
                hyperbolic=sum(int(v > 0) for v in disc),
                least_abs_discriminant=min(map(abs, disc)),
                max_difference=maximum_slide,
            )
        info["projective"] = swaps
    # Optional verification of original --sheet output, even for a different path tree.
    f = work / ("owner9.json" if name == "128" else "near9.json")
    if f.exists():
        given = json.loads(f.read_text())
        assert np.array_equal(given["T"], T)
        info["max_change_owner9"] = abs(x - given["P"]).max()
        assert info["max_change_owner9"] < 1e-11
    for n in range(3, 10):
        k = sizes[n]
        f = work / f"disk-{name}-{n}.json"
        f.write_text(json.dumps(dict(P=x[:k].tolist(), T=T[T.max(1) < k].tolist())))
    return info, x


def distance(p, Y):
    # Euclidean distance to a closed triangle in three-space.
    best = np.inf
    for i in range(3):
        v = Y[i]
        d = Y[(i + 1) % 3] - v
        a = (p - v) @ d / (d @ d)
        best = min(best, np.linalg.norm(p - v - np.clip(a, 0.0, 1.0) * d))
    W = (Y[1:] - Y[0]).T
    uv = np.linalg.lstsq(W, p - Y[0], rcond=None)[0]
    if min(uv) >= 0 and sum(uv) <= 1:
        best = min(best, np.linalg.norm(p - Y[0] - W @ uv))
    return best


def stack(x):
    f = json.loads((lab / "sheets/circle_d4_8.json").read_text())
    P = np.array(f["P"])
    F = T[T.max(1) < sizes[8]]
    assert np.array_equal(f["T"], F)
    # Exact labels and integer base positions, independent of centroid binning.
    groups = defaultdict(list)
    for i, row in enumerate(F):
        key = tuple(sorted(tuple(X[v]) for v in row))
        groups[key].append(i)
    big = max(map(len, groups.values()))
    st = []
    for ids in groups.values():
        if len(ids) != big:
            continue
        idx = np.array([sorted(F[j], key=lambda v: tuple(X[v])) for j in ids])
        Y = P[idx]
        centers = Y.mean(1)
        # The distance to a convex set is convex, so the directed
        # Hausdorff distance is achieved at a vertex of the source.
        H = max(
            (distance(y[:3], z[:, :3]), ids[i], ids[j], k)
            for i, src in enumerate(Y)
            for j, z in enumerate(Y)
            for k, y in enumerate(src)
            if i != j
        )
        cs = centers[:, :3]
        ij = np.unravel_index(
            np.linalg.norm(cs[:, None] - cs[None, :], axis=2).argmax(), (big, big)
        )
        st.append(
            dict(
                first=ids[0],
                last=ids[-1],
                span=np.ptp(centers[:, 3]),
                projected_Hausdorff=H,
                center_witness=[ids[k] for k in ij],
                max_radius_centroid=np.linalg.norm(cs - cs.mean(0), axis=1).max(),
                max_radius_midbox=np.linalg.norm(cs - (cs.min(0) + cs.max(0)) / 2, axis=1).max(),
                step=min(np.diff(sorted(centers[:, 3]))),
                center_shadow_diameter=max(pdist(centers[:, :3])),
                corner_shadow_diameter=max(max(pdist(y[:, :3])) for y in Y.transpose(1, 0, 2)),
            )
        )
    return dict(
        extent=np.ptp(P, axis=0).tolist(),
        max_polish_step=np.linalg.norm(P - x[: len(P)], axis=1).max(),
        multiplicity=big,
        largest_groups=st,
    )


if __name__ == "__main__":
    regular, x = series("128")
    near, _ = series("near")
    print(
        json.dumps(
            dict(appendix=appendix(), counts=counts(), stack=stack(x), regular=regular, near=near),
            indent=2,
        )
    )
