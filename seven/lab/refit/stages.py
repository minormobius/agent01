"""Stable vertex numbering for the paper and subsequent extensions."""

import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
paper = here.parents[1] / "papers" / "p3"
sys.path.insert(0, str(paper))
from audit import load, surface

if not __debug__:
    raise RuntimeError("Assertions required")


def stable_faces(witness):
    ids = witness["ids"]
    return [tuple(ids[j] for j in face) for face in witness["T"]]


def compare():
    """Adding a missing ID can shift every following row in the position arrays."""
    draft = load("frame")
    z = json.loads((here / "frame.json").read_text())
    assert set(draft["ids"]) <= set(z["ids"])
    stable = stable_faces(z)
    assert stable[: len(draft["T"])] == stable_faces(draft)
    return draft, z


def prefix(stable):
    # Compact only the vertices already present at this stage.
    ids = sorted({v for face in stable for v in face})
    idx = {v: i for i, v in enumerate(ids)}
    assert ids[:617] == list(range(617))
    faces = [tuple(idx[v] for v in t) for t in stable]
    fans, _, rims = surface(len(ids), faces, True)
    assert len(rims) == 12
    return set(ids), {i for i in range(232, 617) if len(fans[i]) == 8}
