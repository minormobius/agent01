"""Export roundoff-level display samples for gaps.html. Not used in the proof."""

import json

from check import G, add, choose, here, reconstruct, scale, sub
from gates import gap, template
from locks import signs
from strip import rim, shifted


def show(p):
    return [u.grid() / G for u in p]


def export():
    data = json.loads((here / "gates.json").read_text())
    X, D, B, move, _h = reconstruct(data, *template(data))
    R = rim(B)

    def pt(k):
        v, j = k
        return move(X[v], j)

    samples = {}
    for key, records in data["cuts"]["500"].items():
        t = int(key)
        C = gap(R, t)
        triple = list(map(pt, C))
        fan = [shifted(f, -j) for f in B for v, j in f if v == t]
        trials = []
        for s, (side, u, j, i) in zip((1, -1), records):
            w = choose(triple, s, 1)
            new = [triple[0], triple[side + 1], w]
            old = list(map(pt, shifted(B[i], j)))
            if u < 3:
                edge = [old[u], old[(u + 1) % 3]]
                face = new
            else:
                edge = [new[u - 3], w]
                face = old
            a, b = signs(face, edge)[:2]
            if a.hi < 0:
                a, b = -a, -b
            x = add(edge[0], scale(sub(edge[1], edge[0]), a * (a - b).inv()))
            trials.append(
                {
                    "point": show(w),
                    "obstacle": list(map(show, old)),
                    "piercing": show(x),
                    "index": i,
                    "step": j,
                    "side": side,
                    "edge": u,
                }
            )
        samples[key] = {"fan": fan, "ends": C, "trials": trials}
    return {
        "points": list(map(show, X)),
        "levels": D,
        "faces": B,
        "rise": data["rise"],
        "sites": samples,
    }


if __name__ == "__main__":
    dest = here.parents[2] / "explore" / "gaps-data.js"
    dest.write_text(
        "// Rounded display data from lab/forever/screw/gates_view.py\nexport const gaps="
        + json.dumps(export(), separators=(",", ":"))
        + "\n"
    )
