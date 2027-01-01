"""Localize the four-change bound with all positions outside S free."""

from copy import deepcopy
from itertools import combinations
import json
from pathlib import Path
import sys
import tempfile

import long_straight_choices429 as choices
from long_straight_choices429 import R, FREE, tri, five, joint
from long_straight_extra560 import REGION
from check import cross, dot, sub

S = REGION | {5, 25, 48, 62, 94, 209, 216, 217, 218, 230, 324, 329, 353, 416,
              464, 470, 508, 511, 512, 516, 517, 537, 605, 606, 610, 613}


def verify(base, bits, exe):
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    assert len(R) == 77 and R | {62} <= S and len(S) == 109
    items = {r[0][0]: r for r in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']}
    left, right = [FREE.support(items[t]) for t in (383, 484)]
    assert left.isdisjoint(right) and S.isdisjoint(left | right)
    x, rows, _ = items[429]
    fewer = [[r for r in g if {339, 341, 559}.isdisjoint(r)] for g in rows]
    gap = FREE.support([x, fewer, None])
    assert gap <= R
    assert FREE.visit(base, x, fewer, bits, exe) == [9452, 251, 142, 1863, 2707]

    pins = {i: [] for i in R}
    for i in pins:
        nbr = {j for e in es if i in e for j in e if j in S}-{i}
        for a, b, c, d in combinations(sorted(nbr), 4):
            z = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
            if z.lo > 0 or z.hi < 0:
                pins[i].append({a, b, c, d})
    earlier = json.loads(choices.HERE.with_name('long_straight_pins429.json').read_text())['mirrors']
    for kind, i, anchors, row in earlier+json.loads(choices.HERE.with_suffix('.json').read_text()):
        support = set(anchors) | set(row)
        if i in R and support <= S:
            assert kind == 'mirror' and i in row
            p = tri.reflected(q, i, anchors, es)
            assert five.pierces(p, tri.tests(old, [row]))
            pins[i].append(support-{i})

    # Three changes in R already follow from the hinge theorem. Here we
    # assume at most three in S, so every label in S minus R is fixed.
    triples = [z for z in combinations(sorted(R), 3) if not gap.isdisjoint(z)]
    after = {z for z in triples if all(not r.isdisjoint(z) for i in z for r in pins[i])}
    data = deepcopy(joint.DATA)
    for t in (333, 334, 337):
        data[str(t)] = [[r for r in g if {508, 509, 512, 513}.isdisjoint(r)]
                        for g in data[str(t)]]
    fixed = joint.labels({333, 334, 337}, data)
    assert fixed | {183, 337, 559, 219, 325, 326} <= R
    assert {420, 509}.isdisjoint(gap)
    possible = after.copy()
    for z in after:
        if 558 in z and {183, 337, 559}.isdisjoint(z):
            if set(z) & fixed == {558} or (set(z) & fixed == {420, 558}
                                           and {219, 325, 326}.isdisjoint(z)):
                possible.remove(z)
    print('in S, triples meeting reduced support, after pins, after triad',
          len(triples), len(after), len(possible))
    assert possible == choices.CHOICES | {(i, a, b) for i in (420, 509)
                                           for a, b in [(522, 523), (558, 559)]}


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bits = 44 if '--fine' in sys.argv else 40
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(FREE.HERE.with_suffix('.cpp'), exe, bits)
        for base in FREE.sheets():
            verify(base, bits, exe)
