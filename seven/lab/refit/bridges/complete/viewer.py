"""Build the standalone six-ring bridge explorer."""

from argparse import ArgumentParser
import json
from verify_full import here, paper, read, margin, paths, structure


def scene(name):
    z = read(here / name / "frame.json")
    spec = read(here / name / "strips.json")
    rows = spec["strips"]
    structure(z, rows)
    routes = paths(1625, z["T"][:2240])
    cursor, vertex = 2240, 1625
    spans = []
    for a, b, c, d, length in rows:
        end = cursor + length + 2
        path = routes[a] + list(range(vertex, vertex + length, 2)) + routes[d][::-1]
        spans.append([a, b, c, d, cursor, end, margin(z, z["T"][cursor:end]), path])
        cursor = end
        vertex += length
    assert cursor == len(z["T"])
    return dict(
        P=[[round(v / z["Q"], 10) for v in p] for p in z["X"]],
        T=z["T"],
        spans=spans,
        floor=margin(z, z["T"]),
        gap=spec["gap"],
        base=spec["base"],
        added=9100 if name == "side_6" else 22300,
    )


def build():
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    render = util + (paper / "draw.js").read_text() + "\n" + (paper / "camera.js").read_text()
    data = {name: scene(name) for name in ("side_6", "side_6b")}
    rim = here.parents[1] / "rim"
    logo = (rim / "site.in").read_text().split("<header>")[1].split('<a class="bridges"')[0]
    return (
        (here / "viewer.in")
        .read_text()
        .replace("@STYLE@", (rim / "site.css").read_text())
        .replace("@LOGO@", logo)
        .replace("@RENDER@", render)
        .replace("@SCENES@", json.dumps(data, separators=(",", ":")))
        .replace("@C@", str(len(data["side_6"]["spans"])))
        .replace("@D@", str(len(data["side_6b"]["spans"])))
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    target = paper.parents[1] / "frame" / "complete.html"
    if parser.parse_args().check:
        assert target.read_text() == build()
    else:
        target.write_text(build())
