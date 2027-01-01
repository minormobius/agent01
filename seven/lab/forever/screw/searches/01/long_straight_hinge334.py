"""Necessary angle and sign ranges for all eight connected triples near 334."""

from pathlib import Path
import tempfile

import long_straight_reverse513 as previous
from long_straight_reverse513 import support, last, tri, crossing, edges, compile_cover

# (center, first wing, first axis endpoint, second endpoint, opposite,
# first wing's other neighbor, second wing, second wing's other neighbor).
# Each band gives chart, wing signs and signed endpoints in thousandths.
DATA = [
    ((325, 420, 219, 218, 86, 326, 517, 516),
     [(-1, -1, -1, -434, -138), (-1, -1, 1, -434, -138),
      (-1, 1, -1, -385, -138), (-1, 1, 1, -385, -138), (1, -1, 1, 0, 22)]),
    ((326, 420, 219, 220, 85, 325, 510, 511),
     [(1, -1, -1, -657, -296), (1, 1, -1, -657, -37)]),
    ((330, 410, 190, 231, 84, 331, 509, 508),
     [(-1, -1, -1, 532, 1000), (-1, -1, 1, -102, 757), (-1, 1, 1, -102, 242),
      (1, -1, -1, -1000, -811), (1, -1, 1, -818, -811)]),
    ((333, 429, 187, 188, 89, 334, 523, 522),
     [(-1, -1, 1, -959, -683), (-1, 1, 1, -685, -684)]),
    ((334, 429, 187, 186, 88, 333, 560, 561), [(1, 1, -1, 787, 794)]),
    ((335, 520, 185, 186, 88, 521, 561, 560), [(-1, -1, -1, -902, -703)]),
    ((336, 428, 184, 185, 88, 337, 521, 520),
     [(-1, 1, 1, 297, 468), (1, 1, 1, -704, -703), (1, 1, -1, -704, -703)]),
    ((337, 428, 184, 183, 63, 336, 558, 559),
     [(-1, -1, -1, -791, -702), (-1, -1, 1, -791, -746)]),
]

# Control chart, two signs, parameter in thousandths, overlapping boxes.
CONTROLS = {
    325: (-1, -1, -1, -300, 51), 326: (1, 1, -1, -400, 84),
    330: (-1, -1, 1, 400, 111), 335: (-1, -1, -1, -800, 130),
    336: (-1, 1, 1, 350, 92), 337: (-1, -1, -1, -730, 151),
}


def project(p, f, mask, key, bands, bits, exe, *, bridge=False):
    k, j, o, t, v, u, l, b = key
    assert set(key) <= mask and len(set(key)) == 8
    moved = {k, j, l}
    old = [r for r in f if set(r) <= mask-moved]
    assert tuple(sorted((o, t, v))) in old and v < k
    center = [tuple(sorted((o, t, k)))]
    left = [tuple(sorted(r)) for r in [(o, k, j), (o, u, j)]]
    right = [tuple(sorted(r)) for r in [(t, k, l), (t, b, l)]]
    assert {r for r in f if moved.intersection(r)} == set(center+left+right)
    anchor = old+center
    groups = [crossing.between(center, old), crossing.between(left, anchor+left),
              crossing.between(right, anchor+right), crossing.between(left, right)]
    for h, rows in zip([anchor, anchor+left, anchor+right, anchor+left+right], groups, strict=True):
        tri.tests(h, rows)
    w = [a if i in mask-moved else p[o] for i, a in enumerate(p)]
    cmd = [exe]
    if bridge:
        assert k in (325, 326) and j == 420 and o == 219
        assert {334, 560, 186} <= mask-moved
        assert (186, 334, 560) in old and (219, 326, 420) in anchor+left
        tip = [(334, 560, 617)]
        rows = crossing.between(tip, [(219, 326, 420)])
        assert len(rows) == 6
        tri.tests(anchor+left+tip, rows)
        cmd.append('--bridge')
        groups.append(rows)
    tri.run(cmd, [[bits, *key]]+crossing.coordinates(w, bits), groups+[bands])
    if not bridge and k in CONTROLS:
        d, s, r, x, boxes = CONTROLS[k]
        assert any((d, s, r) == row[:3] and row[3] <= x <= row[4] for row in bands)
        q = p.copy()
        q[k] = tri.five.point(p, o, t, v, d, x*100000)
        q[j] = tri.five.roots(q, o, u, k)[s]
        q[l] = tri.five.roots(q, t, b, k)[r]
        assert all(tri.five.norm2(tri.five.sub(q[i], p[i])).lo > 0 for i in moved)
        assert tri.check_pairs(q, f, moved) == (4220, boxes)
    return tuple(sorted(moved))


def verify(patch, bits, chain=False):
    detached = {(510, 511, 558), (512, 513, 558), (558, 560, 561)}
    connected = {tuple(t) for t in support.DATA['remaining'] if t[0] < 420}
    if chain:
        assert previous.verify(patch, bits, True) == detached | connected
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'turn'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        out = {project(p, f, mask, key, bands, bits, exe) for key, bands in DATA}
    assert out == connected and len(out) == len(DATA) == 8
    choices = sum(len({r[1:3] for r in bands}) for _, bands in DATA)
    count = sum(len(bands) for _, bands in DATA)
    assert choices == 17 and count == 21
    print('including detached pairs', choices+3, 'sign choices in', count+4, 'parameter bands')
    return out | detached


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
