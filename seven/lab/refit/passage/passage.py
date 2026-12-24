"""Access both verified frames in the original search numbering."""

import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from stages import stable_faces, surface
from verify import span
from math import isqrt


def frames():
    old, new = [
        json.loads((folder / "frame.json").read_text())
        for folder in (here.parent / "growth", here)
    ]
    assert new["Q"] == old["Q"]
    assert len(old["T"]) == 2720 and stable_faces(new)[:2720] == stable_faces(old)
    assert set(old["ids"]) <= set(new["ids"])
    step = json.loads((here / "step" / "frame.json").read_text())
    assert len(step["T"]) == 2738 and stable_faces(new)[:2738] == stable_faces(step)
    assert step["Q"] == old["Q"]
    assert set(old["ids"]) <= set(step["ids"]) <= set(new["ids"])
    return old, step, new


def links(z):
    return surface(len(z["ids"]), z["T"], True)[0]


def changes(old, new):
    ids = {v: i for i, v in enumerate(new["ids"])}
    before = {v: i for i, v in enumerate(old["ids"])}

    def motion(v):
        d = sum((a - b) ** 2 for a, b in zip(new["X"][ids[v]], old["X"][before[v]]))
        return isqrt(d * 10**16) // new["Q"]

    return {j: motion(j) for j in before}


def length(z, a, b):
    return span(z["X"], z["Q"], z["ids"].index(a), z["ids"].index(b))
