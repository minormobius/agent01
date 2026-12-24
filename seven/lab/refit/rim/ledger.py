"""Read the original three fits and the latest frame with stable vertex labels."""

from pathlib import Path
import json
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from stages import paper as paper, surface

sys.path.insert(0, str(here.parent / "passage"))
from passage import frames, stable_faces


def prior():
    """The 2,111-face fit that supplied the original web comparison."""
    return json.loads((here / "prior" / "frame.json").read_text())


def history():
    old, step, last = frames()
    latest = json.loads((here / "frame.json").read_text())
    base = prior()
    assert stable_faces(latest)[: len(base["T"])] == stable_faces(base)
    assert stable_faces(base)[: len(last["T"])] == stable_faces(last)
    assert len(base["T"]) == 2746 and base["Q"] == latest["Q"]
    assert latest["Q"] == last["Q"]
    return old, step, last, latest


def rim():
    _, _, [order] = surface(617, history()[0]["T"][:847])
    assert len(order) == 385 and set(order) == set(range(232, 617))
    return order
