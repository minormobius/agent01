"""Force one pair of signs per triple and restrict the bridge on 233--553."""

import json
from pathlib import Path
import subprocess
import tempfile

from long_straight_triple233 import crossing, retained, tests, edges, verify as triples
from long_straight_paths import blocked, complement

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def compile_cover(source, output, bits):
    options = ['-DSEVEN_FINE_GRID', '-ftrapv'] if bits == 44 else []
    subprocess.run(['g++', '-std=c++20', '-O3', *options, source, '-o', output], check=True)


def run(command, lines, groups):
    for rows in groups:
        lines.extend([[len(rows)], *rows])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    subprocess.run(command, input=request, text=True, check=True)


def filter_tip(p, h, entry):
    edge, cases, arcs = entry
    assert tuple(sorted(edge)) in h
    tests(h+[tuple(sorted((*edge[:2], 617)))], cases)
    print('filter', edge, blocked(p, edge, cases, complement(arcs), tip=617))


def project(p, f, bits, exe):
    keys = [[233, 386, 109, 110, 69, 234, 553, 552],
            [234, 386, 109, 115, 78, 233, 590, 591]]
    assert [row[0] for row in DATA['turns']] == keys
    for key, first, rows in DATA['turns']:
        k, j, o, t, v, u, l, b = key
        active = {k, j, l}
        h = [r for r in f if active.isdisjoint(r)]
        expected = [(o, t, k), (o, k, j), (o, j, u), (t, k, l), (t, b, l)]
        assert set(f)-set(h) == {tuple(sorted(r)) for r in expected}
        assert {(o, u), (t, b)} <= edges(h)
        assert first[0] == [o, t, v]
        w = [x if i not in active else p[0] for i, x in enumerate(p)]
        filter_tip(w, h, first)
        tests(f, rows)
        run([exe], [[bits], key]+crossing.coordinates(w, bits), [rows, first[2]])


def restrict_second(p, f, bits, exe):
    # No reliance on any of 234, 386 or 590, even to place the old faces.
    free = {234, 386, 590}
    h = [r for r in f if free.isdisjoint(r)]
    w = [x if i not in free else p[0] for i, x in enumerate(p)]
    tip = DATA['tip233']
    other, l, r = DATA['other']
    assert tip[0] == [233, 553, 110] and other[0] == [235, 588, 116]
    assert tip[2] == [[-1, -1, 0, 278], [-1, 1, 0, 149], [1, 1, 0, 47], [1, 1, 218, 649]]
    assert [l[0], r[0]] == [[236, 589, 116], [236, 388, 117]]
    filter_tip(w, h, tip)
    filter_tip(w, h, other)
    crossing.filters(w, h, l, r)
    fan = [(236, 589, 617), (236, 388, 618), (236, 617, 619), (236, 618, 619)]
    a, b = [(233, 553, 621)], [(235, 588, 624)]
    local = [row for row in crossing.EXTRA['local236']+crossing.CERT['extra236']
             if free.isdisjoint(row)]
    groups = [local, crossing.between(fan, a), crossing.between(fan, b)]
    for extra, rows in zip([[], a, b], groups):
        tests(h+fan+extra, rows)
    low = []
    for s, cuts in [(-1, [0, 35, 70, 100, 150, 210, 278]), (1, [0, 25, 40])]:
        low.extend([-1, s, i, j] for i, j in zip(cuts, cuts[1:]))
    run([exe, '--236'], [[bits]]+crossing.coordinates(w, bits),
        groups+[other[2], l[2], r[2], low])
    print('233--553, negative chart must have y > 0.040')


def verify(patch, bits):
    p, f = retained(*patch, [])
    base = Path(__file__)
    with tempfile.TemporaryDirectory() as tmp:
        turn, fan = Path(tmp)/'turn', Path(tmp)/'fan'
        compile_cover(base.with_suffix('.cpp'), turn, bits)
        project(p, f, bits, turn)
        compile_cover(base.with_name('long_straight_fourfans.cpp'), fan, bits)
        restrict_second(p, f, bits, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    bits = 44 if '--fine' in sys.argv else 40
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    if '--chain' in sys.argv:
        triples(patch, bits)
    verify(patch, bits)
