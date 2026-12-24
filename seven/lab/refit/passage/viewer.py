"""Build the offline comparison of 409, the next hinge and the remaining gains."""

from argparse import ArgumentParser
import json
from math import hypot, pi
from passage import frames, here
from stages import paper
from build import Frame
from motion import cases, triples
from frontier import inputs

# Camera angles in 15 degree increments. Favor the visible area of
# the new faces. The two nearly coincident folds at 410 hide easily.
views = {
    409: (1, 2),
    410: (1, -2),
    274: (19, 3),
    331: (7, -4),
    400: (4, 5),
    468: (19, 4),
    474: (16, -4),
    481: (19, -3),
    507: (4, -3),
    563: (1, -4),
    570: (2, 3),
    579: (17, -2),
    582: (22, -3),
    586: (0, 3),
}


def patch(w, i, pair, start):
    star = set(w.fans[i]) | {i}
    extra = {686, 1516, 2487} if i == 409 else set()
    chosen = sorted(set.union(*(w.incident[v] for v in star)) | extra)
    ids = sorted({j for k in chosen for j in w.faces[k]})
    idx = {j: k for k, j in enumerate(ids)}
    return dict(
        P=[w.positions[j] for j in ids],
        T=[[idx[j] for j in w.faces[k]] for k in chosen],
        roles=["obstacle" if k in extra else "added" if k >= start else "old" for k in chosen],
        labels=[idx[j] for j in (i, *pair)],
        count=len(w.fans[i]) - 1,
    )


def hinge(z, order=(410, 1976, 409)):
    rows = {j: k for k, j in enumerate(z["ids"])}

    def velocity(j):
        u = [v / z["Q"] for v in z["V"][rows[j]]]
        return [k / hypot(*u) for k in u]

    return dict(
        axes=[velocity(i) for i in order[:2]],
        base=[[v / z["Q"] for v in z["X"][rows[j]]] for j in order],
    )


def trials(z, w):
    results = []
    metric = []
    for (i, a, b), reason in cases(z, *inputs(z, 1), triples(z), 4):
        if reason == "distance":
            metric.append(i)
            continue
        f = w.fans[i]
        tip = f[0] if f[-1] == a else f[-1]
        assert len(w.incident[tip]) == 1
        info = hinge(z, (a, b, i))
        results.append(dict(i=i, a=a, b=b, tip=tip, **info))
    assert len(results) == 19 and len(metric) == 7
    return dict(tests=sorted(results, key=lambda c: c["i"] != 251), metric=metric)


def build():
    previous, step, new = frames()
    old, mid, now = map(Frame, (previous, step, new))
    gains = []
    covered = set()
    for i in [409, 410] + [j for j in range(232, 617) if j not in (409, 410)]:
        if len(old.fans[i]) == len(now.fans[i]):
            continue
        a, b = (mid, now) if i == 410 else (old, mid) if i == 409 else (old, now)
        pairs = (
            ([410, 1976], [410, 1976])
            if i == 409
            else tuple([w.fans[i][0], w.fans[i][-1]] for w in [a, b])
        )
        start = len(a.faces)
        change = sorted(b.incident[i] - a.incident[i])
        assert all(k >= start for k in change)
        covered.update(change)
        view = [x * pi / 12 for x in views[i]]
        gains.append(
            dict(
                i=i,
                view=view,
                labels=[len(a.faces) - 635, len(b.faces) - 635],
                pairs=pairs,
                models=[patch(w, i, pair, start) for w, pair in zip((a, b), pairs)],
                delta=[b.faces[k] for k in change],
            )
        )
    assert len(gains) == 14 and covered == set(range(2720, 2740))
    data = dict(
        sites=gains,
        folds=[hinge(z) for z in (step, new)],
        tip=now.positions[2014],
        **trials(new, now),
    )
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    renderer = [util] + [(paper / p).read_text() for p in ("draw.js", "camera.js")]
    return (
        (here / "compare.in")
        .read_text()
        .replace("@DATA@", json.dumps(data, separators=(",", ":")))
        .replace("@RENDERER@", "\n".join(renderer))
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    path = here / "compare.html"
    if parser.parse_args().check:
        assert path.read_text() == build(), "Rebuild the comparison"
    else:
        path.write_text(build())
