"""Exclude the last thirteen five-position repairs of 426,568,569."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_five426 as ends
import long_straight_switch426 as switch
from long_straight_front426 import CASES, G, free, gain, keep, seven, six, tri
from long_straight_transfer426 import omit
from check import I, Q, add, sub

START = set(json.loads(Path(switch.__file__).with_suffix('.json').read_text()))
LEFT = {341, 342, 408, 464, 471}
EDGE = (176, 177, 344, 568, 569)


def fan_cost(base, t, drop, bits, fan, third=(), fourth=()):
    x, rows, _ = six.prev.trim(keep.ITEMS[t], drop)
    for group, extra in zip(rows[2:], (third, fourth), strict=True):
        for row in extra:
            if list(row) not in group:
                group.append(list(row))
    assert free.support((x, rows, None)) <= G-drop
    result = free.visit(base, x, rows, bits, fan)
    assert result is not None, (t, drop)
    return result[0]


def turn(base, edge, lo, hi, sign, scale=1):
    o, j, a, b, k = edge
    assert lo < hi and lo*hi >= 0 and Q % (2048*scale) == 0
    unit = Q//(2048*scale)
    z = I(min(abs(lo), abs(hi))*unit, max(abs(lo), abs(hi))*unit)
    q, h = base
    p = q[:617]
    p[a] = add(p[o], six.circle(sub(p[j], p[o]), sub(p[a], p[o]),
                                1, z, 1 if lo >= 0 else -1))
    p[b] = six.five.roots(p, o, a, k)[sign]
    for _ in range(3):
        p[b] = seven.refine(p[b], p[o], p[a], p[k])
    return p, h


def bands(lo, hi, width):
    cuts = sorted(set(range(lo, hi, width)) | {hi} | ({0} if lo < 0 < hi else set()))
    return zip(cuts, cuts[1:])


def far(base, bits, old, fan):
    # Ignore both moving triples near 408 altogether.
    assert omit([128, 138], {530, 531}) == omit([130, 139], {566, 567}) == LEFT
    for edge, span, width in [
        ((204, 311, 531, 530, 310), [(-13, 27), None], 8),
        ((175, 345, 566, 567, 346), [(-1464, -1100), (-16, 262)], 8)
    ]:
        six.project(base, edge, G-LEFT, bits, old, ranges={edge[2]: span})
        for sign, segment in zip((1, -1), span, strict=True):
            if segment is None:
                continue
            total = 0
            for lo, hi in bands(*segment, width):
                p = turn(base, edge, lo, hi, sign)
                more = [(175, 567, 569, 617, 619)] if edge[2] == 566 and sign == 1 else []
                total += fan_cost(p, 569, LEFT, bits, fan, more)
            print('turn, sign, 569 visits', edge[2], sign, total)
    return {128, 130, 138, 139}


def middle(base, bits, old, wings, fan):
    assert CASES[42] == {312, 415, 533, 568, 569}
    edge = (206, 205, 312, 415, 313, 533, 532)
    seven.project(base, edge, G-{568, 569}, -33, 8, bits, wings)
    span = {568: [(-6, 140), None]}
    # Reverse the central axis when reconstructing the second wing.
    for lo, hi in [(-33, 0), (0, 8)]:
        p = keep.turn(base, (205, 206, 312, 533, 532), -hi, -lo, -1)
        six.project(p, keep.G, G-{415}, bits, old, ranges=span)
    assert free.support(keep.ITEMS[568]) <= G-{312, 415, 533}
    assert CASES[176] == {343, 407, 465, 568, 569}
    six.project(base, keep.G, G-{343, 407, 465}, bits, old, ranges=span)
    # Neither additional contact uses 312,415,533. One calculation covers both.
    drop = {312, 415, 533, 343, 407, 465}
    more = [(568, 619, 178, 179, 342), (179, 342, 568, 617, 619)]
    total = sum(fan_cost(turn(base, keep.G, i, i+2, 1), 568, drop, bits, fan, more)
                for i in range(-6, 140, 2))
    print('42 and 176, 568 visits', total)
    return {42, 176}


def moving344(base, bits, wings, fan):
    ids = {178, 185, 186, 201}
    drop = omit(ids, {344, 407, 568})
    assert drop == {346, 530, 531, 532, 533, 566, 567}
    assert CASES[187] == {344, 407, 534, 535, 568}
    # This also supplies the projection for 187. Reversing the axis
    # negates the parameter and leaves the ordered sphere anchors intact.
    edge = (177, 176, 344, 407, 343, 568, 569)
    seven.project(base, edge, G-drop-{534, 535}, -6, 23, bits, wings)
    third = [(568, 619, 178, 179, 342)]
    fourth = [(568, 620, 207, 314, 535), (179, 408, 568, 619, 620),
              (207, 535, 568, 618, 620)]
    total = 0
    for lo, hi, scale in [(-23, 2, 1), (2, 6, 8)]:
        for i in range(lo*scale, hi*scale):
            p = turn(base, EDGE, i, i+1, -1, scale)
            total += fan_cost(p, 568, drop | {407}, bits, fan, third, fourth)
    print('344, 568 visits', total)
    return ids


def shared(base, bits, old, wings, fan):
    assert CASES[213] == {345, 534, 535, 566, 569}
    edge = (175, 176, 345, 566, 567, 569, 568)
    reverse = (176, 175, 345, 569, 568, 566, 567)
    allowed = G-{534, 535}
    seven.project(base, edge, allowed, -6, 97, bits, wings)
    seven.project(base, reverse, allowed, -96, 6, bits, wings, positive=True)
    assert six.RANGES[534] == [(-77, 103), (-77, 5)]
    for i in [187, 213]:
        six.project(base, keep.P, G-(CASES[i]-{534, 535}), bits, old)
    # The 569 contacts do not need 535. Use two intervals for 534.
    for u, v in [(-77, 0), (0, 103)]:
        p = keep.turn(base, keep.P, u, v)
        total = sum(fan_cost(turn(p, EDGE, l, r, -1), 569, {407, 535}, bits, fan)
                    for l, r in bands(-23, 6, 4))
        print('187, 534 range, 569 visits', u, v, total)
        total = 0
        for j in range(-6, 96):
            # Both wings use the very same angle of 345. Keep the
            # first enclosure for 345, adding only 569 from the reverse turn.
            r = turn(p, edge[:5], j, j+1, 1)
            r[0][569] = turn(p, reverse[:5], -j-1, -j, -1)[0][569]
            total += fan_cost(r, 569, {535}, bits, fan)
        print('213, 534 range, 569 visits', u, v, total)
    return {187, 213}


def endpoint(base, bits, exe):
    assert CASES[230] == {345, 566, 567, 568, 569}
    job = ends.job(base, 15, bits, omit={566, 567}, central=True)
    result = subprocess.run([exe, '--central'], input=job, text=True,
                            check=True, stdout=subprocess.PIPE)
    ends.audit(base, 15, result.stdout, central=True)
    return {230}


def verify(bases, bits):
    base, other = bases
    assert keep.LARGER <= G and base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, wings, final = [Path(tmp)/s for s in ('pair', 'fan', 'wings', 'ends')]
        for mod, exe in [(six, old), (free, fan), (seven, wings), (ends, final)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        free.controls(base, bits, fan)
        done = far(base, bits, old, fan) | middle(base, bits, old, wings, fan)
        done |= moving344(base, bits, wings, fan)
        done |= shared(base, bits, old, wings, fan)
        done |= endpoint(base, bits, final)
        assert len(START) == 13 and done == START
        print('all thirteen excluded', sorted(done))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
