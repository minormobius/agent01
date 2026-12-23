"""Shared stable-ID comparisons with the 2,065 target face checkpoint."""

import json
from math import isqrt
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from stages import stable_faces, surface
from frontier import tipdata
from verify import span


def frames():
    old, new = (json.loads((folder / "frame.json").read_text()) for folder in (here.parent, here))
    assert set(old["ids"]) < set(new["ids"]) and new["Q"] == old["Q"]
    assert len(old["T"]) == 2700 and stable_faces(new)[:2700] == stable_faces(old)
    return old, new


def changes(old, new):
    H = old["Q"]
    ids = old["ids"]
    links = surface(len(ids), old["T"], True)[0]
    rows = {v: i for i, v in enumerate(new["ids"])}
    sites = {}
    for f in stable_faces(new)[len(old["T"]) :]:
        centers = [j for j in f if 232 <= j < 617 and len(links[j]) == 7]
        if not centers:
            assert 409 in f
            continue
        (i,) = centers
        a = links[i]
        assert i not in sites and len(a) == 7 and f == (i, ids[a[-1]], ids[a[0]])
        (_, s, t), loose = tipdata(links, i)

        def moved(j):
            d2 = sum((x - y) ** 2 for x, y in zip(old["X"][j], new["X"][rows[ids[j]]]))
            return isqrt(d2 * 10**16) // H

        spans = [span(old["X"], H, s, t), span(new["X"], H, rows[ids[s]], rows[ids[t]])]
        lower = 0
        if len(loose) == 1:
            limit = isqrt(3 * 10**16) + 1
            assert spans[1] < limit
            lower = max(0, (spans[0] - limit) // 2)
            assert max(moved(s), moved(t)) >= lower
        sites[i] = dict(
            i=i,
            face=f,
            ends=[ids[a[0]], ids[a[-1]]],
            tips=[ids[v] for v in loose],
            anchors=[ids[s], ids[t]],
            spans=spans,
            motions=[moved(s), moved(t)],
            lower=lower,
        )
    return sites
