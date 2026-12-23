"""Build the standalone comparison with the paper's canvas renderer and cameras."""

import argparse
import json
from math import atan2, hypot
from check import here, load, surface

paper = here.parents[1] / "papers" / "p3"


def patch(z, i, ends, start):
    faces = z["T"]
    star = {j for t in faces if i in t for j in t}
    selection = [(k, t) for k, t in enumerate(faces) if star.intersection(t)]
    ids = sorted({j for _, t in selection for j in t} | set(ends))
    remap = {j: h for h, j in enumerate(ids)}
    return dict(
        P=[[round(x / z["Q"], 12) for x in z["X"][j]] for j in ids],
        T=[[remap[j] for j in t] for _, t in selection],
        labels=[remap[j] for j in [i, *ends]],
        added=[k >= start for k, _ in selection],
    )


def build():
    old = load("frame")
    z = json.loads((here / "frame.json").read_text())
    n = len(old["T"])
    assert z["ids"] == old["ids"] and z["T"][:n] == old["T"]
    a, b = [surface(len(w["X"]), w["T"], True)[0] for w in (old, z)]
    cases = []
    for i in range(232, 617):
        if not (len(a[i]) < 8 and len(b[i]) == 8 or i == 403):
            continue
        ends = [a[i][0], a[i][-1]]
        x, y, v = [q / z["Q"] for q in z["V"][i]]
        cases.append(
            dict(
                i=i,
                ends=ends,
                view=[atan2(x, y), atan2(v, hypot(x, y))],
                counts=[len(a[i]) - 1, len(b[i]) - 1],
                models=[patch(w, i, ends, n) for w in [old, z]],
                faces=[t for t in z["T"][n:] if i in t],
            )
        )
    cases.sort(key=lambda c: (c["counts"][1] != 7, c["i"] != 557, c["i"]))
    assert cases[-1]["i"] == 403 and cases[-1]["counts"] == [6, 6]
    # Share vector functions and drawing code with the archived viewer.
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    code = [util] + [(paper / name).read_text() for name in ("draw.js", "camera.js")]
    page = (here / "compare.in").read_text()
    for name, value in {
        "RENDERER": "\n".join(code),
        "CASES": json.dumps(cases, separators=(",", ":")),
        "N": len(cases) - 1,
        "FACES": format(len(z["T"]) - 635, ","),
        "LEFT": 2240 + 635 - len(z["T"]),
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
