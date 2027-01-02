"""Localize the six-change lower bound to 165 old positions."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_front426 import G, gain, sets, tri

ADDED = {8, 13, 44, 53, 82, 126, 133, 134, 185, 189, 195, 247, 302, 315, 331,
         338, 339, 433, 504, 506, 545, 558, 614}
REGION = G | ADDED


def verify(bases, bits):
    assert len(G) == 142 and len(REGION) == 165
    expected = json.loads(Path(sets.__file__).with_suffix('.json').read_text())
    assert len(expected) == 289
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'chain'
        tri.compile_cover(Path(sets.__file__).with_suffix('.cpp'), exe, bits)
        for base in bases:
            initial = sets.enumerate_five(base)
            filtered = sets.filter_disk(base, initial, allowed=REGION, expected=1113)
            assert len(filtered) == 318
            remaining = sets.reduce_cases(base, filtered, bits, exe)
            assert list(map(list, remaining)) == expected
            print('same 289 supports using only', len(REGION), 'old labels')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
