"""Use the three-center bounds to force 20 and 18 changes on the original disks."""

import json
from pathlib import Path
import sys

import long_straight_double322 as pair
import long_straight_six413 as six
from long_straight_double322 import FREE, crossing, refit

CERT = json.loads(Path(__file__).with_suffix('.json').read_text())


def bound(index, base, items, gaps, bits, exe):
    cert = CERT[index]
    alternatives = pair.additional(base, items, gaps, cert, bits, exe)
    extra = {-413: (six.prev.LOCAL, 5), -415: (six.LEFT, 3),
             -416: (six.RIGHT, 3), -417: (six.REGION, 6)}
    costs = {-429: 3, -430: 4}
    for key, (support, cost) in extra.items():
        assert key not in gaps
        gaps[key] = support
        costs[key] = cost
    q, h = base
    result = FREE.check((q[:617], h[:847]), gaps, 0, cert,
                        costs=costs, alternatives=alternatives)
    print('required from original, after two and after six changes',
          result, result-2, result-6)
    assert result == [20, 18][index]


def verify(bases, original, bits):
    # The earlier 429 theorem remains a separate input to the charge.
    six.verify(bases, bits)
    six.prev.verify(bases, bits)
    pair.verify(bases, original, bits, bound)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(refit.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
