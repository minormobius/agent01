"""Reframe the right run in the triangle 176,345,569 and test the full 569 fan."""

from collections import Counter
from pathlib import Path
import sys
import tempfile

from long_straight_runs569 import G, REGION, control, free, gain, project, seven, six, tri
import long_straight_runs569 as runs
from long_straight_frame567 import A, B, H, R, U, Z
from long_straight_triad569 import JOB
from check import I, cross, dot, norm2, rat, sub


def contacts():
    x, rows, _ = six.prev.trim(JOB, set())
    rows[0].extend([(345, 569, 93, 204, 205), (345, 569, 205, 532, 533),
                    (532, 533, 345, 569, 617), (59, 64, 345, 569, 617),
                    (569, 617, 175, 176, 345)])
    rows[1].extend([(569, 618, 59, 64, 179), (569, 618, 50, 59, 64),
                    (569, 618, 207, 313, 534), (569, 618, 206, 207, 313),
                    (568, 618, 64, 181, 182), (64, 180, 568, 569, 618),
                    (59, 64, 568, 569, 618), (568, 569, 64, 179, 180)])
    rows[3].append((569, 618, 207, 313, 534))
    assert x == [569, 345, 568, 176] and free.support((x, rows, None)) <= G
    return x, rows


def trig(i, n):
    t = I(rat(i, n).lo, rat(i+1, n).hi)
    return (U-t*t)*(U+t*t).inv(), rat(2)*t*(U+t*t).inv()


def old_frame(q):
    # At 175, put 176 on the first axis and the reference 345 in the xy plane.
    u, a = [sub(q[z], q[175]) for z in (176, 345)]
    points = {}
    for z in (free.support(JOB) | {344, 567})-{175, 176, 345, 566, 568, 569}:
        v = sub(q[z], q[175])
        x = dot(u, v)
        points[z] = (x-U, (dot(a, v)-H*x)*R.inv(), dot(cross(u, a), v)*R.inv())
    return points


def frame(points, i, j, n):
    # Undo the first turn about 175--176. The translated first
    # coordinate above has already put the origin at 176.
    r, t = trig(i, n)
    m, s = trig(j, n)
    p = [(Z, Z, Z)]*617
    for z, (x, y, w) in points.items():
        y, w = r*y+t*w, r*w-t*y
        # Change axes to 345 and the transverse component of 175.
        x, y = R*y-H*x, -R*x-H*y
        p[z] = (x, m*y+s*w, m*w-s*y)
    p[175], p[345], p[569] = (H, R*m, -R*s), A, B
    return p


def complete(p):
    # The surviving signs are positive for both 568 and 566.
    v = p[344]
    a, b, c = dot(v, A)-H, -dot(v, cross(B, A)), dot(v, sub(B, A))-H
    discr = b*b-a*c
    if b.hi >= 0 or discr.lo <= 0:
        return False
    t = c*(discr.root()-b).inv()
    p[568] = six.circle(B, A, -1, t, 1)
    if dot(cross(B, v), p[568]).lo <= 0:
        return False
    p[566] = six.five.roots(p, 175, 345, 567)[1]
    for _ in range(4):
        p[566] = seven.refine(p[566], p[175], p[345], p[567])
    return True


def right(base, cells, bits, fan):
    q, h = base
    points = old_frame(q)
    x, rows = contacts()
    assert free.support((x, rows, None)) <= set(points) | {175, 176, 345, 566, 568, 569}
    # The other angular projection in five426 case 15 puts the turn
    # of 569 from 344 on T+ with |z| at least 9/512.
    lower = rat(3*9**2, 512**2+9**2)
    count = Counter()

    def cover(i, j, n, mask):
        p = frame(points, i, j, n)
        if norm2(sub(B, p[344])).hi < lower.lo:
            count['distance'] += 1
            return
        if mask == 8 and complete(p):
            result = free.visit((p, h), x, rows, bits, fan)
            if result is not None:
                count['visits'] += result[0]
                count['fans'] += 1
                return
        assert n < 8192, (i, j, n, mask)
        count['subdivisions'] += 1
        for u in (2*i, 2*i+1):
            for v in (2*j, 2*j+1):
                cover(u, v, 2*n, mask)

    for index, (s, i, t, j, mask) in enumerate(cells):
        assert s == t == 1 and mask in (2, 8)
        cover(i, j, 512, mask)
        if index % 100 == 99:
            print('covered', index+1, count)
    assert count['distance']+count['fans'] == len(cells)+3*count['subdivisions']
    print('right', count)


def verify(bases, bits):
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        exe, fan = [Path(tmp)/s for s in ('runs', 'fan')]
        for module, target in [(runs, exe), (free, fan)]:
            tri.compile_cover(Path(module.__file__).with_suffix('.cpp'), target, bits)
        cells = project(a, 'right', 9, bits, exe)
        control(a, 'right', 9, cells)
        right(a, cells, bits, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
