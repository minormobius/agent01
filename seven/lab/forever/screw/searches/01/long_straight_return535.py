"""Force the near return of 696 to 206 when allowing the fifth move at 535."""

from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_fifth535 import REGION, far, free, gain, tri

HERE = Path(__file__)


def inputs(base, bits):
    p, h = base
    # This request validates the two complete old-site projection lists
    # and the edges defining their coordinates. Use ORIGINAL positions for
    # the turn, not the reflected point of the fixed quartet proof.
    _, support = far.request(base, bits)
    assert support | {314} <= REGION and support & far.M == {534}
    assert {(207, 313, 534), (207, 534, 535), (207, 314, 535)} <= set(h[:847])
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)
    for name in ('313', '344'):
        for group in far.DATA[name]:
            lines.extend([[len(group)], *group])
    bound = ''.join(' '.join(map(str, row))+'\n' for row in lines)

    # No tests involving 534 or 535 in the second stage. The old
    # projection rows at 313 are read but skipped by SEVEN_TURN535.
    clean = {name: [[row for row in group if {534, 535}.isdisjoint(row)]
                    for group in groups] if name != '313' else groups
             for name, groups in far.DATA.items()}
    assert all({534, 535}.isdisjoint(row) for name in ('344', '569', 'joint313', 'joint344')
               for group in clean[name] for row in group)
    joint, used = far.request(base, bits, tests=clean)
    assert used <= support
    return bound, joint


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        pair, joint = Path(tmp)/'pair', Path(tmp)/'joint'
        tri.compile_cover(HERE.with_name('long_straight_band535.cpp'), pair, bits)
        tri.compile_cover(HERE.with_suffix('.cpp'), joint, bits)
        for i, sheet in enumerate(bases):
            print('disk, bits', i, bits, flush=True)
            for exe, data in zip((pair, joint), inputs(sheet, bits), strict=True):
                subprocess.run([exe], input=data, text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
