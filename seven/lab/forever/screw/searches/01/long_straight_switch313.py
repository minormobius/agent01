"""Move the fan at 569 to recover 313. Test four single-triangle obstructions."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_relay568 as prior
from long_straight_gate426 import REGION
from long_straight_price569 import arms, free, gain, tri
from check import I, Q

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
TIPS = {624, 630, 632, 696, 833, 834}
DROP = {344, 572}
ADD = {313, 534}
SUPPORT = {
    310: {93, 199, 202, 203, 204, 206, 305, 306, 309, 310, 311, 313, 426, 530, 531},
    344: {59, 60, 64, 175, 176, 177, 178, 179, 180, 342, 343, 344, 345, 346, 407, 568, 569},
    572: {5, 6, 94, 180, 201, 202, 203, 207, 208, 308, 309, 310, 313, 314, 471,
          534, 535, 572, 573},
}
assert len(REGION.union(*SUPPORT.values())) == 52 and prior.MOVED <= REGION


def switch(i, sheet):
    p, h = prior.verify(i, sheet)
    g = h[:1232]+[r for r in h[1232:] if r[0] not in DROP]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(p)-len(kept) == 3
    ids = {k: n for n, k in enumerate(kept)}
    q = [p[k] for k in kept]
    g = [tuple(ids[k] for k in r) for r in g]
    v, f = gain.ring.refit((q, g), DATA['turns'], ADD)
    assert f[:1232] == h[:1232]
    assert {j for j in range(1002) if v[j] is not p[j]} == TIPS
    assert {j for j in range(617) if v[j] is not sheet[0][j]} == prior.MOVED
    assert gain.centers(f) == (gain.centers(h)-DROP) | ADD
    assert gain.centers(f) == (gain.centers(sheet[1])-{310, 344, 426, 572}) | {568, 569}
    assert {311, 313, 345, 534, 567, 568, 569} <= gain.centers(f)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1499, 3547, 2049, 320), (1489, 3522, 2034, 315)][i]
    assert gain.ring.patch.local.audit(v, f) == [
        (33449, 49452, 58, 0), (32818, 48701, 58, 1)][i]
    return v, f


def jobs(h):
    def inside(t, u):
        j, = [k for a, b, k in h[1232:] if (a, b) == (t, u)]
        return j

    # Test key, center to exclude, retained triangle, radius in millionths.
    return [
        (310, 310, (311, 531, 758), 100000),
        (311, 310, (311, 758, inside(311, 758)), 20000),
        (344, 344, (569, inside(569, 630), inside(569, 624)), 10000),
        (572, 572, (534, inside(534, 834), inside(534, 833)), 10),
    ]


def request(base, key, t, face, radius, bits, control=False):
    p, h = base
    assert face in h[847:] and radius >= 0
    old = [f for f in h[:847] if max(f) < 590]
    new = [u for u in face if u >= 617]
    assert set(new).isdisjoint(arms(h, t))
    # Use local labels 590 and 591 for the new points in the retained face.
    names = {u: j for j, u in enumerate(new, 590)}
    fixed = [] if control else [tuple(names.get(j, j) for j in face)]
    q = p[:590]+[p[0]]*27
    pad = (radius*Q+999999)//1000000
    for u, j in names.items():
        q[j] = [I(z.lo-pad, z.hi+pad) for z in p[u]]

    j, c, k, d = {310: (530, 204, 426, 203), 344: (568, 176, 407, 177),
                  572: (573, 202, 308, 202)}[t]
    # Support of all coordinates read by this cover, including the
    # retained triangle, both axes and the projection lemma at 344.
    needed = {t, j, c, k, d} | (set(face)-set(new))
    if t == 344:
        needed |= {178, 343}
    assert {frozenset(e) for e in arms(h, t).values()} == {
        frozenset((t, j)), frozenset((t, k))}
    expected = [(t, j, c), (t, k, d)]
    if c != d:
        expected.append((t, c, d))
    assert {f for f in old if t in f} == {tuple(sorted(f)) for f in expected}
    if t == 344:
        assert {(177, 178, 343), (177, 343, 407)} <= set(old)
    if t == 572:
        fan = free.parts([t, j, k, c])
        stages = [fan[:1], fan[1:2], fan[:3], fan]
    else:
        fan = [(t, j, 617), (t, k, 618), (t, 617, 619), (t, 618, 619)]
        stages = [fan[:1], fan[1:2], fan]

    lines = [[bits, t]]+free.crossing.coordinates(q, bits)
    for stage, group in zip(stages, DATA[str(key)], strict=True):
        if control:
            group = [row for row in group if set(row).isdisjoint(names.values())]
        assert group
        tri.tests(old+fixed+[tuple(sorted(r)) for r in stage], group)
        needed.update(u for row in group for u in row if u < 590)
        lines.extend([[len(group)], *group])
    assert needed <= SUPPORT[t]
    return ''.join(' '.join(map(str, row))+'\n' for row in lines)


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'switch'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for i, sheet in enumerate(bases):
            base = switch(i, sheet)
            for job in jobs(base[1]):
                print('sheet, bits, test, radius', i, bits, job[0], job[-1])
                for control in (True, False):
                    data = request(base, *job, bits, control)
                    result = subprocess.run([exe], input=data, text=True)
                    assert result.returncode == int(control)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
