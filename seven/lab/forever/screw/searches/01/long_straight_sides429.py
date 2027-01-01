"""Test the four surviving triples with a fourth change at 420 or 509."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_extra560 as extra
import long_straight_four429 as four
import long_straight_pair523 as pair
import long_straight_turns429 as turns
from long_straight_four429 import R, axis, crossing, hinges, joint, link, tri
from long_straight_region429 import S
from long_straight_sets429 import DATA

MIRRORS = {420: [219, 325, 326], 509: [231, 330, 508]}
CASES = {337: {337, 428, 558}, 521: {520, 521, 558},
         523: {522, 523, 558}, 560: {558, 560, 561}}


def verify(bases, original, bits):
    p, h = pair.reflected_inputs(bases, original)
    q = bases[0][0]
    es = tri.edges(h[:847])
    core = [f for f in h[:847] if set(f) <= R]
    side = set(MIRRORS)
    for w, g in bases:
        assert h[:1232] == g[:1232]
        for i in extra.REGION | {508}:
            assert i in S
            assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(w[i], q[i]))
    earlier = {tuple(sorted(z | {i})) for z in CASES.values() for i in side}
    assert len(earlier) == 8 and earlier <= {tuple(r) for r in DATA["left"]}
    assert turns.AXES[337] == (183, 184, 63, 558, 559, 428, 336)
    assert turns.AXES[521] == (185, 336, 184, 520, 335, 0, 0)
    assert turns.AXES[523] == (188, 333, 187, 522, 332, 0, 0)
    assert turns.AXES[560] == (186, 334, 187, 561, 335, 0, 0)
    for t, z in CASES.items():
        if t != 337:
            assert z.isdisjoint({183, 337, 559})
        assert side.isdisjoint(turns.AXES[t]) and z.isdisjoint(side)
    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)

    # The two original 429 free-fan tests see neither mirror. Their
    # roots and axes also use no mirror coordinates.
    item, = [r for r in json.loads(pair.FREE.HERE.with_suffix('.json').read_text())['common']
             if r[0][0] == 429]
    x, rows = json.loads(pair.cancel.HERE.with_suffix('.json').read_text())
    assert side.isdisjoint(pair.FREE.support(item) | pair.FREE.support([x, rows, None]))
    expected = {337: [[-1, -1, 1, 1528, 1618], [-1, 1, 1, 1438, 1618]],
                521: [[-1, -1, 0, -2048, -1671], [1, -1, 0, 1664, 2048]],
                **extra.RANGES}
    with tempfile.TemporaryDirectory() as tmp:
        mesh, exe, path = [Path(tmp)/n for n in ('mesh', 'joint', 'link')]
        for src, out in [(turns.HERE, mesh), (joint.HERE, exe), (link.HERE, path)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for t in CASES:
            region = extra.REGION if t in extra.BRIDGES else R
            win = turns.windows((q, h), t, bits, mesh, region=region-side,
                                bridges=extra.BRIDGES.get(t, ()))
            print('omitting both', t, win)
            assert win == expected[t]
            turns.control(q, t, win)
        for i, anchors in MIRRORS.items():
            print('fourth change', i)
            assert set(anchors) <= S and all(z.isdisjoint(anchors) for z in CASES.values())
            before = tri.reflected(q, i, anchors, es)
            after = tri.reflected(p, i, anchors, es)
            # 523 negative, near zero, and [38,348]. The upper interval
            # uses the unchanged free-fan test in pair.upper.
            extra.negative((before, h), bits, exe)
            extra.small((before, h), original, bits, exe)
            pair.lower(after, h, bits, exe)
            four.without520(after, core, bits, exe)
            four.without561(after, core, bits, exe, path)
            # In the 337 case do not reflect 558. Its positive root uses
            # the unchanged free-fan test in axis.positive.
            axis.retained(before[:617], h, bits, exe)
            print('excluded with', i, sorted(CASES))
    print('excluded', len(earlier), 'of', len(DATA['left']))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
