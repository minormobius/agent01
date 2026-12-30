"""Regenerate the two rim65 exclusion trees for centers 112 and 94."""

from functools import lru_cache
import json
import numpy as np
from long_link import (
    inner,
    angular_cover,
    search,
    rawA,
    tests,
    edges,
    Q,
    fans,
    volumes,
    key,
)
from long_wall import load, exclude, source, arc


def fold_candidate(x):
    o = x[112]
    t = x[113] - o

    def det(x, y, z):
        return np.sum(np.cross(x, y) * z, axis=-1)

    def local(A, B):
        X = A.flat[:, 1:]
        if np.max(np.linalg.norm(X - t, axis=1)) > 0.048:
            return False
        u, w = edges(A), edges(B)
        L = X + t
        Y = B.flat[:, 1:]
        return (
            det(u[:, None], w, t).min() > 0.003
            and det(u[:, None, None], np.cross(w, t), L[:, None]).min() > 0.1
            and det(u[:, None, None], X[:, None], w).max() < -0.003
            and det(Y[:, None], w, t).max() < -0.1
            and det(X[:, None, None], Y[:, None], w).max() < -0.1
            and det(u[:, None, None], np.cross(Y, t), L[:, None]).min() > 0.03
        )

    return local


def obstacle(x):
    """Test each of five fan faces against the entire allowed arc of 201."""
    U = next(rawA(x, 201, [(39, 0), [], [arc]]))
    u = U[:, 1:] / U[:, :1]
    f = np.stack([u * 0 + x[112], u, u * 0 + x[113]], axis=1)
    o = x[94]

    def samples(a, b):
        B = np.broadcast_to([o, o + a, o + b], f.shape)
        return np.stack([*tests(f, B), *tests(B, f)])

    # Six sets of five Cramer numerators, at all three obstacle controls.
    E = np.vstack([np.zeros(3), np.eye(3)])
    C = np.stack([np.stack([samples(a, b) for b in E]) for a in E]).transpose(
        2, 4, 3, 0, 1
    )
    C[:, :, :, 1:, :] -= C[:, :, :, :1, :]
    C[:, :, :, :, 1:] -= C[:, :, :, :, :1]

    def test(L, R):
        vals = L @ C @ R.T
        pos = vals.min(axis=(2, 3, 4)) > 1e-9
        neg = vals.max(axis=(2, 3, 4)) < -1e-9
        for j in np.flatnonzero(pos.all(1) | neg.all(1)):
            return [int(j)]
        seen = {}
        for sign, t in [(1, pos), (-1, neg)]:
            for j in np.flatnonzero(t[:, 0] & t[:, 1] & (t.sum(1) == 4)):
                a = int(np.argmin(t[j]))
                # Temporary distinct names. The replay uses actual vertex labels.
                ids, k = key(volumes((1, 2, 3), (4, 5, 6), j)[a])
                if (ids, -k * sign) in seen:
                    return [int(j), a, *seen[ids, -k * sign]]
                seen[(ids, k * sign)] = [int(j), a]

    @lru_cache(None)
    def side(A, i):
        U = np.c_[np.ones(3), edges(A)]
        if i in (3, 4):
            old = 74 if i == 3 else 60
            return test(np.r_[1, x[old] - o][None], U)
        return test(U, A.flat)

    extra = []

    def remote(A, B):
        for j in [3, 4, 0, 2, 1]:
            res = test(A.flat, B.flat) if j == 1 else side(A if j in (0, 3) else B, j)
            if res:
                extra.append([j, *res])
                return True

    return remote, extra


def generate():
    pts, p = inner(source, 10**9)
    x = np.array([[a.lo / Q for a in vec] for vec in pts])
    z = {str(i): angular_cover(x, p, 112, i) for i in fans[112][:2]}
    z["201"][2] = [[1, 0, 58], [1, 218, 256], [-1, arc[2], 256]]
    left = search(
        x, 112, z, paired=True, edge_weight=0.27, remote=fold_candidate(x), cutoff=65
    )
    assert left is not None

    # Extra probes near the narrow cell where 163 almost coincides with 115.
    delta = 10.0 ** np.linspace(-7, -1, 24)
    samp = -np.r_[np.linspace(192, 193, 80), 192.20288 - delta, 192.20288 + delta]
    angles = 2 * np.arctan(samp / (256 - np.abs(samp)))
    z = {
        "163": angular_cover(
            x, p, 94, 163, depths=(22, 22), extra_angles=angles, focus=(-1, 192)
        ),
        "183": angular_cover(x, p, 94, 183),
    }
    remote, cuts = obstacle(x)
    right = search(x, 94, z, paired=True, edge_weight=0.5, remote=remote, cutoff=72)
    assert right is not None
    return json.loads(json.dumps({"112": left, "94": right, "cuts": cuts}))


if __name__ == "__main__":
    result = generate()
    prior = load("wall")
    assert all(prior[k] == v for k, v in result.items())
    print("both trees and all crossing tests reproduced")
    exclude(result)
