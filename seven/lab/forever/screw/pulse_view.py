"""Export sampled positions for the phone viewer. No part of the certificate uses this file."""

import json

from check import G, Q, cross, dot, here, one, realize, sub
from order import twist

from pulse import pose


def display(p):
    return [x.grid() / G for x in p]


def sample():
    data = json.loads((here / "pulse.json").read_text())
    X, levels, B, _, h = realize(data)
    dynamic = [74, 102, 103, 104]
    w = twist(h)
    frames = []
    for j in range(33):
        Y = pose(data, j, 32)
        p, q, r = (Y[t] for t, _ in B[141])
        n = cross(sub(q, p), sub(r, p))
        v = dot(n, (-w * p[1], w * p[0], one))
        frames.append({"xyz": [display(Y[t]) for t in dynamic], "value": v.lo / Q})
    return {
        "dynamic": dynamic,
        "block": B,
        "points": [display(p) for p in X],
        "levels": levels,
        "rise": data["rise"],
        "extra": data["extra"],
        "frames": frames,
    }


if __name__ == "__main__":
    path = here.parents[2] / "explore" / "pulse-data.js"
    path.write_text(
        "// Rounded samples from lab/forever/screw/pulse_view.py\nexport const pulse="
        + json.dumps(sample(), separators=(",", ":"))
        + "\n"
    )
