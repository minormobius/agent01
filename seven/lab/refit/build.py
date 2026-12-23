"""Generate all 385 rim comparisons with stable IDs and the paper's renderer."""

import argparse
from collections import defaultdict
import csv
import json
from math import atan2, hypot, cos, sin, pi
from stages import compare, here, paper, stable_faces, surface
from verify import span


class Frame:
    def __init__(self, z):
        self.faces = stable_faces(z)
        self.incident = defaultdict(set)
        self.positions = {}
        self.views = {}
        for i, key in enumerate(z["ids"]):
            self.positions[key] = [round(x / z["Q"], 12) for x in z["X"][i]]
            x, y, v = [q / z["Q"] for q in z["V"][i]]
            self.views[key] = [atan2(x, y), atan2(v, hypot(x, y))]
        for k, face in enumerate(self.faces):
            for key in face:
                self.incident[key].add(k)
        local = surface(len(z["ids"]), z["T"], True)[0]
        self.fans = [[z["ids"][q] for q in f] for f in local[:617]]

    def patch(self, i, ends, start, anchors):
        star = set(self.fans[i]) | {i}
        selection = sorted(set().union(*(self.incident[v] for v in star)))
        ids = sorted({j for k in selection for j in self.faces[k]})
        remap = {j: h for h, j in enumerate(ids)}
        return dict(
            P=[self.positions[j] for j in ids],
            T=[[remap[j] for j in self.faces[k]] for k in selection],
            labels=[remap[j] for j in [i, *ends]],
            anchors=[remap[j] for j in anchors] if set(anchors) <= star else [],
            added=[k >= start for k in selection],
        )


def opening_view(now, i, anchors):
    # Avoid a nearly edge-on view when the projection direction points along
    # the anchor span. Favor visible span and visible incident triangle area.
    def diff(a, b):
        return [v - w for v, w in zip(now.positions[a], now.positions[b])]

    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    chord = diff(*anchors)
    normals = []
    for a, b in zip(now.fans[i], now.fans[i][1:]):
        x, y, z = diff(a, i)
        u, v, w = diff(b, i)
        normals.append((y * w - z * v, z * u - x * w, x * v - y * u))

    def score(view):
        t, p = view
        axis = [sin(t) * cos(p), cos(t) * cos(p), sin(p)]
        return sum(abs(dot(axis, n)) for n in normals) / len(normals) - dot(axis, chord) ** 2

    return max(([a * pi / 12, b * pi / 12] for a in range(24) for b in range(-5, 6)), key=score)


def build():
    draft, witness = compare()
    old, now = Frame(draft), Frame(witness)
    start = len(old.faces)
    _, _, [boundary] = surface(617, draft["T"][:847])
    with (here / "anchors.csv").open() as f:
        ledger = {int(r["site"]): r for r in csv.DictReader(f)}
    assert set(ledger) == {i for i in boundary if len(now.fans[i]) == 7}
    cases = []
    for i in boundary:
        a, b = old.fans[i], now.fans[i]
        ends = [a[0], a[-1]] if a[0] != a[-1] else []
        delta = sorted(now.incident[i] - old.incident[i])
        assert len(delta) == len(b) - len(a)
        record = ledger.get(i, {})
        anchors = [int(record[k]) for k in ("anchor_s", "anchor_t")] if record else []
        assert set(anchors) <= set(b)
        lower = int(record.get("movement_lower_1e-8") or 0)
        cases.append(
            dict(
                i=i,
                ends=ends,
                view=opening_view(now, i, anchors) if lower else now.views[i],
                counts=[len(a) - 1, len(b) - 1],
                models=[w.patch(i, ends, start, anchors) for w in (old, now)],
                anchors=anchors,
                lower=lower,
                triple=record.get("disjoint_1e-2") == "1",
                faces=[now.faces[k] for k in delta],
                gap=[b[0], b[-1]] if b[0] != b[-1] else [],
                changed=any(k >= 2657 for k in delta),
            )
        )
    assert {tuple(t) for c in cases for t in c["faces"]} == set(now.faces[start:])
    rows = {key: i for i, key in enumerate(witness["ids"])}

    def error(i):
        f = now.fans[i]
        d = span(witness["X"], witness["Q"], rows[f[0]], rows[f[-1]])
        return abs(d - 10**8)

    closest = min(ledger, key=error)
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    code = [util] + [(paper / name).read_text() for name in ("draw.js", "camera.js")]
    page = (here / "compare.in").read_text()
    for name, value in {
        "RENDERER": "\n".join(code),
        "CASES": json.dumps(cases, separators=(",", ":")),
        "CLOSEST": closest,
        "N": len(now.faces) - start,
        "FACES": format(len(now.faces) - 635, ","),
        "LEFT": 2240 + 635 - len(now.faces),
        "FULL": sum(c["counts"][1] == 7 for c in cases),
    }.items():
        page = page.replace("@" + name + "@", str(value))
    return page


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    output = here / "compare.html"
    if parser.parse_args().check:
        assert output.read_text() == build(), "Comparison needs rebuilding"
    else:
        output.write_text(build())
