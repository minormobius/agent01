"""Replay the successful numerical path from 62 fans to all 89 edge tips.

Requires the shared library built from long_contact.cpp, NumPy and SciPy.
The integer proof in long_rim.py is independent of this discovery path.
"""

import argparse
from pathlib import Path

import numpy as np
import long_relax as fit
from long_search import here, json, rows, save
from long_rim import geometry

# Tip, phase in turns/4096, initial contact weight, displacement of the new point.
MOVES = [
    (227, 2130, 1.4, [0.16693218169247268, 0.0931301110429067, -0.01909998103141746]),
    (174, 59, 1.4, [0, 0, 0]),
    (154, 1308, 0.45, [0.1150395659480713, -0.02091624394108007, 0.08533928158538567]),
    (192, 3702, 1.4, [0, 0, 0]),
]
# The remaining angles on an 8192 grid require no joint relaxation.
DIRECT = {
    146: 3552,
    180: 3032,
    178: 2726,
    157: 3904,
    226: 24,
    215: 7041,
    210: 40,
    185: 1459,
    197: 2151,
    188: 1834,
    160: 4079,
    198: 2951,
    181: 3669,
}


def initial(x, tip, phase, grid):
    a, b = [fit.at(x, k) for k in rows[tip]]
    u = b - a
    v = np.cross(u, [0, 0, 1.0])
    v /= np.linalg.norm(v)
    w = np.cross(u, v)
    angle = phase * (2 * np.pi / grid)
    return (a + b) * 0.5 + np.sqrt(0.75) * (np.cos(angle) * v + np.sin(angle) * w)


def rebuild():
    old = json.loads((here / "long_shift.json").read_text())
    x = fit.targets(old)
    tips = []
    for tip, phase, weight, jitter in MOVES:
        x[tip] = initial(x, tip, phase, 4096) + jitter
        tips.append(tip)
        m = fit.Model(old["extra"], tips)
        m.use(m.all[1:])
        x, f = m.fit(x, eps=0.0004, damp=0.008, steps=36, weight=weight)
        for eps in [0.00014, 0.000035]:
            if f < 1.0e-18:
                break
            x, f = m.fit(x, eps=eps, damp=0.00015, steps=43)
        print("tip", tip, "squared residual", f)
        if f >= 1.0e-18:
            raise ArithmeticError("numerical replay left the reference path")
    for tip, phase in DIRECT.items():
        x[tip] = initial(x, tip, phase, 8192)
        tips.append(tip)
    result = fit.record(x, old["extra"])
    result["wings"] = {
        str(i): np.rint(x[i] * result["grid"]).astype(int).tolist()
        for i in sorted(tips)
    }
    geometry(result, 50000)
    return result


def paired():
    """Refit all points except the spine, reconstituting exact inputs between steps."""
    data = json.loads((here / "long_rim.json").read_text())
    trials = [
        (
            137,
            [226, 363, 364],
            [
                [-3.078462105655573, -0.03247781114605118, 1.6604641748628932],
                [-3.0102265787156446, -0.09737724815382658, 1.681729125478928],
                [-3.7007282904842786, -0.8032805252478498, 1.5239066003676347],
            ],
            0.0006,
            1.0,
        ),
        (
            65,
            [188, 154, 243],
            [
                [-2.7742003182615322, -1.8158102989319156, 0.11189332266619834],
                [-2.779518963798604, -1.3427748602029355, -0.2654601910737608],
                [-1.8663516687231676, -1.397354367125991, 0.13845386987070182],
            ],
            0.0015,
            1.5,
        ),
    ]
    for v, vertices, seed, eps, weight in trials:
        x = fit.targets(data)
        # Project each extra guide to its rim circle.
        for key, p in data["wings"].items():
            i = int(key)
            a, b = [fit.at(x, k) for k in rows[i]]
            h = (a + b) / 2
            w = np.array(p) / data["grid"] - h
            w -= ((b - a) @ w) * (b - a)
            x[i] = h + w * np.sqrt(0.75) / np.linalg.norm(w)
        x[vertices] = seed
        selected = data["extra"] + [v]
        tips = set(map(int, data["wings"])) - set(fit.ids(selected))
        m = fit.Model(selected, tips)
        m.use(m.all[1:])
        for e, damp, w, steps in [
            (eps, 0.007, weight, 42),
            (0.0002, 0.00012, 1.0, 39),
            (0.00003, 0.00012, 1.0, 39),
        ]:
            x, f = m.fit(x, eps=e, damp=damp, weight=w, steps=steps)
            if f < 1.0e-17:
                break
        print("center", v, "squared residual", f)
        if f >= 1.0e-17:
            raise ArithmeticError("numerical replay left the reference path")
        data = fit.record(x, selected)
        data["wings"] = {
            str(i): np.rint(x[i] * data["grid"]).astype(int).tolist()
            for i in sorted(tips)
        }
    geometry(data, 50000)
    return data


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("library", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument(
        "--pair",
        action="store_true",
        help="start from long_rim.json and close 137 and 65",
    )
    args = ap.parse_args()
    if args.output.exists():
        ap.error("choose a new output file")
    fit.lib = fit.load_library(args.library)
    result = paired() if args.pair else rebuild()
    reference = "long_pair.json" if args.pair else "long_rim.json"
    save(result, args.output)
    print(
        "matches committed witness",
        result == json.loads((here / reference).read_text()),
    )
