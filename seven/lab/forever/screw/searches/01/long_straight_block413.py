"""At cost three, completing 413 forces the loss of both 292 and 305."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_attain413 as bare
import long_straight_gain326 as latest
import long_straight_price569 as price
from long_straight_remaining325 import WAIVED, six
from long_straight_seven413 import circle, free, tri
from check import I, Q, add, sub

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
REGION = set(DATA['region'])
AXES = {
    291: (106, 105, 291, 385, 292, 551, 550),
    292: (106, 107, 292, 385, 291, 434, 435),
    304: (198, 197, 304, 413, 305, 541, 540),
    305: (198, 199, 305, 413, 304, 542, 543),
}
FANS = {305: [305, 413, 198, 305, 542, 199],
        292: [292, 385, 106, 292, 434, 107]}
ITEM = next(r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']
            if r[0][0] == 413)
# Pivot, chart, first and second root signs, ends in units of 1/32768.
BANDS = [
    (291, 1, -1, -1, [-434, -326, -217, -109, 0, 120]),
    (292, 1, 1, -1, [-107, 0, 108, 217, 325, 434]),
    (292, 1, -1, -1, [7846, 8234, 8623, 9011, 9400, 9788, 10177, 10565, 10954,
                      11342, 11731, 12119, 12508, 12896, 13285, 13673, 13867, 14062]),
    (304, 1, -1, 1, list(range(-454, -230, 16)) + list(range(-230, 0, 6))
                    + list(range(0, 116, 6)) + [116]),
    (305, 1, 1, -1, list(range(-90, 0, 4)) + list(range(0, 96, 4))
                    + list(range(96, 204, 8)) + list(range(204, 217))),
    (305, -1, -1, -1, [-23504, -23376, -23264]),
]


def same(bases):
    # The implication and exclusion calculations only use these boxes and
    # incidences. Each constructive control is checked on the full disk.
    (q, f), (p, h) = bases
    assert f[:1232] == h[:1232]
    assert len(REGION) == 77 and six.LEFT <= REGION <= set(range(617))-WAIVED
    for j in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi) for u, v in zip(q[j], p[j], strict=True))
    for base in bases:
        assert {292, 305} <= latest.gain.centers(base[1])
        bare.attain(base)


def classify(base, bits, pair, fan):
    q, h = base
    gaps = six.prev.demands(base, bits, fan, six.prev.FANS[:1])
    job = six.prev.trim(ITEM, six.prev.FANS[0][1])
    edge = (107, 292, 434, 435, 293)
    support = six.PROJECTION[434] | free.support(job)
    six.project(base, edge, support, bits, pair)
    six.fan_cover(base, edge, job, bits, fan)
    gaps.append(support-{434, 435})
    records = [r for r in six.DATA['pins'] if r[1] in six.LEFT
               and all(set(v) <= REGION for v in r[2:])]
    rules = six.prev.pins(base, records, REGION, six.LEFT)
    assert not six.prev.screen(gaps, rules, six.LEFT, 2, six.LEFT)
    cases = six.prev.screen(gaps, rules, REGION, 3, six.LEFT)
    fixed_case = (291, 292, 385)
    expect = [tuple(sorted((a, v, c))) for _, _, a, v, _, c, _ in AXES.values()]
    assert cases == sorted([fixed_case, *expect])
    # Both reflections are necessary if exactly these three change.
    es = tri.edges(h[:847])
    p = q
    for j, anchors in [(291, [105, 106, 551]), (292, [106, 107, 434])]:
        assert set(anchors) <= REGION-set(fixed_case)
        p = tri.reflected(p, j, anchors, es)
    assert six.five.pierces(p, tri.tests(h[:847], [[105, 291, 107, 292, 434]]))
    return gaps


def run(exe, lines):
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    result = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE, check=True)
    return result.stdout.splitlines()


def project(base, a, bits, exe, *, reflected291=False):
    q, h = base
    old = h[:847]
    o, j, t, v, k, c, l = axis = AXES[a]
    core = set(DATA['axes'][str(a)])
    if reflected291:
        assert a == 292
        core.update({105, 106, 551})
    assert t == a and len(set(axis)) == 7 and set(axis) <= core <= REGION
    moving = {a, v, c}
    fixed = [r for r in old if set(r) <= core-moving]
    middle = [tuple(sorted((o, j, a)))]
    first = [tuple(sorted(r)) for r in [(o, a, v), (o, k, v)]]
    second = [tuple(sorted(r)) for r in [(j, a, c), (j, c, l)]]
    assert {r for r in old if not moving.isdisjoint(r)} == set(middle+first+second)
    lines = [[bits, *axis]]+free.crossing.coordinates(q[:617], bits)
    for new, other in [(middle, fixed), (first, fixed+middle+first),
                       (second, fixed+middle+first+second)]:
        rows = free.crossing.between(new, other)
        tri.tests(old, rows)
        assert set().union(*rows) <= core
        lines.extend([[len(rows)], *rows])
    *parts, totals = run(exe, lines)
    discarded, count = map(int, totals.split())
    assert count == len(parts) and discarded > 0
    if reflected291:
        assert count == 0
        print('empty projection after reflecting 291', discarded)
        return
    assert count > 0
    for line in parts:
        chart, z, mask = map(int, line.split())
        assert chart in (-1, 1) and 0 < mask < 16
        for bit, signs in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
            if mask & (1 << bit):
                assert any(pivot == a and d == chart and signs == (r, s)
                           and ends[0] <= z < ends[-1] for pivot, d, r, s, ends in BANDS)
    print('projection, discarded, retained', a, discarded, count, flush=True)


def box(q, a, d, r, s, lo, hi):
    assert -32768 <= lo < hi <= 32768 and lo*hi >= 0 and Q % 32768 == 0
    o, j, _, v, k, c, l = AXES[a]
    z = I(min(abs(lo), abs(hi))*(Q//32768), max(abs(lo), abs(hi))*(Q//32768))
    p = q[:617]
    p[a] = add(p[o], circle(sub(p[j], p[o]), sub(p[a], p[o]),
                             d, z, -1 if hi <= 0 else 1))
    p[v] = six.five.roots(p, o, a, k)[r]
    p[c] = six.five.roots(p, j, a, l)[s]
    return p


def exclude(p, h, t, bits, exe, *, job=None, allowed=REGION):
    x, groups = (FANS[t], DATA[str(t)]) if job is None else job
    assert x[0] == x[3] == t
    _, a, b, _, c, d = x
    assert {r for r in h[:847] if t in r} == {
        tuple(sorted(r)) for r in [(t, a, b), (t, b, d), (t, d, c)]}
    assert set(x) <= allowed
    assert set(map(frozenset, price.arms(h, t).values())) == {frozenset((t, a)), frozenset((t, c))}
    fan = [tuple(sorted(r)) for r in [(t, a, 617), (t, c, 618), (t, 617, 619), (t, 618, 619)]]
    lines = [[bits, *x]]+free.crossing.coordinates(p, bits)
    for rows, stage in zip(groups, (fan[:1], fan[1:2], fan), strict=True):
        tri.tests(h[:847]+stage, rows)
        assert set().union(*rows) <= allowed | {617, 618, 619}
        lines.extend([[len(rows)], *rows])
    n, = run(exe, lines)
    return int(n)


def contacts(a, lo):
    x, groups, _ = ITEM
    assert x == [413, 304, 305, 198]
    if a == 304 or (a == 305 and lo >= 205):
        extra = DATA['extra'+str(a)]
        groups = [rows+new for rows, new in zip(groups, extra, strict=True)]
    assert free.support((x, groups, None)) <= REGION
    return x, groups


def cover(base, band, bits, one, fan, jobs):
    q, h = base
    a, d, r, s, ends = band
    assert ends == sorted(set(ends)) and len(ends) >= 2
    cells = list(zip(ends, ends[1:]))
    if d == -1:
        assert a == 305
        for t in FANS:
            visits = [exclude(box(q, a, d, r, s, lo, hi), h, t, bits, one) for lo, hi in cells]
            print('excluded on negative chart', t, visits, flush=True)
        return
    assert d == 1

    def check(pair):
        lo, hi = pair
        p = box(q, a, d, r, s, lo, hi)
        result = free.visit((p, h), *contacts(a, lo), bits, fan)
        assert result is not None, (a, lo, hi)
        return result[0]

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        counts = list(pool.map(check, cells))
    print('pivot, first end, bits, intervals, visits, max',
          a, ends[0], bits, len(cells), sum(counts), max(counts), flush=True)


def verify(bases, bits, jobs=1, *, continuation=None):
    same(bases)
    with tempfile.TemporaryDirectory() as tmp:
        wings, one, fan, pair = [Path(tmp)/s for s in ('wings', 'one', 'fan', 'pair')]
        tri.compile_cover(HERE.with_suffix('.cpp'), wings, bits)
        tri.compile_cover(Path(price.__file__).with_suffix('.cpp'), one, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), pair, bits)
        gaps = classify(bases[0], bits, pair, fan)
        for a in AXES:
            project(bases[0], a, bits, wings)
        for band in reversed(BANDS):
            cover(bases[0], band, bits, one, fan, jobs)
        if continuation:
            continuation(bases, gaps, bits, wings, one, fan, pair)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    # Transfer and the 547 step preserve the old disk and bridge labels.
    bases = latest.build(latest.gain.run(), 8)
    verify(bases, 44 if '--fine' in sys.argv else 40, 4 if '--parallel' in sys.argv else 1)
