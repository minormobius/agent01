"""Control for the 135/147 result on the earlier 385-bridge placement."""

import json
from pathlib import Path

from long_straight_193 import close
from long_straight_free6 import audit, classify, grow, unlock, complete, repair, start


def control(q, g):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    original = Path(__file__).with_name("long_straight_locks6.json")
    data["closed"].extend(json.loads(original.read_text()))
    return audit(q, g, data, (57, 66, 24))


def compare(before, after):
    before, after = set(before), set(after)
    print("unblocked", sorted(before-after))
    print("still blocked", sorted(before & after))
    print("newly blocked", sorted(after-before))
    assert before-after == {233, 236, 245, 252, 279, 287, 292, 315, 321, 325, 333, 334, 375}
    assert after-before == {291}
    assert len(before & after) == 11


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = complete(*repair(*start()))
    before = control(*close(q, g))
    after = classify(*grow(*unlock(q, g)))
    compare(before, after)
