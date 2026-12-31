"""A third fifth disk with only seven impossible one-vertex gaps."""

import json
from pathlib import Path

from long_straight_free6 import complete, repair, start, audit
from long_straight_unlock6 import refit
from long_straight_cost6 import requirements, exclude_small

CENTERS = [233, 236, 244, 245, 252, 279, 287, 292, 304, 315, 321, 325, 334, 344, 354, 375]


def improve(q, f):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    return refit(q, f, data, CENTERS, (202, 460, 90, 77))


def classify(q, g):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    earlier = Path(__file__).with_name("long_straight_free6.json")
    common = {234, 251, 268, 278, 312, 319}
    data["closed"].extend(row for row in json.loads(earlier.read_text())["closed"]
                          if row[0][0][0] in common)
    scopes = audit(q, g, data, (16, 124, 7))
    assert set(scopes) == common | {345}
    rules = requirements(q[:617], g[:847], data)
    print("nodes excluding nine or fewer changes", exclude_small(scopes.values(), rules, 9))
    supports = []
    nodes = exclude_small(scopes.values(), rules, 10, supports=supports)
    assert len(supports) == len(set(supports)) == 15
    core = set.intersection(*map(set, supports))
    assert core == {252, 396, 528, 532, 533, 571}
    rest = sorted({tuple(sorted(set(s)-core)) for s in supports})
    print("nodes, ten-position candidates, common sites", nodes, len(rest), sorted(core))
    print("remaining four labels per candidate", rest)
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    classify(*improve(*complete(*repair(*start()))))
