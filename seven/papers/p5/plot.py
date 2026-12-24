"""Embedded illustrative data from the supplied fields. No optimization."""
from pathlib import Path
import json
from math import exp
from argparse import ArgumentParser
from crossings import samples

here = Path(__file__).resolve().parent
lab = here.parents[1] / "lab"
parser = ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()


def ratios(name):
    if name.startswith("side"):
        z = json.loads((lab / "refit/bridges/complete" / name / "frame.json").read_text())
        p, u = ([[v/z["Q"] for v in a] for a in z[key][:1625]] for key in ("X", "V"))
        t = z["T"][:2240]
    else:
        z = json.loads((lab / "sheets" / (name+".json")).read_text())
        p, t = z["P"], z["T"]
        u = [[v*exp(w) for v in a] for a, w in zip(z["U"], z["logU"])]
    neighbors = [set() for _ in p]
    gap = [0.0]*len(p)
    degree = [0]*len(p)
    for f in t:
        a, b, c = f
        x, y = ([s-r for s,r in zip(p[j],p[a])] for j in (b,c))
        normal = [x[j-2]*y[j-1]-x[j-1]*y[j-2] for j in range(3)]
        for i in f:
            neighbors[i].update(f)
            degree[i] += 1
            g = sum(v*w for v,w in zip(normal,u[i]))
            assert g > 0
            gap[i] += g
    seen, ring, series = {0}, {0}, []
    while True:
        ring = set.union(*(neighbors[i] for i in ring))-seen
        if not ring or any(degree[i] < 7 for i in ring):
            break
        seen.update(ring)
        series.append([float(format(gap[i]/gap[0], ".11g")) for i in sorted(ring)])
    assert [len(t) for t in series] in [[7,21,56,147],[7,21,56,147,385]]
    return series


data = {name:ratios(name) for name in ["side_6","side_6b"]+[r[0] for r in samples]}
target = here / "ratios.json"
if args.check:
    saved = json.loads(target.read_text())
    assert data.keys() == saved.keys()
    for name in data:
        for a,b in zip(data[name], saved[name], strict=True):
            assert all(abs(x/y-1) < 1e-9 for x,y in zip(a,b,strict=True))
else:
    target.write_text(json.dumps(data, separators=(",",":"))+"\n")
print("Checked", len(data), "fields,", sum(len(v) for t in data.values() for v in t), "gap ratios")
