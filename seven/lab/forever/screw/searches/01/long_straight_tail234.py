"""Bound the last 234 turn at both ends by jointly testing 233 and 378."""

from pathlib import Path
import json
import subprocess
import tempfile

from long_straight_slide386 import crossing, tests, retained, run, verify as slide, signs, triples
from long_straight_switch235 import MOVED
from long_straight_hinge386 import filter_tip
from long_straight_fiveofsix import root
from long_straight_pivot375 import norm2
from long_straight_paths import Q, add, sub, dot, ray, cross, rat, scale

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def geometry(p):
    # Consequences on the residual closed interval, even without
    # the other wing and before testing the new fan.
    o = p[109]
    e, u, v = (sub(p[i], o) for i in (115, 233, 110))
    assert Q % 100000 == 0
    assert (rat(1, 2)-dot(u, e)).lo*10**6 > 345*Q
    for i in range(36400, 39000):
        a = ray(p, [109, 115, 78], [-1, -1, i*Q//100000, (i+1)*Q//100000])
        m = add(o, a)
        c = root(o, m, p[233], -1)
        d = norm2(sub(m, p[233]))
        assert 141**2*Q < d.lo*10**8 and d.hi*10**8 < 537**2*Q
        # (a-u).(e-(c-o)) = 1/2-u.e. Use Cauchy for the lower bound.
        assert 537*64 < 34500
        assert norm2(sub(c, p[115])).hi*10**6 < 37**2*Q
        r = sub(c, o)
        cosine = dot(sub(v, scale(u, rat(1, 2))), r)
        assert cosine.hi < 0
        y = -dot(cross(u, v), r)*(rat(3, 4)-cosine).inv()
        assert 293*Q < 1000*y.lo and 1000*y.hi < 315*Q
    print('234 to 233 in (.0141,.0537), 386 to 115 in (.0064,.037), wing in (.293,.315)')


def verify(patch, bits, modes=("main", "wing")):
    p, f = retained(*patch, [])
    assert {r for r in f if not MOVED.isdisjoint(r)} == {
        (109, 115, 234), (109, 234, 386), (109, 233, 386),
        (115, 234, 590), (115, 590, 591)}
    assert {(78, 109, 115), (109, 110, 233), (110, 233, 553), (112, 378, 479)} <= set(f)
    geometry(p)
    w = [v if i not in MOVED else p[0] for i, v in enumerate(p)]
    h = [r for r in f if MOVED.isdisjoint(r)]
    # Prove that the D bound remains valid before putting any of
    # the three removed labels back. B comes from hinge386.
    assert crossing.project378(w, h) == [[1, -1, 119, 440]]
    first = DATA['filter']
    assert first[0] == [109, 233, 110] and first[2] == [[-1, 1, 289, 430], [1, 1, 0, 49]]
    filter_tip(w, h, first)
    fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    d = [(378, 479, 620)]
    contacts = crossing.between(fan, d)
    tests(f+fan+d, contacts)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'tail'
        flags = ['-DSEVEN_FINE_GRID', '-fsanitize=signed-integer-overflow',
                 '-fno-sanitize-recover=all'] if bits == 44 else []
        subprocess.run(['g++', '-std=c++20', '-O3', *flags,
                        Path(__file__).with_name('long_straight_slide386.cpp'),
                        '-o', exe], check=True)
        for mode in modes:
            old, new = DATA[mode]
            tests(f, old)
            crossing.trial(f, 233, 386, 553, 617, new)
            flag = {'main': '--234', 'wing': '--wing'}[mode]
            run([exe, flag], [[bits]]+crossing.coordinates(w, bits), [old, new, contacts])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    bits = 44 if '--fine' in sys.argv else 40
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    if '--chain' in sys.argv:
        triples(patch, bits)
        signs(patch, bits)
        slide(patch, bits)
    verify(patch, bits)
