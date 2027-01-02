"""Six fixed bridge tips force four changed interiors to close 532."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_gain532 as gain
import long_straight_fixed303 as fixed
from long_straight_fixed303 import crossing, tri
from long_straight_gain413 import fit

AXES = [(532, 683, 533, 625), (434, 836, 435, 692)]
TIPS = {625, 640, 683, 692, 816, 836}


def near(q, old, t):
    return sorted(old, key=lambda r: sum(
        (sum(q[i][j].lo for i in r)-3*q[t][j].lo)**2 for j in range(3)))[:40]


def single(q, h, bits, exe):
    # The 434 interiors stay. Use no other interiors.
    t, a, c, b = AXES[0]
    short = h[:847]+[r for r in h[847:1232] if {532, 434} & set(r[:2])]
    short += [r for r in h[1232:] if r[0] == 434]
    fan = [(t, a, 2000), (t, b, 2001), (t, 2000, 2001)]
    close = near(q, short, t)
    rows = [crossing.between(fan[:1], close), crossing.between(fan[1:], close+fan)]
    for sub, group in zip((fan[:1], fan), rows, strict=True):
        tri.tests(short+sub, group)
    return fixed.visit(q, h, AXES[0], rows, bits, exe, '--paired', fresh=2000)


def joint(q, h, bits, exe):
    # Only the 435 interiors stay. Both 532 and 434 vary on full circles.
    old = h[:847]+[r for r in h[847:1232] if {532, 434, 435} & set(r[:2])]
    assert {k for i, j, k in old[847:]} == TIPS-{640}
    old += [r for r in h[1232:] if r[0] == 435]
    tasks, fans, names = [], [], set()
    for axis in AXES:
        t, a, c, b = axis
        u = 2000+2*len(tasks)
        assert tuple(sorted((t, c)))+(a,) in old
        assert {j for i, k, j in old[847:] if t in (i, k)} == {a, b}
        fan = [(t, a, u), (t, b, u+1), (t, u, u+1)]
        fans.append(fan)
        close = near(q, old, t)
        groups = [crossing.between(fan[:1], close), crossing.between(fan[1:], close+fan)]
        for sub, group in zip((fan[:1], fan), groups, strict=True):
            tri.tests(old+sub, group)
            names.update(set().union(*group))
        names.update(axis)
        tasks.append((axis, groups))
    inter = crossing.between(*fans)
    tri.tests(fans[0]+fans[1], inter)
    names = sorted(k for k in names if k < 2000)
    assert len(names) <= 617 and len(q) < 2000
    rep = {k: i for i, k in enumerate(names)}
    rep.update({2000+i: 617+i for i in range(4)})
    lines = [[bits, len(names)]]+crossing.coordinates([q[j] for j in names], bits)

    def write(group):
        lines.append([len(group)])
        lines.extend([[rep[j] for j in row] for row in group])

    for axis, groups in tasks:
        lines.append([rep[j] for j in axis])
        for group in groups:
            write(group)
    write(inter)
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    result = subprocess.run([exe], text=True, input=request, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    if result.returncode == 0:
        return tuple(map(int, result.stdout.split()))


def mirrors(i, q, h):
    # Each of the two interiors is determined up to reflection if the
    # other stays. Test only against old triangles and retained bridges.
    short = h[:847]+[r for r in h[847:1232] if r[2] in TIPS]
    assert len(short) == 853
    short += [r for r in h[1232:] if r[0] in (434, 435)]
    edges = tri.edges(short)
    for t, a, b in [(434, 692, 836), (435, 816, 836)]:
        x, = [k for j, u, k in short if (j, u) == (t, a)]
        y, = [k for j, u, k in short if (j, u) == (t, b)]
        if t == 434:
            left = (434, x, 105, 550, 551) if i == 0 else (434, x, 293, 435, 816)
            right = (95, 198, 434, x, y)
        else:
            left = (433, 640, 435, 816, x)
            right = (435, y, 107, 292, 434)
        for k, anchors, row in [(x, [t, a, y], left), (y, [t, b, x], right)]:
            p = tri.reflected(q, k, anchors, edges)
            assert fit.five.pierces(p, tri.tests(short, [row]))


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        one, two = Path(tmp)/'one', Path(tmp)/'two'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), one, bits)
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), two, bits)
        for i, (q, h) in zip(range(2), bases, strict=True):
            mirrors(i, q, h)
            n, _ = single(q, h, bits, one)
            counts = joint(q, h, bits, two)
            print('disk, bits, one, two', i, bits, n, counts, flush=True)
            assert n == (15, 13)[i]
            assert counts == [(220, 7, 14, 98), (288, 7, 41, 459)][i]
            # Known feasible controls from the fixed-tip repair. Supply
            # the new positions of the pinned interiors in each test.
            p, _ = gain.place((q, h))
            assert single(p, h, bits, one) is None
            assert joint(p, h, bits, two) is None


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.prior.run(), 44 if '--fine' in sys.argv else 40)
