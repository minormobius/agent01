"""Embed rounded coordinates, speeds and the refit hits for the interactive figure."""

from balls import F, here, source, cases, json, scores, graph
from math import sqrt
from sector import rows
import sys


def frame(tag, folder, c, r6, r7, *args):
    z = json.loads((source / folder / "frame.json").read_text())
    v = json.loads((here / (tag + ".json")).read_text())
    adj = graph(z)
    pairs = {"six": [], "rim": [], "seven": []}
    for n, full, j, r, lo, hi in scores(adj, v):
        assert not lo <= F(7, 2) ** 8 <= hi
        if hi < F(7, 2) ** 8:
            pairs["seven" if n == 7 else "six" if full else "rim"].append([j, r])
    for key, first in [("six", [c, r6]), ("seven", [c, r7])]:
        pairs[key].remove(first)
        pairs[key].insert(0, first)
    assert list(map(len, pairs.values())) == (
        [56, 516, 45] if tag == "C" else [83, 278, 53]
    )

    def speed(w):
        return [
            float("%.12g" % sqrt(sum(x * x for x in row) / z["Q"] ** 2))
            for row in w[:1625]
        ]

    show = []
    list(rows(tag, folder, c, r6, show))
    assert [[a["center"], a["root"]] for a in show] == pairs["six"]
    return dict(
        trials=show,
        P=[[round(a / z["Q"], 8) for a in row] for row in z["X"]],
        T=z["T"],
        original=speed(z["V"]),
        refit=speed(v),
        pairs=pairs,
    )


data = {t: frame(t, *x) for t, *x in cases}
body = json.dumps(data, separators=(",", ":")) + "\n"
if "--check" in sys.argv:
    assert (here / "view.json").read_text() == body
else:
    (here / "view.json").write_text(body)
