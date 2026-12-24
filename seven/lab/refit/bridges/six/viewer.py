"""Regenerate the standalone ring-six viewer from the integer witnesses."""

from argparse import ArgumentParser
import json
from check import here, surface, margin, patch, limits
from replay import paper


def scene(name, folder):
    parent = json.loads((here.parent / name / "frame.json").read_text())
    strips = json.loads((here.parent / name / "strips.json").read_text())["strips"]
    root = folder / name
    z = json.loads((root / "frame.json").read_text())
    meta = json.loads((root / "bounds.json").read_text())
    T = z["T"]
    k = len(parent["T"])
    assert T[:k] == parent["T"]
    rim = surface(617, T[:847])[2][0]
    assert len(rim) == 385
    fans = surface(len(z["X"]), T, True)[0]
    assert sum(len(fans[i]) == 8 for i in rim) == meta["closed"]
    assert meta["sixth"] == len(T) - k + 4 * len(strips)
    assert margin(z, T) > meta["margin"]
    labels, disk = patch(len(parent["X"]), list(map(tuple, parent["T"])))
    rows = limits(parent, z, labels, disk, report=False)
    return dict(
        moves=rows,
        P=[[round(v / z["Q"], 10) for v in x] for x in z["X"]],
        T=T,
        rim=rim,
        start=k,
        initial=53062 if name == "side_5" else 50311,
        bridges=len(strips),
        **meta,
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
    rim = here.parents[1] / "rim"
    logo = (
        (rim / "site.in")
        .read_text()
        .split("<header>")[1]
        .split('<a class="bridges"')[0]
    )
    scenes = {
        k: [scene(v, folder) for folder in (here, here / "reach", here / "frontier", here / "advance")]
        for k, v in (("a", "side_5"), ("b", "side_5b"))
    }
    return (
        (here / "viewer.in")
        .read_text()
        .replace("@STYLE@", (rim / "site.css").read_text())
        .replace("@LOGO@", logo)
        .replace("@RENDER@", render)
        .replace("@SCENES@", json.dumps(scenes, separators=(",", ":")))
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    page = paper.parents[1] / "frame" / "growth.html"
    if parser.parse_args().check:
        assert page.read_text() == build()
    else:
        page.write_text(build())
