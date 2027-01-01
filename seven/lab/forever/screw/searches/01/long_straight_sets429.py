"""Necessary four-label sets when the four-change lower bound is attained."""

from copy import deepcopy
from itertools import combinations
import json
from pathlib import Path
import sys
import tempfile

import long_straight_cancel429 as cancel
import long_straight_direction333 as direction
import long_straight_three429 as three
import long_straight_turns429 as turns
from long_straight_charge429 import R, S, FREE, joint, tri, region
from long_straight_extra560 import REGION
from check import cross, dot, sub

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
DROP = {315, 325, 340, 342, 408, 420, 471, 509, 510, 524, 525, 582, 583, 612}


def candidates(base, ignore, gap):
    q, h = base
    es = tri.edges(h[:847])
    pins = {i: [] for i in S}
    usable = []
    for i in sorted(S):
        nb = {j for e in es if i in e for j in e}-{i}-ignore
        for a, b, c, d in combinations(sorted(nb), 4):
            z = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
            if z.lo > 0 or z.hi < 0:
                pins[i].append({a, b, c, d})
        # At most three other neighbors in S can move. Fill a smaller
        # possible set to size three if the neighborhood permits it.
        available = sorted(nb & S)
        if any(all(not r.isdisjoint(z) for r in pins[i])
               for z in combinations(available, min(3, len(available)))):
            usable.append(i)

    def passes(z):
        return all(not rule.isdisjoint(z) for i in z for rule in pins[i])

    sets = [z for z in combinations(usable, 4) if len(set(z) & R) >= 3
            and not gap.isdisjoint(z) and passes(z)]
    for kind, i, anchors, row in DATA['mirrors']:
        assert kind == 'mirror' and i in row and ignore.isdisjoint(anchors+row)
        p = tri.reflected(q, i, anchors, es)
        assert three.five.pierces(p, tri.tests(h[:847], [row]))
        pins[i].append((set(anchors) | set(row))-{i})
    after = [z for z in sets if passes(z)]
    print('usable, sets after four-neighbor and reflection tests', len(usable), len(sets), len(after))
    assert (len(usable), len(sets), len(after)) == (62, 24892, 105)
    return set(after)


def verify(bases, bits):
    items = {row[0][0]: row for row in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']}
    ignore = FREE.support(items[383]) | FREE.support(items[484])
    assert ignore.isdisjoint(S)
    gap = FREE.support(items[429])-{339, 341, 559}
    sets, control = [candidates(base, ignore, gap) for base in bases]
    assert sets == control
    q, h = bases[0]
    for i in R:
        assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(q[i], bases[1][0][i]))
    assert h[:1232] == bases[1][1][:1232]

    # The two refit tests also apply if all other changes are off their support.
    data = deepcopy(joint.DATA)
    for t in (333, 334, 337):
        data[str(t)] = [[r for r in g if {508, 509, 512, 513}.isdisjoint(r)]
                        for g in data[str(t)]]
    fixed = joint.labels({333, 334, 337}, data)
    for z in sets.copy():
        if 558 in z and {183, 337, 559}.isdisjoint(z):
            if fixed & set(z) == {558} or (fixed & set(z) == {420, 558}
                                           and {219, 325, 326}.isdisjoint(z)):
                sets.remove(z)
    print('after both retained-star tests', len(sets))
    assert len(sets) == 71

    # Each geometric exclusion after the eleven-set reduction is local to
    # REGION plus 62. Do not reuse any pins for a changed site outside R.
    eleven = region.choices.CHOICES | {(i, a, b) for i in (420, 509)
                                        for a, b in ((522, 523), (558, 559))}
    for z in sets.copy():
        if tuple(sorted(set(z) & R)) in eleven and (set(z)-R).isdisjoint(REGION | {62}):
            sets.remove(z)
    print('after local eleven', len(sets))
    assert DROP <= R and DROP.isdisjoint(FREE.support(items[429]))
    with tempfile.TemporaryDirectory() as tmp:
        gate, triple, mesh = [Path(tmp)/n for n in ('gate', 'triple', 'mesh')]
        for src, out in [(three.hinges.HERE, gate), (joint.HERE, triple), (turns.HERE, mesh)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for t in (523, 558):
            assert set(three.hinges.HINGES[t]) <= R-DROP
            three.hinges.screen(bases[0], t, bits, gate, region=R-DROP)
        # Negative-chart tests at 429 use none of DROP. The positive
        # chart here keeps 420 fixed but permits 325 and 509 to move.
        three.singles(bases[0], bits, triple, region=R-(DROP-{420}))
        for z in sets.copy():
            for pair in ({522, 523}, {558, 559}):
                if pair <= set(z) and (set(z) & R)-pair <= DROP:
                    if pair == {558, 559} and 420 in z:
                        assert set(z) == {420, 509, 558, 559}
                        # 420 is then forced to reflect and 509 is ignored
                        # by the reflected case of choices.verify.
                    sets.remove(z)
                    break
        print('after erased hinges', len(sets))
        assert len(sets) == 36
        table = json.loads(turns.HERE.with_suffix('.json').read_text())
        x, rows = json.loads(cancel.HERE.with_suffix('.json').read_text())
        assert {420, 509}.isdisjoint(FREE.support([x, rows, None]) | {561})
        for t, sites in [(522, {332, 522, 525}), (429, {334, 429, 560})]:
            assert turns.windows(bases[0], t, bits, mesh, region=R-{420, 509}) == table[str(t)]
            for i in (420, 509):
                sets.remove(tuple(sorted(sites | {i})))
        # Recheck the direction and both meshes for 333. The five-turn
        # calculation uses only the cancel rows and its four extra labels.
        assert {420, 509}.isdisjoint({89, 188, 522, 523})
        direct = Path(tmp)/'direction'
        tri.compile_cover(direction.HERE.with_suffix('.cpp'), direct, bits)
        direction.direction(bases[0], bits, mesh, direct, region=R-{420, 509})
        for i in (420, 509):
            sets.remove(tuple(sorted({333, 429, 523, i})))
    assert sorted(sets) == [tuple(z) for z in DATA['left']]
    print('four-site candidates', len(sets))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
