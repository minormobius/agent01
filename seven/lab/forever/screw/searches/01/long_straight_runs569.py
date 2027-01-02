"""Two angular coordinates for the three remaining four-site runs."""

from collections import Counter
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_triad569 import FINAL, REGION, free, gain, joint, seven, six, tri, turn
from long_straight_turn567 import G, EXTRA
from check import I, Q, add, cross, dot, rat, sub

# O,J,a,b,k,c,d,l. Turn a about JO and c about Oa from J.
RUNS = {
    'middle': (175, 176, 345, 569, 568, 566, 567, 346),
    'right': (176, 175, 345, 566, 567, 569, 568, 344),
    'left': (175, 171, 346, 405, 347, 567, 566, 345),
}


def project(base, name, level, bits, exe):
    p, h = base
    o, j, a, b, k, c, d, l = RUNS[name]
    moving = {a, b, c, d}
    allowed = G | EXTRA
    assert moving in FINAL and allowed <= REGION
    assert len(set(RUNS[name])) == 8 and set(RUNS[name]) <= allowed
    groups = [[(o, j, a)], [(j, a, b), (j, b, k)], [(o, a, c)], [(o, c, d), (o, d, l)]]
    groups = [[tuple(sorted(f)) for f in g] for g in groups]
    old = h[:847]
    assert set(sum(groups, [])) == {f for f in old if not moving.isdisjoint(f)}
    core = [f for f in old if set(f) <= allowed-moving]
    rows = []
    for i, faces in enumerate(groups):
        others = core+groups[0]+faces+(groups[2] if i == 3 else [])
        rows.append(free.crossing.between(faces, others))
    rows.append(free.crossing.between(groups[1], groups[2]+groups[3]))
    lines = [[bits, level, *RUNS[name]]]+free.crossing.coordinates(p[:617], bits)
    for group in rows:
        tri.tests(old, group)
        assert set.union(*(set(r) for r in group)) <= allowed
        lines.extend([[len(group)], *group])
    data = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    out = subprocess.run([exe], input=data, text=True, stdout=subprocess.PIPE, check=True)
    *cells, stats = [tuple(map(int, r.split())) for r in out.stdout.splitlines()]
    assert len(cells) == len(set(cells)) == stats[-1]
    print(name, level, stats, Counter((s, t, mask) for s, x, t, y, mask in cells))
    return cells


def control(base, name, level, cells):
    p, h = base
    o, j, a, b, k, c, d, l = RUNS[name]

    def positive(center, i, last, root):
        u, v, w = [sub(p[t], p[center]) for t in (i, last, root)]
        det = dot(cross(u, v), w)
        assert det.lo > 0 or det.hi < 0
        return det.lo > 0

    mask = 1 << (2*positive(o, c, l, d)+positive(j, a, k, b))
    u, v, w = [sub(p[t], p[o]) for t in (a, j, c)]
    co = dot(v, w)-rat(1, 4)
    assert co.lo > 0 or co.hi < 0
    t = 1 if co.lo > 0 else -1
    z = dot(cross(u, v), w)*rat(t)*(rat(t)*co+rat(3, 4)).inv()
    first, last = (z.lo << level)//Q, (z.hi << level)//Q
    assert all(any(s == 1 and x in (-1, 0) and chart == t and y == i and mask & m
                   for s, x, chart, y, m in cells) for i in range(first, last+1))
    print(name, 'reference y, sign mask', first, last, mask)


def middle(base, cells, bits, fan, pair):
    # Recheck a sharper one-dimensional projection for 345 and the 569 root.
    axis = (176, 175, 345, 569, 568)
    six.project(base, axis, G-{566, 567}, bits, pair, ranges={345: [None, (-96, 6)]})
    assert all(s == 1 and t == -1 and mask in (1, 4) for s, x, t, y, mask in cells)
    counts = Counter()
    for i in range(-96, 6):
        p, h = turn(base, axis, i, i+1, -1)
        # For each sign pool all the possible 566,567 intervals in this column.
        for sign, mask in [(1, 4), (-1, 1)]:
            cloud = []
            for s, x, t, y, m in cells:
                if x != i//8 or mask != m:
                    continue
                q = p[:617]
                z = I(min(abs(y), abs(y+1))*(Q//256), max(abs(y), abs(y+1))*(Q//256))
                q[566] = add(p[175], six.circle(sub(p[345], p[175]), sub(p[176], p[175]),
                                               -1, z, 1 if y >= 0 else -1))
                q[567] = six.five.roots(q, 175, 566, 346)[sign]
                for _ in range(4):
                    q[567] = seven.refine(q[567], q[175], q[566], q[346])
                cloud.append(q)
            if not cloud:
                continue
            more = [(175, 567, 569, 617, 619)] if sign == 1 else []
            n, v = joint((p, h), cloud, more, bits, fan)
            counts['intervals'] += len(cloud)
            counts['boxes'] += n
            counts['visits'] += v
        if i % 20 == 0:
            print('through', i, counts)
    print('middle', counts)


def verify(bases, bits):
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        exe, fan, pair = [Path(tmp)/s for s in ('runs', 'fan', 'pair')]
        for source, target in [(__file__, exe), (free.__file__, fan), (six.__file__, pair)]:
            tri.compile_cover(Path(source).with_suffix('.cpp'), target, bits)
        cells = project(a, 'middle', 8, bits, exe)
        control(a, 'middle', 8, cells)
        middle(a, cells, bits, fan, pair)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
