"""Recovering 313 and 329 forces changes inside the 28-star patch."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_open656 as patch
from long_straight_pair523 import ANY, crossing, five, hinges, joint, rect, tri
from long_straight_paths import pierces

CONTACTS = json.loads(Path(__file__).with_suffix('.json').read_text())


def cover(y, g, bits, exe, t, axis, rows, arcs):
    j, c, k, d = axis
    fixed = [r for r in g[:847] if 63 not in r]
    assert {r for r in g[:847] if t in r} == {
        tuple(sorted(r)) for r in [(t, j, c), (t, c, d), (t, d, k)]}
    p = y[:617]
    fan = [(t, j, 617), (t, k, 618), (t, 617, 619), (t, 618, 619)]
    if t == 313:
        # Slot 63 is the first inner point at 534. Slot 618 is the
        # variable bridge tip shared with 313.
        assert k == 534 and (534, 679, 680) in g
        p[63] = y[680]
        fan.append((63, 534, 618))
    lines = [[bits, 0, t, *axis]]+crossing.coordinates(p, bits)
    for group, faces in zip(rows, (fan[:1], fan[1:2], fan), strict=True):
        tri.tests(fixed+faces, group)
        lines.extend([[len(group)], *group])
    blocks = rect(ANY, arcs)
    lines.extend([[len(blocks)], *blocks])
    text = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    result = subprocess.run([exe], input=text, text=True, check=True, stdout=subprocess.PIPE)
    print(result.stdout.strip())


def verify(bases, original, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'joint'
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        for index, base in enumerate(bases):
            y, g = patch.build(base, original, ())
            assert (313, 534, 679) in g and (329, 508, 694) in g
            assert ['B', 534, 313, 207, 833, -1, -20392778] in patch.DATA
            assert ['B', 508, 329, 231, 874, 1, -58274209] in patch.DATA
            alt = tri.reflected(y, 679, [313, 534, 680], tri.edges(g))
            assert pierces(alt, tri.tests(g, [[679, 680, 207, 534, 535]]))
            alt_inner = tri.reflected(y, 680, [534, 679, 681], tri.edges(g))
            assert pierces(alt_inner, tri.tests(g, [[178, 343, 534, 679, 680]]))
            assert all({439, 452, 484}.isdisjoint(row)
                       for item in CONTACTS for group in item for row in group)
            cover(y, g, bits, exe, 313, (415, 206, 534, 207), CONTACTS[0],
                  [[-1, 1, 0, 350]])
            cover(y, g, bits, exe, 329, (421, 222, 508, 231), CONTACTS[1],
                  [[1, -1, 0, 275], [1, 1, 0, 750], [-1, -1, 275, 450]])

            # Relative to the local 28-star placement a single tip change
            # suffices to add 329. Here 697 is the formerly absent tip 850.
            assert (508, 694, 695) in g and (222, 329, 421) in g
            assert (329, 421, 850) in base[1] and (329, 508, 874) in base[1]
            w = tri.reflected(y, 694, [329, 508, 695], tri.edges(g))
            assert five.norm2(five.sub(y[694], w[694])).lo > 0
            w.append(five.point(w, 329, 421, 222, 1, -90000000))
            w.append(five.roots(w, 329, 697, 694)[1])
            f = g+[(329, 421, 697), (329, 697, 698), (329, 694, 698)]
            stars = tri.identify6(w, f)
            assert {t for t, n in stars.items() if n == 7} == set(range(232)) | patch.TARGET | {329}
            patch.local.audit(w, f)

            # The reference bridge at 987 prevents this exact flip on
            # either restored ring. It is outside both lists of changes.
            assert all(r[3] != 987 for rows in patch.BRIDGES for r in rows)
            assert all(r[4] != 987 for r in patch.DATA+patch.ROWS[:3]+patch.local.ROWS
                       if r[0] == 'B')
            prior = patch.dense.relay.DATA['growth'][index]
            prior_rows = [r for block in prior for r in block]+patch.dense.DATA[index]
            assert all(r[4] != 987 for r in prior_rows if r[0] == 'B')
            assert (512, 513, 987) in base[1]
            q = base[0][987]
            assert pierces(w+[q], tri.tests(f+[(512, 513, 699)], [[329, 694, 512, 513, 699]]))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch0 = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch0), patch0[0], 44 if '--fine' in sys.argv else 40)
