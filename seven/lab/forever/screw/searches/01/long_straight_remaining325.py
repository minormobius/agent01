"""Count required old changes strictly outside all fourteen edits to the 311/302 disks."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_twenty322 import FREE, pair, six
from long_straight_gain323 import MOVED

WAIVED = {439, 484, 330, 410, 509, 558} | MOVED
CERT = json.loads(Path(__file__).with_suffix('.json').read_text())


def charge(i, base, bits, exe):
    q, h = base
    cert = CERT[i]
    data = json.loads(FREE.HERE.with_suffix('.json').read_text())
    items = {r[0][0]: r for r in data['common']+data['extra'][i]}
    required = {387, 413, 445, 504, 524, 525, 571, 596} | (set() if i else {593})
    assert len(WAIVED) == 14
    for t in sorted(required):
        x, rows, expected = items[t]
        assert x[0] == t and FREE.visit(base, x, rows, bits, exe) == expected
    FREE.controls(base, bits, exe)
    # The only two-root cuts needed here are 387 reflected at 479
    # and 525 reflected at 558. The latter frees 558 altogether.
    gaps = pair.charge.reduced(base, items, bits, exe)
    alternatives = pair.additional(base, items, gaps, cert, bits, exe)
    gaps[-415] = six.LEFT
    used = {key for key, _ in cert['pairs']}
    used.update(k for _, k, *path in cert['rows'] if path and k < 5000)
    centers = {-415: 413, -1525: 525, -1387: 387}
    assert all(k in centers or 300 <= k <= 616 or 3300 <= k <= 3616 for k in used)
    assert {centers.get(k, k % 1000) for k in used} == required
    support = set().union(*(gaps[k] for k in used))
    for kind, j, anchors, *tests in cert['pins']:
        support.update([j, *anchors])
        for row in tests:
            support.update(row)
    for source, steps in cert['pairs']:
        for step in steps:
            if step < 0:
                support.update(alternatives[source, -step-1])
    assert support <= set(range(617))-WAIVED
    print('disk, grid, stars, old support, waived', i, bits, sorted(required),
          len(support), sorted(WAIVED), flush=True)
    # Every implication, substitution path and cost-two union is checked
    # with the complete old geometry. No row charges a waived coordinate.
    result = FREE.check((q[:617], h[:847]), gaps, 0, cert, costs={-415: 3},
                        alternatives=alternatives)
    assert result == [15, 13][i]


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        fan = Path(tmp)/'fan'
        pair.tri.compile_cover(FREE.HERE.with_suffix('.cpp'), fan, bits)
        for i, base in zip(range(2), bases, strict=True):
            charge(i, base, bits, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bases = FREE.sheets()
    bits = 44 if '--fine' in sys.argv else 40
    six.verify(bases, bits)
    verify(bases, bits)
