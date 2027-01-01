"""Two further angle restrictions when 558 returns to its earlier position."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_turns429 as turns
from long_straight_three429 import joint, hinges, send, five, crossing
from long_straight_choices429 import R, FREE, tri

REGION = R | {90, 210, 211, 317, 526, 527}
BRIDGES = {560: [(334, 560, 186), (334, 429, 187)],
           523: [(333, 523, 188), (333, 429, 187)]}
RANGES = {560: [[-1, -1, 0, -20, 358]],
          523: [[-1, -1, 0, 964, 1115], [-1, 1, 0, -167, -60], [-1, 1, 0, 3, 348]]}


def negative(base, bits, exe):
    q, h = base
    p = tri.reflected(q, 558, [183, 337, 559], tri.edges(h[:847]))
    p = hinges.turn(p, 523, -1, -172, -60, scale=2048)
    assert turns.AXES[523][:3] == hinges.HINGES[523][:3] == (188, 333, 187)
    assert (187, 188, 333) in h[:847] and (188, 333, 523) in h[:847]
    assert joint.AXES[334] == (560, 186, 429, 187)
    core = [f for f in h[:847] if set(f) <= R-{522}]
    assert {f for f in h[:847] if 334 in f} == {
        (186, 334, 560), (186, 187, 334), (187, 334, 429)}
    faces = joint.faces(334, 617)
    groups = [[r for r in group if {508, 509, 512, 513, 522}.isdisjoint(r)]
              for group in joint.DATA['334']]
    for group, extra in zip(groups, [faces[:1], faces[1:2], faces], strict=True):
        tri.tests(core+extra, group)
    all_arcs = joint.complement([])
    counts = send(exe, bits, p, 334, 0, groups+[joint.rectangles(all_arcs, all_arcs)])
    print('523 negative excluded at 334', bits, counts)


def small(base, original, bits, exe):
    q, h = base
    p = q[:617]
    # By the two roots argument in refit314.cost, returning to the earlier
    # root of 558 is forced. Use the narrower original enclosure here.
    assert all(p[j] is original[j] for j in (183, 337, 559))
    tri.reflected(p, 558, [183, 337, 559], tri.edges(h[:847]))
    assert five.norm2(five.sub(p[558], original[558])).lo > 0
    p[558] = original[558]
    assert joint.AXES[337] == (428, 184, 558, 183)
    core = [f for f in h[:847] if set(f) <= R-{522}]
    assert {f for f in h[:847] if 337 in f} == {
        (183, 337, 558), (183, 184, 337), (184, 337, 428)}
    faces = joint.faces(337, 617)
    groups = [[r for r in group if {508, 509, 512, 513, 522}.isdisjoint(r)]
              for group in joint.DATA['337']]
    for group, extra in zip(groups, [faces[:1], faces[1:2], faces], strict=True):
        tri.tests(core+extra, group)
    arcs = joint.complement([])
    for lo, hi in [(3, 35), (35, 36), (36, 38)]:
        y = hinges.turn(p, 523, -1, lo, hi, scale=2048)
        result = send(exe, bits, y, 337, 0, groups+[joint.rectangles(arcs, arcs)])
        print('523 small excluded at 337', bits, lo, hi, result)


def verify(bases, original, bits):
    for item in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']:
        if item[0][0] in {383, 484}:
            assert REGION.isdisjoint(FREE.support(item))
    previous = json.loads(turns.HERE.with_suffix('.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'angles'
        tri.compile_cover(turns.HERE.with_suffix('.cpp'), exe, bits)
        fan = Path(tmp)/'fan'
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), fan, bits)
        for base in bases:
            negative(base, bits, fan)
            small(base, original, bits, fan)
            for t, bridges in BRIDGES.items():
                old = turns.windows(base, t, bits, exe)
                assert old == previous[str(t)]
                extended = turns.windows(base, t, bits, exe, region=REGION)
                found = turns.windows(base, t, bits, exe, region=REGION, bridges=bridges)
                print(bits, t, 'old faces', extended, 'with bridges', found)
                assert found == RANGES[t]
                turns.control(base[0], t, found)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
