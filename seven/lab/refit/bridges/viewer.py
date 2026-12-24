"""Build the self-contained bridge explorer with Paper 3's depth-buffer renderer."""

import json
from argparse import ArgumentParser
from replay import here, paper, margin, topology


def scene(name):
    z = json.loads((here / name / "frame.json").read_text())
    rows = json.loads((here / name / "strips.json").read_text())["strips"]
    topology(z, rows)
    cursor = 847
    spans = []
    for a, b, c, d, L in rows:
        end = cursor + L + 2
        spans.append([a, b, c, d, cursor, end, margin(z, z["T"][cursor:end])])
        cursor = end
    assert cursor == len(z["T"])
    return dict(
        P=[[round(v / z["Q"], 10) for v in p] for p in z["X"]],
        T=z["T"],
        spans=spans,
        floor=margin(z, z["T"]),
        gap=53062 if name == "side_5" else 50311,
    )


def build():
    util = (
        (paper / "lab.in")
        .read_text()
        .split("const data=@DATA@\n")[1]
        .split("@DRAW@")[0]
    )
    render = (
        util
        + (paper / "draw.js").read_text()
        + "\n"
        + (paper / "camera.js").read_text()
    )
    data = {name: scene(name) for name in ("side_5", "side_5b")}
    logo = (
        (here.parent / "rim" / "site.in")
        .read_text()
        .split("<header>")[1]
        .split('<a class="bridges"')[0]
    )
    return (
        (here / "viewer.in")
        .read_text()
        .replace("@STYLE@", (here.parent / "rim" / "site.css").read_text())
        .replace("@LOGO@", logo)
        .replace("@RENDER@", render)
        .replace("@SCENES@", json.dumps(data, separators=(",", ":")))
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    target = paper.parents[1] / "frame" / "bridges.html"
    if parser.parse_args().check:
        assert target.read_text() == build()
    else:
        target.parent.mkdir(exist_ok=True)
        target.write_text(build())
