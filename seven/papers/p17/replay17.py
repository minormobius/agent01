"""Tests at the published positions with both new tangent fields."""

from balls import source, cases, here, json
import sys

sys.path.insert(0, str(source))
from verify_full import structure, geometry, clearance, margin

for tag, folder, center, parent, child, gap, extra in cases:
    path = source / folder
    print("Frame", tag)
    z = json.loads((path / "frame.json").read_text())
    rows = json.loads((path / "strips.json").read_text())["strips"]
    t, e, fans = structure(z, rows)
    for file in (None, tag):
        if file:
            z["V"] = json.loads((here / (file + ".json")).read_text())
        geometry(z, e, fans)
        reserve = margin(z, t)
        assert reserve > 7000
        print("Stored normal margin in millionths", reserve)
    clearance(z, t, gap, extra, initial=2240)
