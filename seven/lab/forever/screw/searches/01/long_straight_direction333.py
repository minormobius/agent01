"""Near-coincidences in the candidate triple 333, 429, 523."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_turns429 as turns
from long_straight_choices429 import R, FREE, five, tri
from long_straight_growth145 import crossing
from long_straight_19 import circle
from check import I, Q, add, cross, dot, rat, sub

HERE = Path(__file__)
ALT = {429: (187, 334, 186, 333, 188, 523, 522)}


def direction(base, bits, mesh, exe, *, region=R):
    q, h = base
    old = h[:847]
    core = [f for f in old if set(f) <= region-{523}]
    assert {(186, 187, 334), (187, 188, 333), (187, 333, 429), (187, 334, 429)} <= set(core)
    windows = turns.windows(base, 429, bits, mesh, axes=ALT, region=region)
    turns.control(q, 429, windows, axes=ALT)
    for d, _, _, a, b in windows:
        assert d == 1 and (-3 <= a < b <= 0 or 2048 <= a < b <= 4096)

    angles = turns.windows(base, 333, bits, mesh, region=region)
    turns.control(q, 333, angles)
    for d, _, sign, lo, hi in angles:
        assert d == -1 and -1964 <= lo < hi <= -1399
        if sign == 1:
            assert -1403 <= lo < hi <= -1399
    assert Q % 2048 == 0
    p = q[:617]
    t = I(1399*(Q//2048), 1403*(Q//2048))
    p[333] = add(p[187], circle(sub(p[188], p[187]), sub(p[89], p[187]), -1, t, -1))
    p[523] = five.roots(p, 188, 333, 522)[1]
    row = (84, 190, 188, 333, 523)
    allowed = [f for f in old if set(f) <= region-{429}]
    assert five.pierces(p, tri.tests(allowed, [row]))

    rows = crossing.between([f for f in core if 429 in f or 333 in f], core)
    tri.tests(core, rows)
    lines = [[bits]]+crossing.coordinates(q[:617], bits)+[[len(rows)], *rows]
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    result = subprocess.run([exe], input=request, text=True, check=True, stdout=subprocess.PIPE)
    print('direction', bits, result.stdout.strip())

    # The unchanged old pair must survive, including the negative 523 sign.
    u, v, y = [sub(q[i], q[187]) for i in (333, 188, 429)]
    den = dot(v, y)+rat(1, 2)
    w = dot(cross(u, v), y)*den.inv()
    assert -Q <= 40*w.lo <= 40*w.hi < 0
    assert dot(cross(sub(q[333], q[188]), sub(q[522], q[188])),
               sub(q[523], q[188])).hi < 0


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        mesh, exe = Path(tmp)/'mesh', Path(tmp)/'direction'
        tri.compile_cover(turns.HERE.with_suffix('.cpp'), mesh, bits)
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for base in bases:
            direction(base, bits, mesh, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
