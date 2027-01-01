"""No position of the last hinge works for the three retained singles."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_hinges429 as hinges
import long_straight_triad334 as joint
from long_straight_growth145 import crossing, five, tri

NEG = [[-1, -1, 0, 1000], [-1, 1, 0, 1000]]
POS = [[1, -1, 0, 1000], [1, 1, 0, 1000]]
BAND = [[-1, -1, 200, 800]]


def contacts(core, t, *, companion=False, extra=False):
    faces = joint.faces(t, 617)
    region = {i for f in core for i in f}
    rows = []
    for i, (group, new) in enumerate(zip(joint.DATA[str(t)],
                                          [faces[:1], faces[1:2], faces[2:]], strict=True)):
        allowed = region if companion else region-{559}
        valid = [r for r in group if {x for x in r if x < 617} <= allowed]
        if extra:
            for row in crossing.between(new, core+faces if i == 2 else core):
                if (companion or 559 not in row) and list(row) not in valid:
                    valid.append(list(row))
        tri.tests(core+(faces if i == 2 else new), valid)
        rows.append(valid)
    return rows


def send(exe, bits, p, t, mode, groups, *, wing=False, turn429=None):
    lines = [[bits, mode, t, *joint.AXES[t]]]+crossing.coordinates(p, bits)
    command = [exe]+(['--wing'] if wing else [])
    if turn429 is not None:
        command.append('--turn429')
        lines.append(turn429)
    for rows in groups:
        lines.extend([[len(rows)], *rows])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    result = subprocess.run(command, input=request,
                            text=True, check=True, stdout=subprocess.PIPE)
    words = result.stdout.split()
    assert words[:5] == ['fan', str(t), 'mode', str(mode), 'leaves']
    return int(words[5]), int(words[7]), int(words[10])


def singles(base, bits, exe, *, region=hinges.REGION):
    q, h = base
    core = [f for f in h[:847] if set(f) <= region]
    for t in (333, 334, 337):
        i, u, j, v = joint.AXES[t]
        assert {f for f in core if t in f} == {
            tuple(sorted(r)) for r in [(t, i, u), (t, u, v), (t, v, j)]}
    p = hinges.turn(q, 558, 1, 700, 764)
    first = contacts(core, 333)
    main = contacts(core, 334)
    a, b = joint.ARCS[334]
    x = joint.ARCS[333][0]
    rect, other = joint.rectangles, joint.complement
    # Local restrictions independent of the position of 559.
    print('333', send(exe, bits, p, 333, 0, first+[rect(other(x), other([]))]))
    blocks = rect(other(a), other([]))+rect(a, other(b))
    print('334', send(exe, bits, p, 334, 0, contacts(core, 334, extra=True)+[blocks]))

    # Negative first chart at 334. Exclude every remaining 333 pose.
    g = joint.faces(334, 617)
    f = joint.faces(333, 620)
    away = [crossing.shift(rows, 3) for rows in first]
    across = crossing.between(g, f)
    tri.tests(core+g+f, across)
    blocks = rect([r for r in a if r[0] == -1], b)
    print('334 negative with 333',
          send(exe, bits, p, 334, -1, main+away+[across, x, other([]), blocks]))

    # Positive first chart at 334. Exclude each of two bridge ranges
    # separately, using only the old contact rows and contacts with 334.
    bridges = []
    for side, j in enumerate((428, 558)):
        bridge = [(337, j, 623)]
        own = contacts(core, 337)[side]
        group = [[623 if z == 617+side else z for z in row] for row in own]
        group.extend(crossing.between(g, bridge))
        tri.tests(core+g+bridge, group)
        bridges.append(group)
    blocks = rect([r for r in a if r[0] == 1], b)
    totals = []
    for lo in range(700, 764, 8):
        p = hinges.turn(q, 558, 1, lo, lo+8)
        totals.append(send(exe, bits, p, 334, 1, main+bridges+[NEG, BAND, blocks]))
    print('334 positive with bridges', sum(v[0] for v in totals))

    # To escape both tests, 337 needs a positive first chart and
    # its second tip outside BAND. Use the forced root for 559.
    old = tri.tests(core, [[188, 332, 183, 558, 559], [189, 332, 183, 558, 559],
                           [332, 522, 183, 558, 559]])
    rows = contacts(core, 337, companion=True)
    blocks = rect(POS, other(BAND))
    totals = []
    for start, stop, step in [(70000, 70600, 5), (70600, 76400, 25)]:
        assert (stop-start) % step == 0
        for lo in range(start, stop, step):
            p = hinges.turn(q, 558, 1, lo, lo+step, 100000)
            p[559] = five.roots(p, 183, 558, 338)[1]
            if start == 70000:
                assert five.pierces(p, old)
            else:
                totals.append(send(exe, bits, p, 337, 0, rows+[blocks], wing=True))
    print('337 restricted cover', len(totals), sum(v[0] for v in totals),
          'factored', sum(v[1] for v in totals))


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'triple'
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        for base in bases:
            singles(base, bits, exe)


def combined(bases, bits):
    # Establish the cost-one clauses afresh and check the older weights
    # as a control. The special clause has cost three by the hinge proof.
    hinges.free.verify(bases, bits)
    free = json.loads(hinges.free.HERE.with_suffix('.json').read_text())
    weights = json.loads(Path(__file__).with_suffix('.json').read_text())
    for i, (base, cert) in enumerate(zip(bases, weights, strict=True)):
        q, h = base
        scopes = {item[0][0]: hinges.free.support(item)
                  for item in free['common']+free['extra'][i]}
        scopes[-429] = hinges.REGION
        result = hinges.free.check((q[:617], h[:847]), scopes, 0, cert, costs={-429: 3})
        assert result == [14, 12][i]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bits = 44 if '--fine' in sys.argv else 40
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    bases = hinges.previous.growth.verify(patch)
    if '--chain' in sys.argv:
        with tempfile.TemporaryDirectory() as tmp:
            fan, triple = Path(tmp)/'fan', Path(tmp)/'triple'
            tri.compile_cover(hinges.free.HERE.with_suffix('.cpp'), fan, bits)
            tri.compile_cover(joint.HERE.with_suffix('.cpp'), triple, bits)
            for base in bases:
                assert hinges.previous.cost(base, patch[0], bits, fan, triple) == hinges.REGION
        hinges.verify(bases, patch[0], bits)
    verify(bases, bits)
    if '--chain' in sys.argv:
        combined(bases, bits)
