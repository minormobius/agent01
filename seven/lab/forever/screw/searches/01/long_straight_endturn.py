"""Restrict each chain by two covers with different reconstructed vertices."""

import json
from pathlib import Path
import tempfile

import long_straight_flip479 as flip
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import retained, tests, rat, sub, dot, roots, norm2
from long_straight_paths import ray, cross, add, Q


DATA = json.loads(Path(__file__).with_suffix(".json").read_text())


def distance(p):
    u, e = [sub(p[i], p[109]) for i in (233, 115)]
    d = rat(1, 2)-dot(u, e)
    assert Q % 10**6 == 0
    assert 345*Q < d.lo*10**6 <= d.hi*10**6 < 423*Q
    for sign, lo, hi in [(1, 0, 661), (-1, 264, 401)]:
        for i in range(lo, hi):
            a = ray(p, [109, 115, 78], [sign, sign, i*Q//1000, (i+1)*Q//1000])
            t, v = dot(e, cross(a, u)), dot(a, u)
            s2 = (rat(1)-v)*(rat(1, 2)+v)
            if sign > 0:
                assert t.lo*100 > 51*Q and s2.lo*10000 > 51**2*Q
            else:
                assert max(t.hi, -t.lo)*100 < 19*Q and s2.hi*100 < 4*Q
    # D² = 3d² / ((s+t)²+d²). All distances below in millionths.
    assert 3*423**2*10**12 < 720**2*1020000**2
    assert 3*345**2*10**12 > 1500**2*(390000**2+345**2)
    gap = sub(p[386], p[115])
    assert dot(gap, gap).lo*10**12 > 4500**2*Q
    print('D surviving chart > 1500, excluded chart < 720, original > 4500 millionths')


def control(p, f, k, x, y):
    # These examples check the entire fifth disk, without any sixth-ring faces.
    if k == 233:
        u, t, v, b, j, c, d, sign = 234, 110, 69, 552, 553, 232, 111, 1
    else:
        assert k == 234
        u, t, v, b, j, c, d, sign = 233, 115, 78, 591, 590, 235, 116, -1
    moved = {k, b, 386, j}
    expected = [(109, t, k), (109, k, 386), (109, u, 386),
                (t, c, b), (t, k, j), (t, b, j)]
    assert {r for r in f if moved.intersection(r)} == {tuple(sorted(r)) for r in expected}

    def turn(i, r, s, value):
        assert tuple(sorted((i, r, s))) in f
        param = abs(value)*(Q//1000)
        return add(p[i], ray(p, [i, r, s], [-1, 1 if value > 0 else -1, param, param]))

    w = p.copy()
    w[k] = turn(109, t, v, x)
    w[b] = turn(t, c, d, y)
    w[386] = roots(w, 109, k, u)[sign]
    w[j] = roots(w, t, k, b)[1]
    assert all(norm2(sub(w[i], p[i])).lo > 0 for i in moved)
    flip.LOCAL.check_pairs(w, f, moved)


def verify(patch, bits, replay=False):
    if replay:
        flip.verify(patch, bits, True)
    p, f = retained(*patch, [])
    local = flip.LOCAL
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'ends'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        for key, turn, old in local.HINGE['turns']:
            k, j, o, t, v, u, l, b = key
            assert j == 386 and o == 109 and turn[0] == [o, t, v]
            if k == 233:
                assert [t, v, u, l, b] == [110, 69, 234, 553, 552]
            else:
                assert k == 234 and [t, v, u, l, b] == [115, 78, 233, 590, 591]
                assert turn[2] == [[-1, -1, 263, 495], [1, 1, 0, 352],
                                   [1, 1, 394, 415], [1, 1, 638, 661]]
            assert {tuple(sorted(r)) for r in [(o, t, k), (o, k, j), (o, j, u)]} <= set(f)
            extra = local.SLIDE[0] if k == 233 else local.TAIL['wing'][0]
            rows = list(dict.fromkeys(tuple(r) for r in old+extra if {l, b}.isdisjoint(r)))
            assert {l, b}.isdisjoint(local.circle(turn))
            active = {k, j, o, t, v, u} | local.labels(rows) | local.circle(turn)
            start, finish = DATA['base'+str(k)], DATA['root'+str(k)]
            axis, ref = (232, 111) if k == 233 else (235, 116)
            assert {tuple(sorted(r)) for r in [(t, axis, ref), (t, axis, b),
                                                (t, b, l), (t, k, l)]} <= set(f)
            assert {j, l}.isdisjoint(local.labels(start)) and j not in local.labels(finish)
            tests(f, start+finish)
            active |= {axis, ref, b, l} | local.labels([start, finish])
            assert active <= flip.WINGS.MASK
            fixed = active-{k, j, b, l}
            w = [x if i in fixed else p[109] for i, x in enumerate(p)]
            filter_tip(w, [r for r in f if {k, j, l, b}.isdisjoint(r)], turn)
            tests(f, rows)
            run([exe], [[bits, k]]+crossing.coordinates(w, bits), [rows, start, finish, turn[2]])
    distance(p)
    control(p, f, 233, 543, -710)
    control(p, f, 234, -375, 60)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
