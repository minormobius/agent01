"""Keep 244,311,566 together with 426,567,569 on the same four-move box."""

import json
from pathlib import Path

from long_straight_fit569 import LOST, TIPS, gain, refit, tri

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
RETURN = {244, 311, 566}
DROP = {346, 347, 393, 405, 407, 531, 587}
EXTRA = {625, 697, 758, 777}


def verify(index, base):
    lost = (LOST-RETURN) | DROP
    v, f = refit(base, 1000, ROWS, lost, TIPS | EXTRA, RETURN | {567, 569})
    assert RETURN | {426, 567, 569} <= gain.centers(f)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1487, 3515, 2029, 312), (1477, 3490, 2014, 307)][index]
    assert gain.ring.patch.local.audit(v, f) == [
        (33082, 48915, 58, 0), (32417, 48130, 58, 1)][index]
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for i, sheet in enumerate(gain.run()):
        verify(i, sheet)
