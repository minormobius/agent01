"""Exclusions using only the old fifth disk, with both new tips unconstrained."""

from pathlib import Path
import json
import subprocess
import sys
import tempfile

from long_straight_growth145 import crossing, tri
from long_straight_locked303 import sheets
from long_straight_distance303 import check

HERE = Path(__file__)


def parts(x):
    t, j, k, _ = x
    a, b, u, v = range(617, 621)
    return [(t, j, a), (t, k, b), (t, a, u), (t, u, v), (t, b, v)]


def visit(base, x, rows, bits, exe, *, turn429=None, turn426=False, frame567=False):
    q, h = base
    old = h[:847]
    t, j, k, c = x
    assert len(set(x)) == 4 and 379 <= t < 617
    assert {j, k} == {a+b-t for a, b, _ in h[847:1232] if t in (a, b)}
    assert {r for r in old if t in r} == {tuple(sorted((t, i, c))) for i in (j, k)}
    fan = [tuple(sorted(f)) for f in parts(x)]
    stages = [fan[:1], fan[1:2], fan[:3], fan]
    lines = [[bits, 617, *x]] + crossing.coordinates(q[:617], bits)
    command = [exe]
    if frame567:
        assert x == [567, 346, 566, 175] and (175, 345, 566) in old
        assert turn429 is None and not turn426
        command.append('--frame567')
    if turn426:
        assert x == [426, 310, 309, 203] and (203, 204, 310) in old
        assert turn429 is None
        if turn426 is True:
            command.append('--turn426')
        else:
            assert isinstance(turn426, int) and 0 < turn426 <= 4096
            command.append('--wide426')
            lines.append([turn426])
    if turn429 is not None:
        assert t == 429 and (187, 188, 333) in old
        lines.append(turn429)
        command.append('--turn429')
    for faces, group in zip(stages, rows, strict=True):
        assert group
        tri.tests(old+faces, group)
        lines.extend([[len(group)], *group])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    result = subprocess.run(command, input=request, text=True, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    if result.returncode:
        return None
    return list(map(int, result.stdout.split()))


def controls(base, bits, exe):
    q, h = base
    for t in (409, 463):
        assert sum(a == t for a, _, _ in h[1522:]) == 3
        j, k = sorted(a+b-t for a, b, _ in h[847:1232] if t in (a, b))
        c, = [v for f in h[:847] if {t, j} <= set(f) for v in set(f)-{t, j}]
        x = [t, j, k, c]
        near = sorted(h[:847], key=lambda r: sum(
            (sum(q[i][d].lo for i in r)-3*q[t][d].lo)**2 for d in range(3)))[:6]
        fan = parts(x)
        rows = [crossing.between(group, near)
                for group in (fan[:1], fan[1:2], fan[2:3], fan[3:])]
        assert visit(base, x, rows, bits, exe) is None
        print('known free completion retained', t)


def support(item):
    x, rows, _ = item
    return set(x) | {i for group in rows for row in group for i in row if i < 617}


def verify(bases, bits):
    data = json.loads(HERE.with_suffix('.json').read_text())
    weights = json.loads(HERE.with_name('long_straight_old311.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for index, base in zip(range(2), bases, strict=True):
            cuts = {}
            visits, leaves = 0, 0
            for item in data['common']+data['extra'][index]:
                x, rows, expected = item
                t = x[0]
                assert t not in cuts
                actual = visit(base, x, rows, bits, exe)
                assert actual == expected, (index, t, actual, expected)
                visits += actual[0]
                leaves += sum(actual[1:])
                cuts[t] = support(item)
            assert (len(cuts), visits, leaves) == [(16, 172976, 97550), (15, 167098, 94161)][index]
            print(index, 'excluded', len(cuts), sorted(cuts), 'product visits', visits,
                  'terminal tests', leaves)
            used = set()
            for t in data['disjoint'][index]:
                assert cuts[t] and used.isdisjoint(cuts[t])
                used |= cuts[t]
            print('old labels required', len(data['disjoint'][index]))
            controls(base, bits, exe)
            q, h = base
            # Discard every sixth-ring label and face before charging the implications.
            bound = check((q[:617], h[:847]), cuts, 0, weights[index])
            assert bound == [13, 11][index]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(sheets(), 44 if '--fine' in sys.argv else 40)
