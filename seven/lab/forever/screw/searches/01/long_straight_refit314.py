"""Add 383, 484 and 485, and show why the same local budget fails at 429."""

from copy import deepcopy
from itertools import combinations
import json
from pathlib import Path
import sys
import tempfile

import long_straight_free311 as free
import long_straight_growth145 as growth
import long_straight_relay311 as relay
import long_straight_single311 as single
import long_straight_triad334 as triad
from long_straight_growth145 import crossing, five, tri
from check import cross, dot, sub

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
KEEP = {333, 334, 337}
ANCHORS = [183, 337, 559]


def grow(index, base, *, full=False):
    p, g, counts, changed = relay.refit(base, DATA[index], {383, 484, 485}, reflected=(439, 484))
    assert counts == [(102153, 801), (120231, 934)][index]
    assert len(changed) == [29, 36][index] and {i for i in changed if i < 617} == {439, 484}
    assert (len(p), len(tri.edges(g)), len(g)) == [(1485, 3513, 2029), (1467, 3468, 2002)][index]
    if full:
        assert growth.audit(p, g) == [(32631, 48474, 58, 0), (31919, 47543, 58, 1)][index]
    return p, g


def cost(base, original, bits, fan_exe, joint_exe):
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    scopes = {}
    for item in json.loads(free.HERE.with_suffix('.json').read_text())['common']:
        x, rows, expected = item
        if x[0] in single.LEFT:
            assert free.visit(base, x, rows, bits, fan_exe) == expected
            scopes[x[0]] = free.support(item)
    assert scopes[383].isdisjoint(scopes[484])
    outside = scopes[383] | scopes[484]
    witnesses = json.loads(Path(__file__).with_name('long_straight_pins429.json').read_text())
    region = set(witnesses['region'])
    assert len(region) == 77 and region <= set(range(617))-outside and scopes[429] <= region
    pins = {i: [] for i in region}
    for i in region:
        nbr = {j for e in es if i in e for j in e}-{i}
        for a, b, c, d in combinations(sorted(nbr & region), 4):
            volume = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
            if volume.lo > 0 or volume.hi < 0:
                pins[i].append({a, b, c, d})
    for kind, i, anchors, row in witnesses['mirrors']:
        assert kind == 'mirror' and i in row and set(anchors) | set(row) <= region
        w = tri.reflected(q, i, anchors, es)
        assert five.pierces(w, tri.tests(old, [row]))
        pins[i].append((set(anchors) | set(row))-{i})

    # The old input gives the second solution exactly. Avoid evaluating
    # a second reflection on intervals widened by the first reflection.
    assert all(q[j] is original[j] for j in ANCHORS)
    assert five.norm2(five.sub(q[558], original[558])).lo > 0
    p = q[:617]
    p[558] = original[558]
    arcs, data = deepcopy(triad.ARCS), deepcopy(triad.DATA)
    arcs[333] = (arcs[333][0], triad.complement([]))
    for t in KEEP:
        data[str(t)] = [[r for r in group if {508, 509, 512, 513}.isdisjoint(r)]
                        for group in data[str(t)]]
    fixed = triad.labels(KEEP, data)
    other = [219, 325, 326]
    assert fixed | set(ANCHORS) | set(other) <= region and 558 in fixed
    tri.reflected(q, 558, ANCHORS, es)  # also checks noncollinearity
    for w in [p, tri.reflected(p, 420, other, es)]:
        triad.joint(w, old, bits, joint_exe, KEEP, arcs=arcs, data=data)

    survivors = set()
    totals = [0, 0, 0]
    for n in (0, 1, 2):
        for moved in combinations(sorted(region), n):
            if scopes[429].isdisjoint(moved):
                continue
            totals[0] += 1
            if any(rule.isdisjoint(moved) for i in moved for rule in pins[i]):
                continue
            totals[1] += 1
            # The first triad cover applies for any second change
            # outside its support that also leaves the anchors alone.
            if 558 in moved and set(ANCHORS).isdisjoint(moved):
                if set(moved) & fixed == {558} or moved == (420, 558):
                    continue
            totals[2] += 1
            survivors.add(moved)
    assert survivors == {(522, 523), (558, 559)}
    print('supports hitting 429, after pins, after triple', totals, sorted(survivors))
    print('required old changes 1 + 2 + 1')
    return region


def verify(bits, *, full=False):
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    bases = growth.verify(patch)
    outputs = []
    with tempfile.TemporaryDirectory() as tmp:
        fan_exe, joint_exe = Path(tmp)/'fan', Path(tmp)/'joint'
        for name, exe in [(free.HERE, fan_exe), (triad.HERE, joint_exe)]:
            tri.compile_cover(name.with_suffix('.cpp'), exe, bits)
        for i, prior in enumerate(bases):
            base = relay.grow(i, prior)
            outputs.append(grow(i, base, full=full))
            cost(base, patch[0], bits, fan_exe, joint_exe)
    return outputs


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(44 if '--fine' in sys.argv else 40, full='--audit' in sys.argv)
