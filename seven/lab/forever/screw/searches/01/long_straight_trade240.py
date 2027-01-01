"""Reopening 239 or 240 requires changing both repaired fans at 235 and 236."""

import json
from pathlib import Path
import tempfile

import long_straight_fivebridges as dense
from long_straight_fivebridges import crossing, identify6, check_pairs
from long_straight_fiveattained import retained, fan, TARGETS, MOVED
from long_straight_fiveleft import exclude
from long_straight_paths import dot, cross, Q, sub, scale, rat
from long_straight_threechanges import tests, pierces
from long_straight_hinge386 import compile_cover, run

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
PAIR = {592, 593}


def control(placed):
    # Delete the 241 bridge and all other optional outer faces. Keep
    # the four target fans and the 232 bridge in their dense positions.
    p, f = placed
    w, h = retained(p, f, sorted(TARGETS))
    assert (232, 387, 818) in f
    h.append((232, 387, len(w)))
    w.append(p[818])
    assert len(w) == 630
    fan(w, h, 239, 1, [(391, 124, 1, 4700791), (592, 125, 1, -70900521)])
    counts = identify6(w, h)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | TARGETS | {239}
    assert check_pairs(w, h, {630, 631, 632}) == (3462, 100)
    assert (241, 392, 646) in f
    row = [392, 633, 239, 592, 631]
    assert pierces(w+[p[646]], tests(h+[(241, 392, 633)], [row]))
    print('239 control and restored 241 crossing', row)


def replay(patch, placed, bits):
    control(placed)
    p, f = placed
    core = f[:847]
    assert {r for r in core if PAIR.intersection(r)} == {
        (125, 239, 592), (125, 240, 593), (125, 592, 593)}
    assert (125, 126, 240) in core
    assert {i for i, j, k in f[1232:]} == set(range(232, 379))-dense.OPEN
    early, late = DATA['early'], DATA['late']
    assert all(592 not in r for r in early)
    tests(core, early+late)
    assert all(max(r) < 617 for r in early+late)

    def send(t, groups):
        # Fit the older fixed labels and the selected outer sites into
        # 0..616. The new fan takes 617..619. Free old sites are erased.
        used = {i for group in groups for row in group for i in row}
        outer = sorted(i for i in used if 617 <= i < 1500)
        assert len(outer) < 20 and used.isdisjoint(range(len(outer)))
        assert max(used) <= 1502
        ids = {i: j for j, i in enumerate(outer)}
        ids.update({1500+i: 617+i for i in range(3)})
        # Apart from the explicitly declared circle and sphere centers
        # the native test reads only the labels of the contact rows.
        anchors = {1: {125, 126, 239, 240}, 0: {125, 126, 239, 240}, 239: {124, 125, 126, 239, 240, 391},
                   240: {125, 126, 240, 600}, 234: {109, 115, 234, 386, 590}}[t]
        frozen = anchors | ((used & set(range(617)))-PAIR)
        assert frozen.isdisjoint(range(len(outer)))
        assert frozen.isdisjoint(MOVED)
        print('test', t, 'old fixed', len(frozen), 'outer fixed', outer, flush=True)
        w = [v if i in frozen else p[125] for i, v in enumerate(p[:617])]
        for j, i in enumerate(outer):
            w[j] = p[i]
        packed = [[[ids.get(i, i) for i in r] for r in rows] for rows in groups]
        run([exe], [[bits, t]]+crossing.coordinates(w, bits), packed)
        return frozen

    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'trade'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        # No outer coordinates. Bound the turn in the displayed
        # placement separately from the necessary turn for 240.
        send(1, [early, late])
        u, b, c = (sub(p[i], p[125]) for i in (240, 126, 593))
        h = dot(sub(b, scale(u, rat(1, 2))), c)
        assert h.lo > 0
        x = dot(cross(u, b), c)*(rat(3, 4)+h).inv()
        assert 116*Q < 1000*x.lo <= 1000*x.hi < 117*Q
        assert 3*(1000**2+116*920)**2*100**2 > 135**2*(1000**2+117**2)*(1000**2+990**2)
        projected = []
        for face in [(235, 658, 1004), (236, 685, 1005)]:
            assert face in f[1232:]
            row = [125, 592, *face]
            tests(core+[face], [row])
            restored = p.copy()
            for i in PAIR:
                restored[i] = patch[0][i]
            assert pierces(restored, tests(core+[face], [row]))
            print('retaining only', face, flush=True)
            projected.append(send(0, [early, late+[row]]))

        for t, i, j, l, r, keep in [
                (240, 593, 600, 125, 126, []),
                (239, 592, 391, 125, 124, [(241, 392, 646)]),
                (234, 386, 590, 109, 115, [v for v in f[847:] if v[0] in (233, 235)])]:
            assert all(v in f for v in keep)
            assert {tuple(sorted(v)) for v in [(t, i, l), (t, j, r), (t, l, r)]} <= set(core)
            rows = DATA[str(t)]
            if t == 234:
                assert all(PAIR.isdisjoint(v) for v in rows)
            if t == 240:
                assert all(592 not in v for v in rows)
            fan = [(t, i, 1500), (t, j, 1501), (t, 1500, 1502), (t, 1501, 1502)]
            tests(core+keep+fan, rows)
            required = send(t, [early, late, rows] if t == 239 else [rows])
            if t != 234:
                print(t, 'fixed old union', len(required.union(*projected)), flush=True)
    group, used = exclude(placed, '334')
    assert PAIR.isdisjoint(used) and PAIR.isdisjoint(group)
    print('334 retained centers', sorted(group))


def verify(patch, bits, chain=False):
    replay(patch, dense.verify(patch, bits, chain), bits)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
