"""Rounded positions and velocities for the two views of each anchored flex."""

from tiling import h, here, json, order, read, tree
from math import pi, cos, sqrt
from cmath import exp
import sys


def chart():
    # Develop the regular {3,7} in the Poincare disk. Keep angles but space
    # the combinatorial rings evenly so that the outer layers are legible.
    c = cos(2 * pi / 7)
    step = sqrt(2 * c - 1)
    angle = exp(2j * pi / 7)
    P = {0: 0j, 1: complex(step)}
    for i, link in order.items():
        a = P[i]
        b = next(j for j in link if j in P)
        v = (P[b] - a) / (1 - a.conjugate() * P[b])
        for k in range(7):
            u = v * angle**k
            z = (u + a) / (1 + a.conjugate() * u)
            j = link[(link.index(b) + k) % 7]
            assert abs(P.setdefault(j, z) - z) < 1.0e-8
    out = []
    for i in range(1625):
        z = P[i] * h[i] / abs(P[i]) if i else 0j
        out.append([round(z.real, 7), round(z.imag, 7), 0])
    return out


def vectors(rows, scale):
    return [[float("%.10g" % (a / scale)) for a in p] for p in rows]


def frame(tag):
    z = read(tag)
    trials = {}
    for r in [87, 257] if tag == "C" else [287, 611]:
        name = tag + str(r)
        v = json.loads((here / (name + ".json")).read_text())
        assert r == v["r"]
        rows = tree(r, v["p"], v["o"], 13)
        trials[name] = dict(
            r=r,
            slot=v["p"],
            W={i: w for i, w in zip(v["U"], vectors(v["U"].values(), 10**65))},
            levels=[[[i, p] for i, p, k in row] for row in rows[1:] if row],
        )
    return dict(
        P=vectors(z["X"], z["Q"]),
        U=vectors(z["V"][:1625], z["Q"]),
        T=z["T"],
        trials=trials,
    )


data = dict(C=frame("C"), D=frame("D"), map=chart())
body = json.dumps(data, separators=(",", ":")) + "\n"
if "--check" in sys.argv:
    assert (here / "view.json").read_text() == body
else:
    (here / "view.json").write_text(body)
