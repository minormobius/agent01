"""Cover the three new fan turns together with the two linked old turns."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import tempfile

import long_straight_cancel429 as cancel
import long_straight_direction333 as direction
from long_straight_direction333 import FREE, R, crossing, tri

HERE = Path(__file__)
LOW, HIGH = 1399, 1964


def request(bases, bits):
    x, rows = json.loads(cancel.HERE.with_suffix('.json').read_text())
    assert x == [429, 334, 333, 187]
    used = FREE.support([x, rows, None]) | {89, 188, 522, 523}
    assert used-R == {62}
    for item in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']:
        if item[0][0] in {383, 484}:
            assert used.isdisjoint(FREE.support(item))

    # Use one interval calculation only after checking all input coordinates
    # it can access. Positions of both moving old labels and new labels
    # are overwritten. Use the old 523 root forced by the direction check.
    q, h = bases[0]
    assert len(bases) == 2
    for p, g in bases:
        assert g[:1232] == h[:1232]
        for i in used:
            assert all((r.lo, r.hi) == (s.lo, s.hi) for r, s in zip(q[i], p[i]))

    old = h[:847]
    assert {f for f in old if 429 in f} == {(187, 334, 429), (187, 333, 429)}
    assert {(89, 187, 188), (187, 188, 333), (188, 333, 523), (188, 522, 523)} <= set(old)
    assert {a+b-429 for a, b, _ in h[847:1232] if 429 in (a, b)} == {333, 334}
    fan = FREE.parts(x)
    stages = [fan[:1], fan[1:2], fan[:3], fan]
    lines = [[bits, 617, *x]] + crossing.coordinates(q[:617], bits)
    for faces, group in zip(stages, rows, strict=True):
        tri.tests(old+[tuple(sorted(f)) for f in faces], group)
        lines.extend([[len(group)], *group])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines).encode()


def fan(bases, bits, lo, hi, workers):
    assert LOW <= lo < hi <= HIGH and workers >= 1
    data = request(bases, bits)
    expected = json.loads(HERE.with_suffix('.json').read_text())
    assert set(expected) == {str(i) for i in range(LOW, HIGH)}
    assert sum(expected.values()) == 33349690
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)

        def check(i):
            result = subprocess.run([exe, str(i)], input=data, check=True, stdout=subprocess.PIPE)
            index, count = map(int, result.stdout.split())
            assert i == index and 0 <= count <= 2000000
            if bits == 40:
                assert count == expected[str(i)]
            return count

        with ThreadPoolExecutor(workers) as pool:
            counts = []
            for i, count in enumerate(pool.map(check, range(hi-1, lo-1, -1)), 1):
                counts.append(count)
                if i % 25 == 0 or i == hi-lo:
                    print('covered', hi-i, hi, 'product visits', sum(counts), flush=True)
    if (lo, hi) == (LOW, HIGH):
        print('excluded 333,429,523')
    else:
        print('partial cover only', lo, hi)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    parser = argparse.ArgumentParser()
    parser.add_argument('--fine', action='store_true')
    parser.add_argument('--lo', type=int, default=LOW)
    parser.add_argument('--hi', type=int, default=HIGH)
    parser.add_argument('--workers', type=int, default=1)
    args = parser.parse_args()
    bases = FREE.sheets()
    bits = 44 if args.fine else 40
    direction.verify(bases, bits)
    fan(bases, bits, args.lo, args.hi, args.workers)
