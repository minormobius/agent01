"""Extend the four-change witness to every star from 330 through 337 and 429."""

import json
from pathlib import Path

import long_straight_attain429 as local
from long_straight_pair523 import crossing, hinges, tri

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())


def extend(base, original, sides, z):
    q, h = base
    y, f = local.placement(base, original, sides, z, z)
    local.control.local(y, f, ROWS, set(h[847:1232]))

    # Two unchanged singles with their four incident bridges.
    keep = {335, 336}
    bridges = [r for r in h[847:1232] if not keep.isdisjoint(r)]
    singles = [r for r in h[1232:] if r[0] in keep]
    assert len(bridges) == len(singles) == 4
    names = {i: i for i in range(617)}
    for face in bridges+singles:
        assert (local.MOVED | set(sides)).isdisjoint(face)
        for i in face:
            if i not in names:
                names[i] = len(y)
                y.append(q[i])
        f.append(tuple(names[i] for i in face))
    return y, f


def verify(bases, original):
    local.reflected_inputs(bases, original)
    for index, base in enumerate(bases):
        for sides in local.COUNTS:
            print('sheet', index, 'side changes', sides)
            p, f = extend(base, original, sides, -1670)
            required = set(range(330, 338)) | {429} | ({383, 484} if sides else set())
            stars = tri.identify6(p, f)
            assert {t for t, n in stars.items() if n == 7} == set(range(232)) | required
            boxes, parts = {(): (12122, 19019), (439, 484): (12205, 19173),
                            (439, 452): (12317, 19285)}[sides]
            assert local.audit(p, f) == (boxes-2*index, parts-2*index, 58, 0)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0])
