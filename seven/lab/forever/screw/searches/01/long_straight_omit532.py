"""Exclude the extra pair 532,533 without using either position."""

from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_fifth535 import far, gain, tri

OMIT = {532, 533}


def request(base, bits):
    lines, support = far.request(base, bits)
    assert OMIT <= support
    # This uses 568 for the near exclusion. Its proof including the
    # projection at 569 uses neither of the two released sites.
    for name in ('568', '569'):
        assert OMIT.isdisjoint(far.near.AXES[int(name)])
        assert all(OMIT.isdisjoint(r) for group in far.near.DATA[name] for r in group)
    assert OMIT.isdisjoint({176, 177, 178, 343, 407, 344, 207, 313, 535})
    assert all(OMIT.isdisjoint(axis) for axis in far.AXES.values())
    assert all(OMIT.isdisjoint(row) for name in ('313', '344', 'joint313', 'joint344')
               for group in far.DATA[name] for row in group)
    # Reuse the validated rows in order, deleting the four that depend
    # on the pair. These labels never serve as temporary fan labels.
    out = lines.splitlines()[:618]
    dropped = 0
    for name in ('569', '313', '344', 'joint344', 'joint313'):
        for group in far.DATA[name]:
            kept = [row for row in group if OMIT.isdisjoint(row)]
            dropped += len(group)-len(kept)
            assert kept
            out.append(str(len(kept)))
            out.extend(' '.join(map(str, row)) for row in kept)
    assert dropped == 4
    return '\n'.join(out)+'\n'


def verify(bases, bits):
    first, second = [request(sheet, bits) for sheet in bases]
    # Compare all positions read by the tests and construction, including
    # reflected 534. Other old coordinates in the header are immaterial.
    a, b = first.splitlines(), second.splitlines()
    assert a[0] == b[0] and a[618:] == b[618:]
    assert all(a[i+1] == b[i+1] for i in far.request(bases[0], bits)[1])
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'far'
        tri.compile_cover(far.HERE.with_suffix('.cpp'), exe, bits)
        subprocess.run([exe], input=first, text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
