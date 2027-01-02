"""Use the endpoint proof even with four or five additional positions free."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_five426 as ends
from long_straight_front426 import CASES, gain, keep, tri


def cases(index):
    extra = {405, 537, 544, 603}
    if index == 12:
        extra.add(535)
    else:
        assert index == 15
    return extra, sorted(CASES.index(keep.CASES[index] | {i}) for i in extra)


def targets():
    return {217} | set(cases(12)[1]) | set(cases(15)[1])


def verify(bases, bits, indices=(12, 15, 217)):
    first, second = bases
    assert first[1][:1232] == second[1][:1232]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'ends'
        tri.compile_cover(Path(ends.__file__).with_suffix('.cpp'), exe, bits)
        for index in indices:
            reflected = index == 217
            if reflected:
                assert CASES[217] == keep.CASES[15] | {535}
                index, omit, ids = 15, set(), [217]
            else:
                omit, ids = cases(index)
            print('old index, free labels, five-site indices', index, sorted(omit), ids)
            for i in keep.LARGER-omit:
                assert all((u.lo, u.hi) == (v.lo, v.hi)
                           for u, v in zip(first[0][i], second[0][i], strict=True))
            sheet = first
            if reflected:
                sheet = keep.reflect(first, 535, [207, 314, 534], keep.LARGER-CASES[217])
            request = ends.job(sheet, index, bits, omit=omit)
            result = subprocess.run([exe], input=request, text=True, check=True,
                                    stdout=subprocess.PIPE)
            ends.audit(first, index, result.stdout, reflected=reflected)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
