"""Exclude the complete star at 567 across the entire forced turn for 569."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_relay568 as relay
from long_straight_solo569 import G, MOVED, five, free, gain, six, tri
from long_straight_turn567 import EXTRA
from check import I, cross, dot, rat, sub

JOB = json.loads(Path(__file__).with_suffix('.json').read_text())
LABELS = free.support(JOB)
REGION = G | EXTRA | LABELS
Z, H, U, R = rat(0), rat(1, 2), rat(1), rat(3, 4).root()
A, B = (U, Z, Z), (H, R, Z)
N = 10**6
CUTS = [0, 125, 1500, 3500, 4500, 5000, 5250, 5500, 5600, 5700,
        5800, 5900, 6000, 6100, 6200, 6250, 6300, 6400, 6500, 7000, 7500]


def check_range(base):
    q, h = base
    assert {(175, 345, 566), (175, 566, 567), (175, 346, 567),
            (171, 175, 346)} <= set(h[:847])
    a, b, c = (sub(q[i], q[175]) for i in (566, 345, 567))
    r = dot(a, cross(b, c))*(dot(b, c)+H).inv()
    assert r.lo > 0
    # Addition of turns, strictly increasing in z for each fixed r.
    z, y = rat(-1444, 2048), rat(-1420, 2048)
    assert ((r+z)*(U-r*z).inv()-rat(-500, N)).lo > 0
    assert (rat(7600, N)-(r+y)*(U-r*y).inv()).lo > 0


def frame(base, lo, hi):
    q, h = base
    # No old coordinates outside LABELS can enter a witness.
    p = [(Z, Z, Z)]*617
    a, b = (sub(q[i], q[175]) for i in (566, 345))
    w = I(rat(lo, N).lo, rat(hi, N).hi)
    cos = (U-w*w)*(U+w*w).inv()
    sin = rat(2)*w*(U+w*w).inv()
    for i in LABELS-{175, 345, 346, 566, 567}:
        v = sub(q[i], q[175])
        x = dot(a, v)
        y = (dot(b, v)-H*x)*R.inv()
        z = dot(cross(a, b), v)*R.inv()
        p[i] = (x, cos*y+sin*z, cos*z-sin*y)
    p[566], p[567], p[345] = A, B, (H, R*cos, -R*sin)

    # Solve for 346 on the circle about OB through A. The signed
    # determinant singles out the prescribed root, including at both ends.
    v = p[171]
    a = dot(v, sub(B, A))-H
    b = dot(v, cross(B, A))
    c = v[0]-H
    assert b.hi < 0
    t = c*((b*b-a*c).root()-b).inv()
    assert t.hi < 0
    p[346] = six.circle(B, A, 1, -t, -1)
    assert dot(cross(B, v), p[346]).lo > 0
    return p, h


def ends(base):
    # For negative w, 345 is on the same side of OAB as 346.
    # Its coefficients at B and A in the basis (346, B, A) have
    # signs + and - respectively, using the factored expression at A.
    p, h = frame(base, -500, 0)
    c, d = p[346], p[345]
    assert c[2].lo > 0
    assert (d[1]-d[2]*c[2].inv()*c[1]).lo > 0
    assert (c[0]-H*c[1]*R.inv()+H*rat(-500, N)*c[2]*R.inv()).lo > 0
    # At zero 567 equals 345. The upper end has an old transverse contact.
    p, h = frame(base, 7500, 7600)
    row = (346, 567, 60, 171, 175)
    assert set(row) <= LABELS and five.pierces(p, tri.tests(h[:847], [row]))


def verify(bases, bits):
    a, b = bases
    x, rows, _ = JOB
    assert x == [567, 346, 566, 175] and list(map(len, rows)) == [15, 14, 35, 64]
    assert len(LABELS) == 41 and LABELS & MOVED == {346, 567}
    assert {171, 175, 345, 566} <= LABELS and len(REGION) == 155
    assert REGION-(G | EXTRA) == {126, 241, 245, 348, 393, 467, 601}
    assert a[1][:1232] == b[1][:1232]
    for i in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    check_range(a)
    ends(a)
    assert CUTS[0] == 0 and CUTS[1]*8000 == N and CUTS[-1] == 7500
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(free.HERE.with_suffix('.cpp'), exe, bits)
        assert all(567 in gain.centers(h) for q, h in bases)
        assert free.visit(a, x, rows, bits, exe) is None
        print('reference retained, fixed labels', sorted(LABELS-MOVED))
        results = []
        for lo, hi in zip(CUTS, CUTS[1:]):
            assert lo < hi
            counts = free.visit(frame(a, lo, hi), x, rows, bits, exe, frame567=lo == 0)
            print(lo, hi, counts)
            assert counts is not None
            results.append(counts)
        print('totals', [sum(col) for col in zip(*results, strict=True)])
    assert relay.MOVED == {309, 426, 534, 573} <= REGION
    for i, base in enumerate(bases):
        q, h = relay.verify(i, base)
        assert {567, 568, 569} <= gain.centers(h)
        assert h[:1232] == base[1][:1232]
        print(i, 'four changes attain all three stars and 385 bridges')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
