"""Use reflection alternatives and the 109-label bound for the whole sixth disk."""

from copy import deepcopy
import json
from pathlib import Path
import sys
import tempfile

import long_straight_region429 as region
import long_straight_refit314 as refit
from long_straight_region429 import R, S, FREE, joint, tri
from long_straight_growth145 import crossing

HERE = Path(__file__)
REPEAT = {387: 479, 504: 490, 525: 558, 568: 535}


def reduced(base, items, bits, fan):
    q, h = base
    es = tri.edges(h[:847])
    gaps = {t: FREE.support(item) for t, item in items.items()}
    for t, i in REPEAT.items():
        assert (t, i) in refit.single.REPEAT and i in gaps[t]
        anchors = sorted({j for e in es if i in e for j in e}-{i})
        assert len(anchors) == 3
        p = tri.reflected(q, i, anchors, es)
        x, rows = refit.single.DATA['new387'] if t == 387 else items[t][:2]
        assert x[0] == t
        counts = FREE.visit((p, h), x, rows, bits, fan)
        assert counts is not None
        gaps[-1000-t] = (gaps[t] | FREE.support([x, rows, None]) | set(anchors))-{i}
        print('two-root cut', t, i, len(gaps[-1000-t]), counts[0])

    # When 558 changes with anchors fixed, either position of 420 is
    # impossible by the two retained-star tests in refit.cost.
    x, rows, _ = items[429]
    short = [[r for r in g if {339, 341, 559}.isdisjoint(r)] for g in rows]
    assert FREE.support([x, short, None]) <= gaps[429]-{339, 341, 559}
    data = deepcopy(joint.DATA)
    for t in refit.KEEP:
        data[str(t)] = [[r for r in g if {508, 509, 512, 513}.isdisjoint(r)]
                        for g in data[str(t)]]
    fixed = joint.labels(refit.KEEP, data)
    assert refit.KEEP == {333, 334, 337} and refit.ANCHORS == [183, 337, 559]
    assert 420 not in gaps[429] and {558, 420} <= fixed
    gaps[-2429] = ((gaps[429]-{339, 341, 559}) | fixed | {183, 337, 559, 219, 325, 326})-{558, 420}
    assert gaps[-2429] <= R
    gaps[-429] = R
    gaps[-430] = S
    return gaps


def verify(bases, original, bits):
    # Earlier proofs supply the cost-three and cost-four lemmas. Replay
    # the individual fans, shortened support, pin screening and new cuts.
    FREE.verify(bases, bits)
    data = json.loads(FREE.HERE.with_suffix('.json').read_text())
    weights = json.loads(HERE.with_suffix('.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        fan, triple = [Path(tmp)/s for s in ('fan', 'triple')]
        for src, out in [(FREE.HERE, fan), (joint.HERE, triple)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for i, (base, cert) in enumerate(zip(bases, weights, strict=True)):
            region.verify(base, bits, fan)
            assert refit.cost(base, original, bits, fan, triple) == R
            items = {r[0][0]: r for r in data['common']+data['extra'][i]}
            gaps = reduced(base, items, bits, fan)
            q, h = base
            answer = FREE.check((q[:617], h[:847]), gaps, 0, cert, costs={-429: 3, -430: 4})
            assert answer == [15, 14][i]
            print('old changes before and after the two flips', answer, answer-2)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(refit.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
