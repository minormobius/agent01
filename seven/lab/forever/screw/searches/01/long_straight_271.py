"""Verify 271 simultaneous sixth-ring fans and the 140/147 individual bound."""

import json
from pathlib import Path

from long_straight_140 import improve, classify, complete, repair, start
from long_straight_261 import extend


def grow(p, f):
    assert (len(p), len(f)) == (1018, 1264)
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    return extend(p, f, data, (94, 87, 168))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = improve(*complete(*repair(*start())))
    grow(q, g)
    classify(q, g)
