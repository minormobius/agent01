"""Project the far semicircle at 569, then obstruct 313 or 344 on each part."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_elbow569 as near
from long_straight_fork569 import M, t
from long_straight_gate426 import REGION
import long_straight_switch313 as switched
import long_straight_trade534 as trade
from long_straight_price569 import arms, free, gain, tri

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
AXES = {569: (568, 176, 345, 176), 313: (415, 206, 534, 207), 344: (568, 176, 407, 177)}


def request(sheet, bits, *, tests=DATA):
    p, h = near.prior.reflect(sheet)
    assert near.prior.five.norm2(near.prior.five.sub(p[534], sheet[0][534])).lo > 0
    old = [f for f in h[:847] if max(f) < 590]
    stages = {}
    support = {177, 178, 343, 407, 344, 176}  # near344
    for center, (j, c, k, d) in AXES.items():
        support.update([center, j, k, c, d])
        assert set(map(frozenset, arms(h, center).values())) == {
            frozenset((center, j)), frozenset((center, k))}
        expected = [(center, j, c), (center, k, d)]
        if c != d:
            expected.append((center, c, d))
        assert {f for f in old if center in f} == {tuple(sorted(f)) for f in expected}
        if center == 569:
            # B,F,U,V have local labels 590..593 in that order.
            fan = [(569, 568, 591), (569, 345, 590), (569, 591, 592),
                   (569, 592, 593), (569, 590, 593)]
            stages['569'] = [fan[:1], fan[1:2], fan[:3], fan]
        else:
            fan = [(center, j, 617), (center, k, 618), (center, 617, 619), (center, 618, 619)]
            stages[str(center)] = [fan[:1], fan[1:2], fan]
    stages['joint344'] = [g+stages['569'][-1] for g in stages['344']]
    stages['joint313'] = [stages['313'][0]+[(569, 592, 593)]]
    lines = [[bits]]+free.crossing.coordinates(p[:590]+[p[0]]*27, bits)
    for name, groups in stages.items():
        for stage, rows in zip(groups, tests[name], strict=True):
            assert rows
            tri.tests(old+[tuple(sorted(f)) for f in stage], rows)
            support.update(v for r in rows for v in r if v < 590)
            lines.extend([[len(rows)], *rows])
    assert support & M == {534} and support <= t.REGION
    # The earlier positive-chart proof uses the same old sites up to 534.
    positive = {v for center in (569, 568) for group in near.DATA[str(center)]
                for row in group for v in row if v < 590} | {568, 569, 344, 345, 176}
    assert len(support) == 44 and positive-support == {408, 465}
    support |= positive
    assert support & M == {534} and support <= t.REGION
    other = {v for group in near.DATA["345"] for row in group for v in row if v < 590}
    assert other-support == {49, 291, 385}
    assert (support | other | REGION) <= t.REGION
    assert M == near.prior.MOVED == {309, 426, 534, 573}
    assert {313, 344, 345, 426} <= gain.centers(h)
    return ''.join(' '.join(map(str, r))+'\n' for r in lines), support


def controls(bases):
    # The quartet has a feasible triple for each omission other than 569.
    # For omission of 568, omit 345 as well.
    quartet = {313, 344, 568, 569}
    for i, sheet in enumerate(bases):
        for missing, build in [(313, trade.verify), (344, switched.switch), (568, near.fit)]:
            p, h = build(i, sheet)
            assert gain.centers(h) & quartet == quartet-{missing}
            assert (345 in gain.centers(h)) == (missing != 568)
            assert {j for j in range(617) if p[j] is not sheet[0][j]} == M
            print('positive control', i, 'missing', missing, flush=True)


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'far'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for i, sheet in enumerate(bases):
            data, support = request(sheet, bits)
            print('disk, bits, support', i, bits, len(support), sorted(support), flush=True)
            subprocess.run([exe], input=data, text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bases = gain.run()
    if '--controls' in sys.argv:
        controls(bases)
    else:
        verify(bases, 44 if '--fine' in sys.argv else 40)
