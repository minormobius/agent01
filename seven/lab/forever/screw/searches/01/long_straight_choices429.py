"""Necessary three-site supports for 429 under the minimum possible budget."""

from copy import deepcopy
from itertools import combinations
import json
from pathlib import Path
import sys
import tempfile

import long_straight_three429 as three
from long_straight_three429 import hinges, joint, five, tri
from check import cross, dot, sub

HERE = Path(__file__)
R = hinges.REGION
FREE = hinges.free
CHOICES = {(332, 522, 525), (333, 429, 523), (334, 429, 560), (337, 428, 558),
           (520, 521, 558), (522, 523, 558), (558, 560, 561)}


def select(base, bits, fan):
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    items = {r[0][0]: r for r in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']}
    left, right, gap = (FREE.support(items[t]) for t in (383, 484, 429))
    assert left.isdisjoint(right) and R.isdisjoint(left | right) and gap <= R
    pins = {i: [] for i in R | left | right}
    for i in pins:
        nbr = {j for e in es if i in e for j in e}-{i}
        for a, b, c, d in combinations(sorted(nbr), 4):
            z = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
            if z.lo > 0 or z.hi < 0:
                pins[i].append({a, b, c, d})
    earlier = json.loads(HERE.with_name('long_straight_pins429.json').read_text())['mirrors']
    for kind, i, anchors, row in earlier+json.loads(HERE.with_suffix('.json').read_text()):
        assert kind == 'mirror' and i in row
        p = tri.reflected(q, i, anchors, es)
        assert five.pierces(p, tri.tests(old, [row]))
        pins[i].append((set(anchors) | set(row))-{i})

    def passes(moved, ignore):
        return all(all(not rule.isdisjoint(ignore | set(moved)) for rule in pins[i])
                   for i in moved)

    for scope, other, expected in [(left, right, {439}), (right, left, {452, 484})]:
        assert {i for i in scope if passes((i,), R | other)} == expected
        for i in expected:
            nbr = {j for e in es if i in e for j in e}-{i}
            assert len(nbr) == 3 and nbr.isdisjoint(R | other)
            tri.reflected(q, i, sorted(nbr), es)

    # Pins may use fixed sites outside R, but never rely on either side support.
    triples = {z for z in combinations(sorted(R), 3) if not gap.isdisjoint(z)}
    possible = {z for z in triples if passes(z, left | right)}
    print('triples meeting 429, after pins', len(triples), len(possible))
    assert (len(triples), len(possible)) == (48346, 20)

    # Strengthen the original free-tip test by using fewer witnesses.
    x, rows, _ = items[429]
    omit = {339, 341, 559}
    fewer = [[r for r in g if omit.isdisjoint(r)] for g in rows]
    assert FREE.visit(base, x, fewer, bits, fan) == [9452, 251, 142, 1863, 2707]
    possible = {z for z in possible if not (gap-omit).isdisjoint(z)}
    assert len(possible) == 16

    # Reuse both already certified triad tests from refit314.cost.
    data = deepcopy(joint.DATA)
    for t in (333, 334, 337):
        data[str(t)] = [[r for r in g if {508, 509, 512, 513}.isdisjoint(r)]
                        for g in data[str(t)]]
    fixed = joint.labels({333, 334, 337}, data)
    assert fixed <= R and {219, 325, 326} <= R
    for z in possible.copy():
        if 558 in z and set(hinges.previous.ANCHORS).isdisjoint(z):
            if set(z) & fixed == {558} or (set(z) & fixed == {420, 558} and
                                           {219, 325, 326}.isdisjoint(z)):
                possible.remove(z)
    assert possible == CHOICES | {(i, a, b) for i in (420, 509)
                                  for a, b in [(522, 523), (558, 559)]}
    assert gap.isdisjoint({420, 509})
    print('before hinge tests', len(possible))


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        fan, gate, triple = [Path(tmp)/name for name in ('fan', 'gate', 'triple')]
        for name, out in [(FREE.HERE, fan), (hinges.HERE, gate), (joint.HERE, triple)]:
            tri.compile_cover(name.with_suffix('.cpp'), out, bits)
        for base in bases:
            select(base, bits, fan)
            q, h = base
            for a in hinges.HINGES:
                hinges.screen(base, a, bits, gate, region=R-{420, 509})
            # Every negative-chart free-tip test used only the original
            # 429 support and the hinge. Neither needs 420 or 509.
            anchors = [219, 325, 326]
            reflected = tri.reflected(q, 420, anchors, tri.edges(h[:847]))
            for p in [q, reflected]:
                three.singles((p, h), bits, triple, region=R-{509})
            print('necessary choices', sorted(CHOICES))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
