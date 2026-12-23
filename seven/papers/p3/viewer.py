from audit import geometric_exclusions, load, loops, surface
from band import orientation
from verify import triangulation
from collections import Counter
from pathlib import Path
import json, math


def build():
    z = load("frame")
    a = load("before")
    X = z["X"]
    T = [tuple(q) for q in z["T"]]
    Q = z["Q"]
    C = triangulation(a)
    I = z["ids"]
    D = {orientation(q): i for i, q in enumerate(C)}
    look = [D.get(orientation(tuple(I[j] for j in f)), -1) for f in T]
    _, _, [boundary] = surface(617, T[:847])
    assert len(boundary) == 385
    route = loops(a)
    strips = []
    start = 1725
    for s, path in zip(a["strips"], route):
        stop = start + s["L"] + 2
        strips.append([start, stop, s["anchors"], path])
        start = stop
    layer = [
        -1 if k < 0 else next(j for j, n in enumerate([0, 7, 35, 112, 315, 847, 2240]) if k < n)
        for k in look
    ]
    counts = [sum(i in t for t in T) for i in boundary]
    old = [sum(i in t for t in T[:2544]) for i in boundary]

    def coords(w):
        return [[round(v / w["Q"], 12) for v in p] for p in w["X"]]

    def direction(v):
        x, y, z = [k / Q for k in v]
        return [math.atan2(x, y), math.atan2(z, math.hypot(x, y))]

    pure = geometric_exclusions(a)
    print("New fans", sum(b == 7 and a != 7 for a, b in zip(old, counts)), "bands", Counter(layer))
    dirs = [direction(z["V"][i]) for i in boundary]
    f = surface(len(X), T, True)[0]
    return dict(
        openEnds={i: [f[i][0], f[i][-1]] for i in boundary if len(f[i]) == 7},
        x=coords(z),
        prev=coords(a),
        t=T,
        bands=layer,
        strips=strips,
        ring=boundary,
        counts=counts,
        old=old,
        pure=pure,
        dirs=dirs,
        tipStart=start,
    )


if __name__ == "__main__":
    page = Path("lab.in").read_text()
    for name, file in [
        ("STYLE", "base.css"),
        ("CAMERA", "camera.js"),
        ("DRAW", "draw.js"),
        ("SCRIPT", "lab.js"),
    ]:
        page = page.replace("@" + name + "@", Path(file).read_text())
    data = build()
    for k, v in {
        "NEW": data["counts"].count(7) - 201,
        "TOTAL": data["counts"].count(7),
        "ADDED": len(data["t"]) - 2544,
        "SIX": data["bands"].count(6),
        "MISSING": 1393 - data["bands"].count(6),
        "THROUGH": len(data["t"]) - 635,
    }.items():
        page = page.replace("@" + k + "@", format(v, ","))
    Path("paper.html").write_text(page.replace("@DATA@", json.dumps(data, separators=(",", ":"))))
