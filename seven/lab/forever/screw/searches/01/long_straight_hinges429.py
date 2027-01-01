"""Reduce the two possible two-site repairs at 429 to one short arc."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_growth145 import crossing, five, tri
from check import I, Q, add, cross, dot, rat, sub
from long_straight_19 import circle
import long_straight_free311 as free
import long_straight_refit314 as previous
from long_straight_hinge386 import run

HERE = Path(__file__)
REGION = set(json.loads(HERE.with_name('long_straight_pins429.json').read_text())['region'])
HINGES = {523: (188, 333, 187, 522, 332), 558: (183, 337, 184, 559, 338)}


def screen(base, a, bits, exe, *, region=REGION):
    q, h = base
    i, j, c, b, k = HINGES[a]
    assert {a, b, i, j, k, c} <= region and tuple(sorted((i, j, c))) in h[:847]
    core = [f for f in h[:847] if set(f) <= region]
    moving = [f for f in core if a in f or b in f]
    assert set(moving) == {tuple(sorted(t)) for t in [(i, j, a), (i, a, b), (i, b, k)]}
    tests = crossing.between(moving, core)
    groups = [[r for r in tests if (b in r) == flag] for flag in [False, True]]
    for group in groups:
        tri.tests(core, group)
    run([exe], [[bits, a, i, j, c, b, k]]+crossing.coordinates(q[:617], bits), groups)


def turn(q, a, chart, lo, hi, scale=1000):
    # Use a closed subarc on one side of zero.
    assert -scale <= lo < hi <= scale and chart in (-1, 1) and lo*hi >= 0
    i, j, c, _, _ = HINGES[a]
    t = I(min(abs(lo), abs(hi))*(Q//scale), max(abs(lo), abs(hi))*(Q//scale))
    assert Q % scale == 0
    p = q[:617]
    ray = circle(sub(p[j], p[i]), sub(p[c], p[i]), chart, t, 1 if lo >= 0 else -1)
    p[a] = add(p[i], ray)
    return p


def control(q, a, chart, lo, hi):
    # Invert the turn on a known placement and check its root orientation.
    i, j, c, b, k = HINGES[a]
    u, v, w = (sub(q[t], q[i]) for t in [j, c, a])
    num = dot(cross(u, v), w)
    den = dot(v, w) + rat(3*chart-1, 4)
    z = num*den.inv() if chart == 1 else (-num)*(-den).inv()
    assert lo*Q < 1000*z.lo <= 1000*z.hi < hi*Q
    assert dot(cross(w, sub(q[k], q[i])), sub(q[b], q[i])).lo > 0
    print('known hinge retained', a, chart, z.lo/Q, z.hi/Q)


def exclude(base, bits, exe):
    q, h = base
    item, = [r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']
             if r[0][0] == 429]
    assert free.support(item) <= REGION
    x, rows, _ = item
    # On the last range the cover need not know 559 at all.
    for a, lo, hi, step, companion in [(523, 40, 180, 10, True),
                                       (558, -980, -940, 5, True),
                                       (558, -940, -790, 10, False)]:
        i, _, _, b, k = HINGES[a]
        groups = rows if companion else [[r for r in group if b not in r] for group in rows]
        assert (hi-lo) % step == 0 and b not in x
        totals = []
        for l in range(lo, hi, step):
            p = turn(q, a, -1, l, l+step)
            if companion:
                p[b] = five.roots(p, i, a, k)[1]
            result = free.visit((p, h), x, groups, bits, exe)
            assert result is not None, (a, l)
            totals.append(result[0])
        print('excluded', a, lo, hi, 'intervals', len(totals), 'product visits', sum(totals))


def verify(bases, original, bits):
    with tempfile.TemporaryDirectory() as tmp:
        gate, fan = Path(tmp)/'gate', Path(tmp)/'fan'
        tri.compile_cover(HERE.with_suffix('.cpp'), gate, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        control(original, 558, 1, 700, 764)
        for base in bases:
            control(base[0], 523, -1, 40, 180)
            control(base[0], 558, -1, -980, -790)
            for a in HINGES:
                screen(base, a, bits, gate)
            exclude(base, bits, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bits = 44 if '--fine' in sys.argv else 40
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(previous.growth.verify(patch), patch[0], bits)
