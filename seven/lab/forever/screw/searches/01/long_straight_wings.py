"""Force 553 or 590 to move if at most four labels of the 97 change."""

from copy import deepcopy
import json
from pathlib import Path
import tempfile

import long_straight_localfour as local
from long_straight_fifteen import crossing, compile_cover, run
from long_straight_threechanges import moving_pairs, reflected, edges, retained

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
MASK = set(local.DATA['masks'][3])


def reflection(p, f, bits):
    cases = DATA['reflected']
    active = {109, 110, 233, 234, 386, 553} | local.labels(cases)
    assert len(active) == 11 and active <= MASK
    w = reflected(p, 386, [109, 233, 234], edges(f))
    old = [r for r in f if set(r) <= active]
    assert {(109, 233, 386), (109, 234, 386), (110, 233, 553)} <= set(old)
    # Some contacts use edges of old faces omitted from this small set.
    rim = [e for e in edges(f) if set(e) <= active]
    crossing.trial(old+rim, 233, 386, 553, 617, cases)
    w = [v if i in active else p[233] for i, v in enumerate(w)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        compile_cover(Path(local.fifteen.__file__).with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+crossing.coordinates(w, bits), [cases])
    return {386}, active


def relaxed(source, omit, ranges, extra=None):
    # Remove every occurrence, including contacts used in circle filters.
    # All complements are verified anew against the smaller lists.
    job = deepcopy(source)
    key, turn, a, b, old, new = job
    for rows in [turn[1], a[1], b[1], old, new]:
        rows[:] = [r for r in rows if omit.isdisjoint(r)]
    if extra is not None:
        more_old, more_new = DATA[extra]
        old[:0] = more_old
        new[:0] = more_new
    for i, arc in ranges.items():
        job[i][2] = arc
    active = local.labels([key, old, new])
    for row in (turn, a, b):
        active |= local.circle(row)
    assert active <= MASK and active.isdisjoint(omit)
    return set(key[:2]+key[6:7]), active, job


def turns():
    left, _, right = local.minimum.DATA['turns']
    assert left[0][:2] == [553, 552] and right[0][:2] == [590, 591]
    yield relaxed(left, {235, 424, 478, 479, 556, 557, 588, 589, 592, 593}, {
        1: [[-1, 1, 202, 593], [1, -1, 0, 718], [1, 1, 0, 250]]}, 'left')
    yield relaxed(right, {478, 479, 556, 557, 588, 589, 592, 593}, {
        1: [[-1, -1, 0, 46], [-1, 1, 0, 921], [1, 1, 0, 31]],
        3: [[-1, -1, 0, 390], [-1, 1, 0, 156], [1, 1, 0, 656]]}, 'right')
    q, source = local.triples.DATA['jobs'][0]
    assert q == [232, 387, 552] and len(source[0]) == 8
    yield relaxed(source, {479}, {
        1: [[-1, -1, 202, 1000], [1, 1, 906, 1000]],
        3: [[-1, -1, 0, 281], [-1, 1, 0, 562], [1, -1, 0, 875],
            [1, 1, 0, 46], [1, 1, 218, 656]]})


def verify(patch, bits, chain=False):
    if chain:
        local.verify(patch, bits, True)
    p, f = retained(*patch, [])
    cuts = [reflection(p, f, bits)]
    queue, pending = [], []
    for moved, active, job in turns():
        cuts.append((moved, active))
        queue.append(([v if i in active else p[109] for i, v in enumerate(p)], job))
        pending.append(tuple(sorted(moved)))
    moving_pairs(p, f, pending, bits, queue, bound_roots=True)
    left = local.DATA['remaining']
    assert len(left) == 22
    for moved, active in cuts:
        removed = [q for q in left if active.intersection(q) == moved]
        left = [q for q in left if q not in removed]
        print('turn or flip', sorted(moved), 'dependencies including movers', len(active),
              'excluded', removed)
    assert left == DATA['remaining'] and len(left) == 7
    assert all(set(q) & {553, 590} for q in left)
    print('remaining', len(left), 'possible sites', sorted(set().union(*left)))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
