"""Rediscover the five trees used to rule out 71 with 58."""

from functools import lru_cache
from itertools import product
import json
import numpy as np
from long_link import inner, angular_cover, search, edges, rawA, tests, fans, Q
from long_foldpair import source, den, allowed, tip, short, exclude, load


def generate():
    pts, point = inner(source, den)
    x = np.array([[a.lo / Q for a in vec] for vec in pts])
    out = {}
    for v in [58, 71]:
        front = {str(j): angular_cover(x, point, v, j) for j in fans[v][:2]}
        entry = front[str(tip[v])]
        keep = []
        for s, l, h in entry[2]:
            for t in range(l, h):
                if any(b == s and i <= t < j for b, i, j in [short, *allowed[v]]):
                    continue
                if keep and keep[-1][0] == s and keep[-1][-1] == t:
                    keep[-1][2] = t + 1
                else:
                    keep.append([s, t, t + 1])
        entry[2] = keep
        # Materialize a copy before changing this front in the next search.
        out[str(v)] = json.loads(
            json.dumps(search(x, v, front, paired=True, cutoff=65))
        )
        entry[2] = [short]
        t = x[37 if v == 71 else 43] - x[v]

        def near(A, B):
            if np.linalg.norm(A.flat[:, 1:] - t, axis=1).max() > 0.008:
                return False
            if v == 71 and np.min(edges(A) @ np.cross(t, x[24] - x[v])) < 0.04:
                return False
            return True

        out["near" + str(v)] = search(x, v, front, paired=True, cutoff=68, remote=near)

    front = {str(j): angular_cover(x, point, 58, j) for j in fans[58][:2]}
    front["181"][2] = [[-1, 114, 115]]
    U = next(rawA(x, 160, [(24, 0), [], allowed[71]]))
    u = U[:, 1:] / U[:, :1]

    @lru_cache(None)
    def remote(A):
        X = A.flat[:, 1:] + x[58]
        J = edges(A) + x[58]
        a, b, c = map(np.array, zip(*product(u, J, X)))
        f = np.stack([a * 0 + x[71], a, a * 0 + x[92]], 1)
        g = np.stack([a * 0 + x[58], b, c], 1)
        return any(
            h.min() > 1e-8 or h.max() < -1e-8 for h in [*tests(f, g), *tests(g, f)]
        )

    out["pierce"] = search(
        x, 58, front, paired=True, cutoff=52, remote=lambda A, B: remote(A)
    )
    return json.loads(json.dumps(out))


if __name__ == "__main__":
    result = generate()
    exclude(result)
    prior = load("foldpair")
    prior.pop("witness")
    assert result == prior
    print("all five trees reproduced")
