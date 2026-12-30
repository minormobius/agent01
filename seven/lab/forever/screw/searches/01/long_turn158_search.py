"""Rebuild the six trees for the mandatory changes at 158 and 156."""

import json
from itertools import product
import numpy as np
from long_link import inner, angular_cover, search, Q, fans, rawA, tests, edges
from long_turn156 import arcs, force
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

    def against(v, z, a, b, left, right, edge, top, arc):
        U = next(rawA(x, edge, [(top, 0), [], [arc]]))
        us = U[:, 1:] / U[:, :1]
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
                f = np.stack([u * 0 + x[left], u, u * 0 + x[right]], 1)
                g = np.stack([u * 0 + o, w + o, t + o], 1)
                for k, r in enumerate([*tests(f, g), *tests(g, f)]):
                    if r.min() > 1.0e-8 or r.max() < -1.0e-8:
                        extra.append([i, k])
                        return True
            return False

        result = search(x, v, z, paired=True, cutoff=55, edge_weight=0.5, remote=remote)
        assert result is not None
        return [result, extra]

    for v in (71, 58):
        a, b = (109, 92) if v == 71 else (92, 120)
        z = front(v)
        z[str(tip[v])][2] = allowed[v]
        out[str(v)] = against(v, z, a, b, 105, 69, 194, 35, obstacle)
    trees = []
    for arc in arcs:
        z = front(69)
        z["194"][2] = [[1, 125, 238], [-1, 0, 1]]
        z["158"][2] = [[1, 12, 126], [1, 213, 231]]
        trees.append(against(69, z, 105, 90, 67, 110, 156, 38, arc))
    return json.loads(json.dumps([out, trees]))


if __name__ == "__main__":
    out, trees = generate()
    assert out == load("turn158")
    assert trees == load("turn156")["trees"]
    print("all six trees and crossings reproduced")
    run(out)
    force({"trees": trees})
