"""The bridge near 176. A simultaneous fit of 313,344,569 and two exclusions."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_relay568 as prior
from long_straight_gate426 import REGION
from long_straight_price569 import arms, free, gain, tri

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
DROP = {311, 345, 568, 572}
ADD = {310, 313, 534}
TIPS = {624, 630, 632, 696, 725, 757, 758, 801, 833, 834, 839}
AXES = {
    345: (566, 175, 569, 176),
    569: (568, 176, 345, 176),
    568: (569, 176, 344, 176),
    311: (532, 205, 531, 204),
    572: (573, 202, 308, 202),
}


def fit(i, sheet):
    p, h = prior.verify(i, sheet)
    assert {345, 568, 569} <= gain.centers(h)
    g = h[:1232]+[r for r in h[1232:] if r[0] not in DROP]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(p)-len(kept) == 6
    ids = {k: n for n, k in enumerate(kept)}
    q = [p[k] for k in kept]
    g = [tuple(ids[k] for k in r) for r in g]
    assert ['B', 569, 345, 176, 624, 1, -632776] in DATA['turns']
    v, f = gain.ring.refit((q, g), DATA['turns'], ADD)
    assert f[:1232] == h[:1232]
    assert {j for j in range(1002) if v[j] is not p[j]} == TIPS
    assert {j for j in range(617) if v[j] is not sheet[0][j]} == prior.MOVED
    assert gain.centers(f) == (gain.centers(h)-DROP) | ADD
    assert gain.centers(f) == (gain.centers(sheet[1])-{311, 345, 426, 572}) | {569}
    assert {310, 313, 344, 407, 534, 567, 569} <= gain.centers(f)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1497, 3542, 2046, 319), (1487, 3517, 2031, 314)][i]
    assert gain.ring.patch.local.audit(v, f) == [
        (33368, 49346, 58, 0), (32738, 48596, 58, 1)][i]
    return v, f


def request(base, t, bits, omit=None, *, tests=None):
    p, h = base
    j, c, k, d = AXES[t]
    assert {frozenset(e) for e in arms(h, t).values()} == {
        frozenset((t, j)), frozenset((t, k))}
    old = [f for f in h[:847] if max(f) < 590]
    expected = [(t, j, c), (t, k, d)]
    if c != d:
        expected.append((t, c, d))
    assert {f for f in old if t in f} == {tuple(sorted(f)) for f in expected}

    q = p[:590]+[p[0]]*27
    extra = []
    if t == 311:
        for i, r in enumerate([(310, 530, 725), (344, 407, 757)], 590):
            assert r in h[847:1232]
            q[i] = p[r[-1]]
            extra.append((r[0], r[1], i))
    if t == 572:
        u, v = [next(z for i, j, z in h[1232:] if (i, j) == (534, a)) for a in (834, 833)]
        assert (534, u, v) in h[1232:]
        q[590], q[591] = p[u], p[v]
        extra = [(534, 590, 591)]
    if t == 568:
        # This face is reconstructed from the whole projected rectangle.
        assert (569, 630) in {(i, a) for i, a, b in h[1232:]}
        assert (568, 569, 630) in h[847:1232]
        extra = [(569, 590, 617)]
    if omit is not None:
        extra = [r for r in extra if omit not in r]
    if c == d:
        fan = free.parts([t, j, k, c])
        stages = [fan[:1], fan[:2], fan[:3], fan]
    else:
        fan = [(t, j, 617), (t, k, 618), (t, 617, 619), (t, 618, 619)]
        stages = [fan[:1], fan[1:2], fan]

    support = {t, j, k, c, d} | {v for r in extra for v in r if v < 590}
    lines = [[bits, t]]+free.crossing.coordinates(q, bits)
    if tests is None:
        tests = DATA[str(t)]
    for i, (stage, group) in enumerate(zip(stages, tests, strict=True)):
        if t == 572 and i == 1:
            stage = fan[1:2]  # screen the second bridge separately
        if omit is not None:
            absent = {590, 591} if t == 572 else {omit}
            group = [r for r in group if absent.isdisjoint(r)]
        assert group
        tri.tests(old+extra+[tuple(sorted(f)) for f in stage], group)
        support.update(k for row in group for k in row if k < 590)
        lines.extend([[len(group)], *group])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines), support


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'elbow'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for i, sheet in enumerate(bases):
            base = fit(i, sheet)
            need = {}
            for t in AXES:
                print('sheet, bits, center', i, bits, t)
                for omit in {568: [590], 572: [590], 311: [590, 591]}.get(t, [])+[None]:
                    data, need[t] = request(base, t, bits, omit)
                    result = subprocess.run([exe], input=data, text=True)
                    assert result.returncode == int(omit is not None), (t, omit)
            assert len(need[345]) == 19 and need[345].isdisjoint(prior.MOVED)
            assert len(need[568] | need[569]) == 32
            assert (need[568] | need[569]) & prior.MOVED == {534}
            assert len(REGION.union(*need.values())) == 67
            print('345', sorted(need[345]))
            print('568 and 569', sorted(need[568] | need[569]))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
