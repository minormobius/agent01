"""Exclude the entire 233 motion using the other three fans and bridge."""

from pathlib import Path
import json
import subprocess
import tempfile

from long_straight_hinge386 import (crossing, retained, tests, run, triples, verify as signs,
                                    compile_cover)
from long_straight_paths import I, Q, ray, add
from long_straight_pivot375 import roots

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def sweep(p, f, bits, high):
    old, new = DATA[:2]
    assert {(109, 110, 233), (69, 109, 110), (109, 233, 386), (109, 234, 386),
            (110, 233, 553), (110, 552, 553)} <= set(f)
    tests(f, old)
    crossing.trial(f, 233, 386, 553, 617, new)
    w = [x if i not in {233, 386, 553} else p[0] for i, x in enumerate(p)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'slide'
        flags = ['-DSEVEN_FINE_GRID', '-fsanitize=signed-integer-overflow',
                 '-fno-sanitize-recover=all'] if bits == 44 else []
        subprocess.run(['g++', '-std=c++20', '-O3', *flags,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        command, groups = [exe], [old, new]
        if high:
            fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
            d = [(378, 479, 620)]
            assert (112, 378, 479) in f
            groups.append(crossing.between(fan, d))
            tests(f+fan+d, groups[-1])
            command.append('--upper')
        run(command, [[bits]]+crossing.coordinates(w, bits), groups)


def section(p, x, y):
    w = p.copy()
    assert Q % 10000 == 0
    box = [-1, 1, x*Q//10000, y*Q//10000]
    w[233] = add(w[109], ray(w, [109, 110, 69], box))
    w[553] = roots(w, 110, 233, 552)[1]
    return w


def upper(p, f, bits):
    # Enclose the whole surviving closed range. The proof at 378
    # requires only 233 and 553 from the triple.
    portions = [section(p, x, x+10) for x in range(5490, 5530, 10)]
    w = p.copy()
    for i in [233, 553]:
        w[i] = tuple(I(min(a.lo for a in row), max(a.hi for a in row))
                     for row in zip(*(z[i] for z in portions)))
    w[386] = p[0]
    h = [r for r in f if 386 not in r]
    assert crossing.project378(w, h) == [[1, -1, 119, 440]]
    print('upper 233 turn, D positive chart in [-0.440,-0.119]')

    # Restore the forced 386 in each of the four portions. The 235
    # projection removes a whole chart that otherwise prevents the cut.
    left, right = DATA[2]
    assert [left[0], right[0]] == [[236, 589, 116], [236, 388, 117]]
    static = [r for r in f if {233, 386, 553}.isdisjoint(r)]
    crossing.filters(w, static, left, right)
    fan = [(236, 589, 617), (236, 388, 618), (236, 617, 619), (236, 618, 619)]
    a, b = [(233, 553, 621)], [(235, 588, 624)]
    local = crossing.EXTRA['local236']+crossing.CERT['extra236']
    groups = [local, crossing.between(fan, a), crossing.between(fan, b)]
    for extra, rows in zip([[], a, b], groups):
        tests(f+fan+extra, rows)
    low = [[-1, -1, 0, 80], [-1, 1, 0, 25], [-1, 1, 25, 40],
           [-1, 1, 40, 48], [-1, 1, 48, 50]]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        compile_cover(Path(__file__).with_name('long_straight_fourfans.cpp'), exe, bits)
        for q in portions:
            q[386] = roots(q, 109, 233, 234)[1]
            arcs = crossing.narrow235(q, f)
            run([exe, '--236'], [[bits]]+crossing.coordinates(q, bits),
                groups+[arcs, left[2], right[2], low])
    print('233--553 negative chart excludes [-0.080,0.050]')


def verify(patch, bits):
    p, f = retained(*patch, [])
    sweep(p, f, bits, False)
    upper(p, f, bits)
    sweep(p, f, bits, True)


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
    verify(patch, bits)
