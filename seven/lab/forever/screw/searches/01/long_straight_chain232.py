"""Exclude the chain 387--232--552--553 by projecting the turn at 232."""

from copy import deepcopy
import json
from pathlib import Path
import tempfile

import long_straight_chain235 as previous
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import retained, tests

MOVED = {232, 387, 552, 553}
DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = retained(*patch, [])
    fixed = [r for r in f if MOVED.isdisjoint(r)]
    assert set(f)-set(fixed) == {(110, 111, 232), (110, 232, 552), (110, 233, 553),
                                 (110, 552, 553), (111, 232, 387), (111, 378, 387)}
    assert {(109, 233, 386), (109, 110, 233), (69, 110, 111), (111, 112, 378)} <= set(fixed)
    wings = previous.wings
    local = wings.local
    _, x, a, b, _, _ = deepcopy(local.minimum.DATA['turns'][0])
    y = local.triples.DATA['jobs'][0][1][1]
    assert [r[0] for r in (x, y, a, b)] == [
        [110, 233, 109], [110, 111, 69], [233, 386, 109], [233, 553, 110]]
    for row in (x, a):
        row[1] = [c for c in row[1] if MOVED.isdisjoint(c)]
    x[2] = [[-1, -1, 0, 718], [-1, 1, 0, 593], [1, -1, 0, 15],
            [1, 1, 0, 250], [1, 1, 281, 296]]
    assert not b[1] and b[2] == [[d, s, 0, 1000] for d in (-1, 1) for s in (-1, 1)]
    projection, old, fan = [DATA[key] for key in ('projection', 'old', 'fan')]
    assert {552, 553}.isdisjoint(local.labels(projection))
    assert 387 not in local.labels([old, fan])
    tests(f, projection+old)
    crossing.trial(f, 233, 386, 553, 617, fan)
    arcs = [x, a, b, y]
    active = MOVED | {110, 111, 378} | local.labels([projection, old, fan])
    for row in arcs:
        active |= local.circle(row)
    assert active <= wings.MASK
    w = [v if i in active-MOVED else p[110] for i, v in enumerate(p)]
    for row in (x, a, y):
        filter_tip(w, fixed, row)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+crossing.coordinates(w, bits),
            [projection, old, fan]+[row[2] for row in arcs])
    left = [q for q in wings.DATA['remaining'] if set(q) not in (MOVED, previous.MOVED)]
    assert len(left) == 5 and all(386 in q or q == [552, 553, 590, 591] for q in left)
    print('dependencies including movers', len(active), 'remaining', left)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
