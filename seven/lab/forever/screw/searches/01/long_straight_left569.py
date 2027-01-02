"""A forbidden interval of the 566 turn on the last four-site run."""

from collections import Counter
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_triad569 import FINAL, G, JOB, REGION, free, gain, six, tri
from long_straight_turn567 import EXTRA
from check import I, Q, add, cross, dot, rat, sub


def project(base, bits, exe):
    q, h = base
    old = h[:847]
    groups = [[(175, 345, 566)], [(175, 566, 567)], [(175, 346, 567), (171, 175, 346)],
              [(171, 346, 405), (171, 347, 405)]]
    changed = {346, 405, 566, 567}
    assert changed in FINAL and (175, 176, 345) in old
    assert set(sum(groups, [])) == {f for f in old if not changed.isdisjoint(f)}
    core = [f for f in old if set(f) <= (G | EXTRA)-changed]
    lines = [[bits]]+free.crossing.coordinates(q[:617], bits)
    for i, faces in enumerate(groups):
        rows = free.crossing.between(faces, core+sum(groups[:i+1], []))
        tri.tests(old, rows)
        assert set().union(*rows) <= G | EXTRA
        lines.extend([[len(rows)], *rows])
    data = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    out = subprocess.run([exe], input=data, text=True, stdout=subprocess.PIPE, check=True)
    *cells, totals = [tuple(map(int, r.split())) for r in out.stdout.splitlines()]
    assert len(cells) == totals[-1] and len(set(cells)) == len(cells)
    assert all(dx == -1 and -99 <= i < 12 for dx, i, dy, j, m in cells)
    print('old products, refined, lower cells, lower visits, retained', totals)
    return cells


def reference(q, cells):
    def coord(i, j, k, chart):
        a, b, v = (sub(q[n], q[175]) for n in (i, j, k))
        co = (dot(b, v)-rat(1, 4))*rat(chart)
        assert co.lo > 0
        t = dot(cross(a, b), v)*rat(chart)*(co+rat(3, 4)).inv()
        assert t.lo*128//Q == t.hi*128//Q
        return t.lo*128//Q

    i = coord(345, 176, 566, -1)
    j = coord(566, 345, 567, 1)
    a, b, c = (sub(q[z], q[175]) for z in (567, 171, 346))
    det = dot(cross(a, b), c)
    assert det.lo > 0 or det.hi < 0
    bit = 1 if det.lo > 0 else 2
    assert any(x == i and dy == 1 and y == j and m & bit for _, x, dy, y, m in cells)
    print('reference indices, bit', i, j, bit)


def step(q, point, axis, start, i, chart):
    t = I(min(abs(i), abs(i+1))*(Q//128), max(abs(i), abs(i+1))*(Q//128))
    q[point] = add(q[175], six.circle(sub(q[axis], q[175]), sub(q[start], q[175]),
                                      chart, t, 1 if i >= 0 else -1))


def gap(base, cells, bits, fan):
    q, h = base
    x, rows, _ = six.prev.trim(JOB, {346})
    rows[0].append((175, 567, 345, 569, 617))
    rows[2].append((175, 567, 569, 617, 619))
    assert free.support((x, rows, None)) <= G-{346, 405}
    counts = Counter()

    def cover(cloud):
        p = q[:617]
        for j in (566, 567):
            p[j] = [I(min(v.lo for v in col), max(v.hi for v in col))
                    for col in zip(*(r[j] for r in cloud), strict=True)]
        r = free.visit((p, h), x, rows, bits, fan)
        if r is not None:
            counts['boxes'] += 1
            counts['visits'] += r[0]
            return
        n = len(cloud)//2
        assert n
        cover(cloud[:n])
        cover(cloud[n:])

    for i in range(-79, -18):
        cloud = []
        for dx, k, dy, j, mask in cells:
            if i != k:
                continue
            assert dy == 1 and mask == 1
            p = q[:617]
            step(p, 566, 345, 176, i, -1)
            step(p, 567, 566, 345, j, 1)
            cloud.append(p)
        if cloud:
            counts['intervals'] += len(cloud)
            cover(cloud)
    print('middle range', counts)
    outside = [sum(l <= i < r for dx, i, dy, j, m in cells)
               for l, r in [(-99, -79), (-8, 12)]]
    assert sum(outside)+counts['intervals'] == len(cells)
    print('old boxes outside middle range', outside)


def far(base, cells, bits, exe, *, branch="far"):
    q, h = base
    x, rows, _ = six.prev.trim(JOB, set())
    rows[0].extend([(345, 617, 171, 175, 346), (175, 567, 345, 569, 617),
                    (569, 617, 171, 175, 346), (175, 346, 345, 569, 617)])
    rows[2].extend([(175, 567, 569, 617, 619), (569, 619, 177, 344, 407),
                    (344, 407, 569, 617, 619), (617, 619, 177, 344, 407)])
    rows[3].append((534, 535, 569, 618, 620))
    assert x == [569, 345, 568, 176]
    assert free.support((x, rows, None)) <= G-{405}
    pending = []
    for dx, i, dy, j, m in cells:
        assert 1 <= m <= 3
        if branch == 'far':
            selected = i < -79
        elif branch == 'negative':
            selected = -8 <= i <= -6 and dy == 1 and j < 0
        else:
            assert branch == 'intermediate'
            selected = -8 <= i < 10 and dy == 1 and 17 <= j < 64 and (i < 5 or j >= 40)
        if selected:
            for bit in (1, 2):
                if m & bit:
                    pending.append((i, dy, j, bit))
    faces = [tuple(sorted(r)) for r in free.parts(x)]
    stages = [faces[:1], faces[1:2], faces[:3], faces]
    lines = [[bits]]+free.crossing.coordinates(q[:617], bits)+[x]
    for group, stage in zip(rows, stages, strict=True):
        tri.tests(h[:847]+stage, group)
        lines.extend([[len(group)], *group])
    lines.extend([[len(pending)], *pending])
    data = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    out = subprocess.run([exe, '--fan'], input=data, text=True, stdout=subprocess.PIPE,
                         check=True)
    print(branch, 'branch, inputs, splits, leaves, fan cost',
          out.stdout.strip())


def upper(base, bits, fan):
    q, h = base
    x, rows, _ = six.prev.trim(JOB, {346, 567})
    assert free.support((x, rows, None)) <= G-{346, 405, 567}
    costs = []
    for i, j in [(19, 20), (20, 24)]:
        p = q[:617]
        z = I(i*(Q//256), j*(Q//256))
        p[566] = add(p[175], six.circle(sub(p[345], p[175]), sub(p[176], p[175]), -1, z, 1))
        result = free.visit((p, h), x, rows, bits, fan)
        assert result is not None
        costs.append(result[0])
    print('upper end, fan visits', costs)


def verify(bases, bits):
    a, b = bases
    assert a[1][:1232] == b[1][:1232] and G | EXTRA <= REGION
    for i in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        exe, fan = Path(tmp)/'left', Path(tmp)/'fan'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        cells = project(a, bits, exe)
        reference(a[0], cells)
        upper(a, bits, fan)
        gap(a, cells, bits, fan)
        far(a, cells, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
