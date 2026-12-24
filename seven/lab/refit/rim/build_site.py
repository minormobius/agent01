"""Generate the deployable, offline-capable viewer for /seven/frame/."""

from argparse import ArgumentParser
import json
from ledger import here, paper, history, rim, prior
from viewer import trials, hinge, patch, views
from build import Frame, opening_view
from math import pi
from obstacle import obstruction
from travel import movement

# Opening views selected in 22.5 degree increments to expose the added triangles.
latest_views = {262: (4, 1), 254: (2, 1), 438: (10, 3), 464: (14, 2), 301: (11, -2), 526: (0, 2), 350: (2, -3)}


def scene(frame):
    return dict(P=frame.positions, T=frame.faces)


def spec(a, b, i):
    # Closed fans repeat the first vertex. Measure a real edge in that case.
    def ends(w):
        f = w.fans[i]
        return [f[-2], f[0]] if f[0] == f[-1] else [f[-1], f[0]]

    pairs = [ends(w) for w in [a, b]]
    if i == 409:
        pairs = [[410, 1976]] * 2
    if i in latest_views:
        view = [v * pi / 8 for v in latest_views[i]]
    elif i in views:
        view = [v * pi / 12 for v in views[i]]
    else:
        view = opening_view(b, i, pairs[1])
    return dict(
        i=i,
        pairs=pairs,
        view=view,
        labels=[len(w.faces) - 635 for w in [a, b]],
        delta=[b.faces[k] for k in sorted(b.incident[i] - a.incident[i])],
    )


def dataset():
    zs = history()
    old, step, last, latest = map(Frame, zs)
    order = rim()
    stars = []
    for i in order:
        s = spec(old, latest, i)
        s["patches"] = []
        for w in (old, latest):
            k = set().union(*(w.incident[j] for j in w.fans[i]))
            if i == 409:
                k.update([686, 1516, 2487])
            s["patches"].append(sorted(k))
        s["counts"] = [len(w.fans[i]) - 1 for w in [old, latest]]
        stars.append(s)
    base = Frame(prior())
    changes = []
    for a, b in ((base, latest), (last, base), (old, step), (step, last)):
        for i in order:
            if len(b.fans[i]) == len(a.fans[i]) or (b is step and i == 410):
                continue
            s = spec(a, b, i)
            s["models"] = [patch(w, i, pair, len(a.faces)) for w, pair in zip([a, b], s["pairs"])]
            changes.append(s)
    gains = {tuple(f) for s in changes for f in s["delta"]}
    assert gains == set(latest.faces[len(old.faces) :])
    obstacles = obstruction(zs[-1])
    blocked = dict(
        i=251, a=410, b=1829, tip=1977, obstacles=obstacles, **hinge(zs[-1], (410, 1829, 251))
    )
    _, levels, anchors = movement(zs[-1])
    return dict(
        levels=levels, anchors=anchors,
        blocked=blocked,
        changes=changes,
        stars=stars,
        bases=[scene(old), scene(latest)],
        folds=[hinge(z) for z in zs[1:3]],
        tip=last.positions[2014],
        total=len(latest.faces) - 635,
        **trials(zs[2], last),
    )


def build():
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    js = [util] + [(paper / p).read_text() for p in ("draw.js", "camera.js")]
    return (
        (here / "site.in")
        .read_text()
        .replace("@STYLE@", (here / "site.css").read_text())
        .replace("@DATA@", json.dumps(dataset(), separators=(",", ":")))
        .replace("@RENDERER@", "\n".join(js))
        .replace("@SCRIPT@", (here / "site.js").read_text())
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    target = paper.parents[1] / "frame" / "index.html"
    if parser.parse_args().check:
        assert target.read_text() == build(), "Regenerate the viewer with build_site.py"
    else:
        target.parent.mkdir(exist_ok=True)
        target.write_text(build())
