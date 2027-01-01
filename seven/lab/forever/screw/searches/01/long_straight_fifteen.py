"""Eight old faces and one more edge already prevent a full fan at 233."""

import json
from pathlib import Path
import tempfile

from long_straight_hinge386 import crossing, retained, compile_cover, run
from long_straight_optimal import fan
from long_straight_gaps6 import disjoint
from long_straight_gates import edges
from check import I, Q

SITES = {109, 110, 111, 114, 115, 159, 160, 232, 233, 234, 376, 386, 427, 553, 590}
DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def verify(p, f, bits):
    old = [r for r in f if set(r) <= SITES]
    rim = [e for e in edges(f) if set(e) <= SITES]
    assert len(old) == 8 and set(rim)-edges(old) == {(159, 160)}
    assert {(109, 233, 386), (109, 110, 233), (110, 233, 553)} <= set(old)
    cases = DATA['contacts']
    assert len(cases) == 14
    crossing.trial(old+[(159, 160)], 233, 386, 553, 617, cases)
    w = [v if i in SITES else p[233] for i, v in enumerate(p)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+crossing.coordinates(w, bits), [cases])
        assert Q % 50000 == 0
        e = Q // 50000
        padded = [tuple(I(x.lo-e, x.hi+e) for x in v) for v in w]
        run([exe], [[bits]]+crossing.coordinates(padded, bits), [cases])
    # Delete one named vertex and its incident simplices. Keep all
    # surviving edges, even those that lost their last incident face.
    controls = DATA['deletions']
    assert {int(i) for i in controls} == {114, 232, 234, 376, 427, 590}
    for i, (a, b, sign) in controls.items():
        assert abs(sign) == 1
        h = [r for r in old+rim+[(v,) for v in SITES] if int(i) not in r]
        q, g = w.copy(), old.copy()
        fan(q, g, 233, sign, [[386, 109, *a], [553, 110, *b]])
        for r in g[len(old):]:
            for other in h:
                disjoint(q, r, other)
            h.append(r)
        print('233 works after deleting', i)
    return SITES


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    c = crossing
    q, g = c.together(*c.complete(*c.repair(*c.start())))
    patch = c.both(q, c.gains(*c.build(q, g))[-1])
    verify(*retained(*patch, []), 44 if '--fine' in sys.argv else 40)
