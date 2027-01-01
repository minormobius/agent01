"""Five four-site exclusions by removing all contacts with selected labels."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_four429 import (NEG, POS, BAND, ANY, R, crossing, hinges,
                                    joint, other, rect, reflected_inputs, send,
                                    tri, witnesses)
from long_straight_sets429 import DATA


def verify(bases, original, bits):
    p, h = reflected_inputs(bases, original)
    core = [f for f in h[:847] if set(f) <= R]
    omit = {352, 611, 612, 332, 522, 525, 331, 410, 524}
    erase = {520, 521, 560, 561}
    cases = [set(z) for z in DATA['left']
             if (558 in z and set(z)-{558} <= omit)
             or ({522, 523} <= set(z) and set(z)-{522, 523} <= erase)]
    assert len(cases) == 5
    fixed = [f for f in core if omit.isdisjoint(f)]
    assert {183, 337, 559}.isdisjoint(omit)
    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)
    for t in (333, 334, 337):
        i, u, j, v = joint.AXES[t]
        assert {f for f in h[:847] if t in f} == {f for f in fixed if t in f} == {
            tuple(sorted(g)) for g in [(t, i, u), (t, u, v), (t, v, j)]}

    with tempfile.TemporaryDirectory() as tmp:
        gate, exe = [Path(tmp)/n for n in ('gate', 'joint')]
        tri.compile_cover(hinges.HERE.with_suffix('.cpp'), gate, bits)
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        item, = [r for r in json.loads(hinges.free.HERE.with_suffix('.json').read_text())['common']
                 if r[0][0] == 429]
        assert erase.isdisjoint(hinges.free.support(item) | set(hinges.HINGES[523]))
        hinges.screen(bases[0], 523, bits, gate, region=R-erase)
        # hinges.exclude for 523 now applies unchanged.

        left, main, wing = [witnesses(core, t, omit) for t in (333, 334, 337)]
        a, b = joint.ARCS[334]
        x = joint.ARCS[333][0]
        print('333', send(exe, bits, p, 333, 0, left+[rect(other(x), ANY)]))
        print('334', send(exe, bits, p, 334, 0,
                          main+[rect(other(a), ANY)+rect(a, other(b))]))
        print('337', send(exe, bits, p, 337, 0, wing+[rect(POS, other(BAND))], wing=True))
        g, f = joint.faces(334, 617), joint.faces(333, 620)
        across = crossing.between(g, f)
        tri.tests(fixed+g+f, across)
        inner = [crossing.shift(group, 3) for group in left]
        blocks = rect([r for r in a if r[0] == -1], b)
        print('negative', send(exe, bits, p, 334, -1, main+inner+[across, x, ANY, blocks]))
        bridges = []
        for side, j in enumerate((428, 558)):
            tip = [(337, j, 623)]
            rows = [[623 if v == 617+side else v for v in r] for r in wing[side]]
            rows.extend(crossing.between(g, tip))
            tri.tests(fixed+g+tip, rows)
            bridges.append(rows)
        blocks = rect([r for r in a if r[0] == 1], b)
        print('positive', send(exe, bits, p, 334, 1, main+bridges+[NEG, BAND, blocks]))
    print('excluded', [sorted(z) for z in cases])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
