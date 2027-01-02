"""Five old changes are necessary for 291, 292, 304 and 413 together."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys

import long_straight_four413 as four
from long_straight_four413 import prev, six, free, tri, latest, circle
from check import Q, I, rat, add, sub, scale, cross, dot, norm2

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
SETS = json.loads(Path(__file__).with_name('long_straight_sets413.json').read_text())
REGION = four.REGION-{307, 313, 544, 545, 603, 604}
UNIT = 32768
PAIRS = {304: {540, 541}, 305: {542, 543}}
# Chart, 413 root sign, left and right endpoints (denominator UNIT).
BANDS = {
    304: [(1, -1, -464, 512)],
    305: [(1, 1, -90, 216), (-1, -1, -23504, -23264),
          (-1, 1, -10720, -5600), (-1, -1, -13240, -13230),
          (-1, -1, 10620, 10626)],
}


def project(base, pivot, bits, exe):
    q, h = base
    axis = prev.AXES[pivot][:5]
    o, j, a, v, k = axis
    assert a == pivot and v == 413
    release = PAIRS[a]
    changed = release | {a, v}
    assert sorted(changed) in four.DATA['quad'] and changed <= REGION
    fixed = [r for r in h[:847] if set(r) <= REGION-changed]
    middle = [tuple(sorted((o, j, a)))]
    wing = [tuple(sorted(r)) for r in [(o, a, v), (o, k, v)]]
    assert set(middle+wing) == {r for r in h[:847] if set(r) & {a, v} and release.isdisjoint(r)}
    lines = [[bits, *axis]]+free.crossing.coordinates(q[:617], bits)
    for new, other in [(middle, fixed), (wing, fixed+middle+wing)]:
        rows = free.crossing.between(new, other)
        tri.tests(h[:847], rows)
        assert set().union(*rows) <= REGION-release
        lines.extend([[len(rows)], *rows])
    # In six413 the --empty switch selects depth 15. The executable
    # still returns all unresolved cells, including their root masks.
    request = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    output = subprocess.run([exe, '--empty'], input=request, text=True,
                            capture_output=True, check=True)
    *cells, totals = output.stdout.splitlines()
    discarded, kept = map(int, totals.split())
    assert len(cells) == kept and kept > 0 and discarded > 0
    counts = [0]*len(BANDS[a])
    for row in cells:
        d, t, mask = map(int, row.split())
        assert mask in (1, 2, 3)
        for bit, sign in [(1, 1), (2, -1)]:
            if mask & bit:
                ix, = [i for i, (chart, s, lo, hi) in enumerate(BANDS[a])
                       if chart == d and sign == s and lo <= t < hi]
                counts[ix] += 1
    print('single wing, discarded, retained, by band', a, discarded, kept, counts, flush=True)


def placed(q, pivot, chart, sign, lo, hi):
    assert -UNIT <= lo < hi <= UNIT and lo*hi >= 0 and Q % UNIT == 0
    o, j, a, v, k = prev.AXES[pivot][:5]
    z = I(min(abs(lo), abs(hi))*(Q//UNIT), max(abs(lo), abs(hi))*(Q//UNIT))
    p = q[:617]
    p[a] = add(q[o], circle(sub(q[j], q[o]), sub(q[a], q[o]),
                             chart, z, -1 if hi <= 0 else 1))
    p[v] = six.five.roots(p, o, a, k)[sign]
    return p


def positive(base, bits, fan, jobs):
    # The positive bands of the previous two-wing calculation use no
    # contacts on the far pair. They apply with that pair erased.
    for pivot in (304, 305):
        band, = [r for r in prev.BANDS if r[0] == pivot and r[1] == 1]
        a, d, s, _, ends = band
        for lo in ends[:-1]:
            assert free.support((*prev.contacts(a, lo), None)) <= REGION-PAIRS[a]
        scope = BANDS[a][0]
        if pivot == 305:
            assert (d, s, ends[0], ends[-1]) == scope
        else:
            assert (d, s, ends[0], ends[-1]) == (1, -1, -454, 116)
            assert scope == (1, -1, -464, 512)
    q, h = base
    x, groups = prev.contacts(304, 0)
    groups = [r+extra for r, extra in zip(groups, DATA['extra'], strict=True)]
    assert free.support((x, groups, None)) <= REGION-PAIRS[304]
    ends = DATA['ends']
    assert ends[0] == 116 and ends[-1] == 512 and ends == sorted(set(ends))
    cells = [(-464, -454), *zip(ends, ends[1:])]

    def check(pair):
        p = placed(q, 304, 1, -1, *pair)
        result = free.visit((p, h), x, groups, bits, fan)
        assert result is not None, pair
        return result[0]

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        counts = list(pool.map(check, cells))
    print('304 tails, visits, maximum', len(cells), sum(counts), max(counts), flush=True)


def close_pair(p, old, a, k, j, rows):
    # Both a and k lie on the circle of the unit edge (198,j).
    o = 198
    assert {tuple(sorted((o, j, i))) for i in (a, k)} <= set(old)
    # Chord squared on the positive chart is 3 z^2/(1+z^2).
    assert (1024**2+1)*norm2(sub(p[a], p[k])).hi < 3*Q
    u, v = sub(p[j], p[o]), sub(p[k], p[o])
    for sign, row in zip((-1, 1), rows, strict=True):
        assert set(row) <= REGION-PAIRS[305] and {a, k} <= set(row)
        z = I(0, Q//1024)*rat(sign)
        direction = scale(add(scale(sub(u, scale(v, rat(2))), z),
                              scale(cross(u, v), rat(2))), rat(sign))
        w = p.copy()
        w[a] = add(p[k], direction)
        case, = tri.tests(old, [row])
        signs = []
        for key, parity in case:
            # Only volumes containing both labels may be rescaled.
            coords = w if {a, k} <= set(key) else p
            f, g, h, i = [coords[r] for r in key]
            volume = dot(sub(i, f), cross(sub(g, f), sub(h, f)))
            assert volume.lo > 0 or volume.hi < 0
            signs.append(parity*(1 if volume.lo > 0 else -1))
        assert len(signs) == 5 and len(set(signs[:2])) == len(set(signs[2:])) == 1


def negative(base, bits, one):
    q, h = base
    assert BANDS[305][1:] == [
        (-1, -1, -23504, -23264), (-1, 1, -10720, -5600),
        (-1, -1, -13240, -13230), (-1, -1, 10620, 10626)]
    for t, lo, hi, step, sign, job in [
            (292, -23504, -23264, 48, -1, None),
            (304, -10720, -5600, 128, 1, ([304, 413, 198, 304, 541, 197], DATA['304']))]:
        counts = []
        for i in range(lo, hi, step):
            p = placed(q, 305, -1, sign, i, min(i+step, hi))
            counts.append(prev.exclude(p, h, t, bits, one, job=job, allowed=REGION-PAIRS[305]))
        print('305 negative, excluded star, intervals, visits', t, len(counts), sum(counts))
    p = placed(q, 305, -1, -1, -13240, -13230)
    close_pair(p, h[:847], 305, 96, 199, [[12, 96, 198, 199, 305], [305, 413, 96, 198, 199]])
    p = placed(q, 305, -1, -1, 10620, 10626)
    close_pair(p, h[:847], 413, 197, 304, [[197, 540, 198, 305, 413], [95, 197, 198, 304, 413]])
    print('both near coincidences excluded', flush=True)


def candidates(bases, gaps, rules):
    # Five changes in four.REGION have already been proved. At cost
    # five in large every additional pin anchor must therefore be fixed.
    large = four.REGION | set().union(*(set(x) for r in SETS['pins'] for x in r[2:]))
    assert len(large) == 185 and large.isdisjoint(prev.WAIVED)
    assert len(REGION) == 116 and all(set(c) <= REGION for c in four.DATA['quad'])
    needs = gaps + four.gaps_for(292) + [REGION-set(c) for c in four.DATA['quad']]
    for base in bases:
        extra = six.prev.pins(base, SETS['pins'], large, four.REGION)
        sets = six.prev.screen(needs, rules+extra, large, 5, four.REGION)
        assert sets == list(map(tuple, SETS['cases']))
        assert len(sets) == 31 and all(len(r) == 5 for r in sets)
        assert len(set().union(*sets)) == 29


def verify(bases, gaps, bits, wings, one, fan, pair, jobs):
    needs, rules = four.verify(bases, gaps, bits, wings, one, fan, pair, allowed_region=REGION)
    assert four.DATA['quad'][:2] == [sorted(PAIRS[t] | {t, 413}) for t in (304, 305)]
    for _, faces in bases:
        assert {291, 292, 304} <= latest.gain.centers(faces)
    for pivot in PAIRS:
        project(bases[0], pivot, bits, pair)
    negative(bases[0], bits, one)
    positive(bases[0], bits, fan, jobs)
    candidates(bases, needs, rules)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bases = latest.build(latest.gain.run(), 8)
    jobs = 4 if '--parallel' in sys.argv else 1
    prev.verify(bases, 44 if '--fine' in sys.argv else 40, jobs,
                continuation=lambda *args: verify(*args, jobs))
