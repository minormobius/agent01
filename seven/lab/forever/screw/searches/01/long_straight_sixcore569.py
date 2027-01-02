"""Transfer the old four-change covers and localize the alternative to K."""

from collections import Counter
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_five426 as ends
import long_straight_sixlock569 as lock
import long_straight_twoextra569 as extra
from long_straight_sixsets569 import G, K, R, M, free, gain, keep, sets, six, tri
from long_straight_sixturns569 import projected, union

ROWS = list(map(set, json.loads(Path(lock.__file__).with_suffix('.json').read_text())))
ANCHORS = {3: {206, 207, 312, 314}, 5: {208, 207, 537, 313, 582},
           12: set(ends.CASES[12]), 15: set(ends.CASES[15]),
           24: set(keep.F) | set(keep.P), 25: {202, 203, 309, 308, 207, 313, 314}}
EXCEPTION = {314, 339, 534, 535, 536, 582}
MIRROR = {208, 314, 315, 534, 535, 536}


def group(n):
    pattern = keep.CASES[n]
    center = 568 if n == 15 else 569
    protect = ANCHORS[n] | {176} | free.support(keep.ITEMS[center])
    if n in (3, 5, 15, 24):
        protect |= {572, 573, 470, 471, 464, 465, 340}
    if n == 15:
        protect |= {530, 531, 532, 533}
    ids = projected(ROWS, pattern, protect)
    assert len(ids) == {3: 41, 5: 35, 12: 50, 15: 41, 24: 41, 25: 44}[n]
    omit = union(ROWS, ids)-pattern
    assert omit.isdisjoint(protect) and free.support(keep.ITEMS[center]) <= G-omit
    return ids, omit


def endpoints(base, n, omit, bits, exe):
    # Record the complete ordered projection with and without the extra
    # sites. The fan has the same rows, inputs and chart for every cell.
    outputs = []
    for drop in (set(), omit):
        data = ends.job(base, n, bits, omit=drop)
        result = subprocess.run([exe, '--cells-only'], input=data, text=True,
                                stdout=subprocess.PIPE, check=True)
        header, *cells, counts = result.stdout.splitlines()
        assert counts == '0 0' and len(cells) == len(set(cells)) == (703 if n == 12 else 988)
        assert len(cells) == int(header.split()[-1])
        outputs.append(cells)
    assert outputs[0] == outputs[1]
    print('unchanged endpoint projection', n, len(outputs[0]), flush=True)


def changed208(base, bits, two, fan):
    # The origin for the first turn must change after reflecting 208.
    p, h = keep.reflect(base, 208, [94, 207, 537], G-MIRROR)
    assert (94, 207, 208) in h[:847] and 315 not in G
    p[314] = p[94]
    cells, stats = keep.pair_cells((p, h), *keep.TWO[5], bits, two, G)
    assert stats == [25, 2650, 250]
    assert all(d == 1 and 3 <= j < 24 for d, j, *_ in cells)
    assert free.support(keep.ITEMS[569]) <= G-(MIRROR-{534})
    # [3,15] is already covered by the earlier two-pair fan at 569.
    cuts = [15, 18, 21, 22, 23, 24]
    visits = sum(keep.visit(keep.turn(base, keep.P, u*32, v*32), 569,
                            MIRROR-{534}, bits, fan) for u, v in zip(cuts, cuts[1:]))
    print('reflected 208, extra 569 visits', visits, flush=True)


def remaining():
    removed = {ROWS.index(MIRROR)}
    for n in ANCHORS:
        rows, _ = group(n)
        assert rows.isdisjoint(removed)
        removed.update(rows)
    live = [e for i, e in enumerate(ROWS) if i not in removed]
    assert len(live) == 288 and [e for e in live if not e <= K] == [EXCEPTION]
    assert all(e.isdisjoint({309, 426}) for e in live)
    print('remaining, overlap with M', len(live), Counter(tuple(sorted(e & M)) for e in live))
    consequences(live)
    return list(map(sorted, live))


def transversals(rows, budget):
    if not rows:
        yield set()
    elif budget:
        for i in sorted(rows[0]):
            for sub in transversals([e for e in rows if i not in e], budget-1):
                yield sub | {i}


def consequences(live):
    # Any support of cost <=6 for both stars either contains M or is
    # one of the surviving six-sets. Quotas persist under containment.
    family = live+[M]
    quotas = [
        {407, 408, 534, 535, 569},
        {408, 464, 465, 531, 533, 534, 535, 566, 567, 568, 573},
        {314, 341, 407, 408, 415, 426, 464, 465, 531, 533, 534, 535, 566, 567, 568, 569, 572, 573},
    ]
    assert {frozenset(t) for t in transversals(family, 5)} == {frozenset(quotas[0])}
    for i, q in enumerate(quotas, 1):
        assert q <= R and all(len(q & e) >= i for e in family)
    # For a gain use the extra-pair proof as well.
    pairs = extra.LIVE-{(532, 533)}
    gains = live+[M | set(e) for e in pairs]
    assert len(pairs) == 6 and len(gains) == 294
    assert all(len(e) == 6 and e <= R for e in gains)
    assert len(set.union(*gains)) == 47
    assert all(e <= K or e == EXCEPTION for e in gains)
    assert all(len(e & keep.choices.J) >= 4 for e in gains)
    assert len(set.union(*(e for e in gains if e != EXCEPTION))) == 46


def verify(bases, bits, parts=('old', 'ends')):
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(base[0][i], other[0][i], strict=True))
    assert K <= G <= R and 409 not in R
    for sheet in bases:
        assert not sets.filter_disk(sheet, [sorted(EXCEPTION)], allowed=R | {409}, expected=1)
    with tempfile.TemporaryDirectory() as tmp:
        if 'old' in parts:
            old, two, fan = (Path(tmp)/s for s in ('old', 'two', 'fan'))
            for mod, exe in [(six, old), (keep, two), (free, fan)]:
                tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
            for n in [3, 5]:
                keep.project_two(base, n, bits, two, allowed=G-group(n)[1])
            cells, stats = keep.pair_cells(base, *keep.TWO[25], bits, two, G-group(25)[1])
            assert stats == [29, 5046, 207]
            assert all(d == 1 and -6 <= j < 15 for d, j, *_ in cells)
            print('case 25, products and retained', stats)
            allowed = G-group(24)[1]
            six.project(base, keep.P, allowed-{568, 569}, bits, old)
            six.project(base, keep.F, allowed-{534, 535}, bits, old)
            changed208(base, bits, two, fan)
        if 'ends' in parts:
            exe = Path(tmp)/'ends'
            tri.compile_cover(Path(ends.__file__).with_suffix('.cpp'), exe, bits)
            for n in [12, 15]:
                endpoints(base, n, group(n)[1], bits, exe)
    return remaining()


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    result = verify(gain.run(), 44 if '--fine' in sys.argv else 40)
    assert result == json.loads(Path(__file__).with_suffix('.json').read_text())
