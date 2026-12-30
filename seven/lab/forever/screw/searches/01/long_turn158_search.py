"""Rebuild the three trees for the mandatory turn at 158."""

import json
from itertools import product
import numpy as np
from long_link import inner, angular_cover, search, Q, fans, rawA, tests, edges
from long_turn158 import source, obstacle, load, run, allowed, tip


def generate():
    pts, p = inner(source, 10**12)
    x = np.array([[a.lo / Q for a in vec] for vec in pts])

    def front(v):
        return {str(i): angular_cover(x, p, v, i) for i in fans[v][:2]}

    z = front(69)
    z["194"][2] = [[1, 125, 238], [-1, 0, 1]]
    z["158"][2] = [[1, 0, 12], [-1, 0, 69]]
    out = {"69": search(x, 69, z, paired=True, cutoff=59, edge_weight=0.4)}
    U = next(rawA(x, 194, [(35, 0), [], [obstacle]]))
    us = U[:, 1:] / U[:, :1]

    for v in (71, 58):
        a, b = (109, 92) if v == 71 else (92, 120)
        z = front(v)
        z[str(tip[v])][2] = allowed[v]
        extra = []

        def remote(A, B):
            M = edges(A)
            N = edges(B)
            H = A.flat[:, 1:]
            o = x[v]
            for i, (m, n) in enumerate(
                [(x[a, None] - o, M), (M, H), (H, N), (x[b, None] - o, N)]
            ):
                u, w, t = [np.array(q) for q in zip(*product(us, m, n))]
                f = np.stack([u * 0 + x[105], u, u * 0 + x[69]], 1)
                g = np.stack([u * 0 + o, w + o, t + o], 1)
                for k, r in enumerate([*tests(f, g), *tests(g, f)]):
                    if r.min() > 1.0e-8 or r.max() < -1.0e-8:
                        extra.append([i, k])
                        return True
            return False

        result = search(x, v, z, paired=True, cutoff=55, edge_weight=0.5, remote=remote)
        assert result is not None
        out[str(v)] = [result, extra]
    return json.loads(json.dumps(out))


if __name__ == "__main__":
    out = generate()
    assert out == load("turn158")
    print("all three trees and crossings reproduced")
    run(out)
