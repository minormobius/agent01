"""Local cost-two inequalities and a stronger charge on the original fifth disks."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_charge429 as charge
from long_straight_charge429 import FREE, joint, region, refit, tri, crossing

CERT = json.loads(Path(__file__).with_suffix('.json').read_text())
OMIT = {383: {506}, 387: {553}, 413: {532, 533}, 596: {605, 606},
        445: {447, 507, 598, 599}, 504: {507}, 571: {491, 503},
        569: {532, 533}, 593: {553, 386, 233}}


def additional(base, items, gaps, cert, bits, exe):
    q, h = base
    es = tri.edges(h[:847])
    # Derive supports from the actual rows. No special treatment of a
    # site's index in the list of centers is needed.
    sources = {key for key, _ in cert['pairs']}
    sources.update(row[1] for row in cert['rows'] if len(row) == 3)
    variants = items.copy()
    for key in sorted(sources):
        if not 3000 <= key < 4000:
            continue
        t = key-3000
        x, rows, _ = items[t]
        kept = [[r for r in group if OMIT[t].isdisjoint(r)] for group in rows]
        counts = FREE.visit(base, x, kept, bits, exe)
        assert counts is not None
        variants[key] = x, kept, counts
        gaps[key] = FREE.support(variants[key])
        assert gaps[key] <= gaps[t]-OMIT[t]
        print('shortened', key, len(gaps[key]), counts[0])

    tests = {(source, -step-1) for source, steps in cert['pairs']
             for step in steps if step < 0}
    tests.add((571, 492))
    alternatives = {}
    for key, i in sorted(tests):
        t = key % 1000
        assert (t, i) in refit.single.REPEAT and i in gaps[key]
        anchors = sorted({j for e in es if i in e for j in e}-{i})
        assert len(anchors) == 3
        w = tri.reflected(q, i, anchors, es)
        x, rows = refit.single.DATA['new387'] if t == 387 else variants[key][:2]
        assert x[0] == t
        counts = FREE.visit((w, h), x, rows, bits, exe)
        assert counts is not None
        support = (FREE.support([x, rows, counts]) | set(anchors))-{i}
        alternatives[key, i] = support
        print('alternative', key, i, len(support), counts[0])
    gaps[-1571] = (gaps[571]-{492}) | alternatives[571, 492]
    return alternatives


def bound(index, base, items, gaps, bits, exe):
    cert = CERT[index]
    alternatives = additional(base, items, gaps, cert, bits, exe)
    q, h = base
    result = FREE.check((q[:617], h[:847]), gaps, 0, cert,
                        costs={-429: 3, -430: 4}, alternatives=alternatives)
    print('required from original, after two and after six changes',
          result, result-2, result-6)
    assert result == [19, 17][index]


def verify(bases, original, bits, charge_bound=bound):
    # As in charge429 the cost-three and cost-four lemmas are separate
    # inputs. Replay their support checks as well as the free-fan tests.
    FREE.verify(bases, bits)
    data = json.loads(FREE.HERE.with_suffix('.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        fan, triple = [Path(tmp)/s for s in ('fan', 'triple')]
        for src, out in [(FREE.HERE, fan), (joint.HERE, triple)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for i, base in enumerate(bases):
            region.verify(base, bits, fan)
            assert refit.cost(base, original, bits, fan, triple) == charge.R
            items = {r[0][0]: r for r in data['common']+data['extra'][i]}
            gaps = charge.reduced(base, items, bits, fan)
            charge_bound(i, base, items, gaps, bits, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(refit.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
