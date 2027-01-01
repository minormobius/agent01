"""Freely turning the opposite pair at 240 still cannot complete the five stars."""

import json
from pathlib import Path
import tempfile

import long_straight_joint240 as joint
from long_straight_joint240 import (DATA, PAIR, MOVED, SUPPORT, crossing, retained,
                                     tests, run, compile_cover, coordinates)

HERE = Path(__file__)
CONTACTS = json.loads(HERE.with_suffix('.json').read_text())
LOOSE = {600, 601}


def verify(patch, bits, chain=False):
    if chain:
        joint.verify(patch, bits)
    p, f = retained(*patch, [])
    assert {(125, 126, 240), (125, 240, 593), (126, 240, 600),
            (126, 600, 601), (126, 241, 601)} <= set(f)
    fan = [(240, 593, 617), (240, 600, 618), (240, 617, 619), (240, 618, 619)]
    front, back = CONTACTS['front'], CONTACTS['back']
    assert all(i < 617 and i not in (592, 593, 601) for r in front for i in r)
    assert all(i < 617 and i not in PAIR for r in back for i in r)
    rows = [[i-883 if i >= 1500 else i for i in v] for v in DATA['240']]+CONTACTS['extra']
    assert all(592 not in r and max(r) <= 619 for r in rows)
    tests(f, front+back)
    tests(f+fan, rows)
    fixed = {125, 126, 240, 241} | {i for r in front+back+rows for i in r if i < 617}
    fixed -= LOOSE | PAIR
    assert len(fixed) == 34
    w = [v if i in fixed else p[125] for i, v in enumerate(p)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'pair'
        compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+coordinates(w, bits), [front, back, rows])
    # The old projection and the entire negative case in joint_test
    # use only the earlier support and the early and late old rows.
    other = DATA['early']+DATA['late']+[[125, 592, 160, 556, 557], [160, 556, 125, 239, 592]]
    used = SUPPORT | {125, 126, 239, 240} | {i for r in other for i in r}
    assert used.isdisjoint(LOOSE)
    required = (used-PAIR) | fixed
    assert required.isdisjoint(MOVED | LOOSE)
    assert required == ({i for i, _ in joint.PINS} | {479})-LOOSE
    print('fixed for positive chart', sorted(fixed))
    print('fixed for joint obstruction', len(required))
    return required


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
