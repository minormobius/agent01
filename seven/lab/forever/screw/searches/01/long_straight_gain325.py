"""Close 583 with a sharp two-position change. Transfer two more fans between disks."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_gain324 as prev
import long_straight_price569 as price
from long_straight_restore344 import fit, free, gain, tri
from long_straight_twotips313 import inner
from check import add, rat, scale, sub

ROWS = [['B', 340, 583, 181, 668, 1, -84339282],
        ['S', 340, 668, 691, 1],
        ['D', 583, 668, 340, 671, 1, -76325055, -1]]
TESTS = json.loads(Path(__file__).with_suffix('.json').read_text())
PATCHES = [
    (506, {622, 655, 878}, {253, 396, 490, 506}),
    (529, {680, 719, 760, 775, 912, 950, 978},
     {321, 324, 325, 514, 515, 516, 517, 518, 528, 529, 602}),
]


def grow(i, base):
    q, h = base
    p, f = gain.ring.refit(base, ROWS, {583}, point=fit.box_point)
    v, g = gain.ring.refit(base, ROWS, {583})
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for x, y in zip(p, v, strict=True)
                          for a, b in zip(x, y, strict=True))
    changed = {j for j in range(len(q)) if p[j] is not q[j]}
    assert changed == {668, inner(h, 340, 668, 691)}
    assert all(fit.five.norm2(sub(p[j], q[j])).lo > 0 for j in changed)
    assert f[:-3] == h and gain.centers(f) == gain.centers(h) | {583}
    assert (len(p), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1507, 3568, 2062, 325), (1497, 3543, 2047, 320)][i]
    assert gain.ring.patch.local.audit(p, f) == [
        (33860, 49974, 58, 0), (33225, 49219, 58, 1)][i]
    return p, f


def pins(q, h):
    # If a tip changes with its neighboring interior fixed, the
    # second root is given by the sum of the roots minus the first.
    for t, j, k, row in [
            (312, 533, 621, (93, 205, 312, 533, 621)),
            (312, 415, 631, (205, 206, 312, 415, 631)),
            (339, 582, 670, (182, 409, 339, 582, 670)),
            (340, 583, 668, (340, 668, 180, 470, 471))]:
        (w,) = [b for a, m, b in h[1232:] if (a, m) == (t, k)]
        assert (t, j, k) in h[847:1232]
        o, a, b = q[t], q[j], q[w]
        d = rat(2)-rat(1, 2)*fit.five.norm2(sub(a, b))
        assert d.lo > 0 and d.hi < rat(2).lo
        v = q.copy()
        v[k] = add(o, sub(scale(add(sub(a, o), sub(b, o)), d.inv()), sub(q[k], o)))
        assert fit.five.pierces(v, tri.tests(h[:847]+[(t, j, k)], [row]))
    # The interior at 312 cannot switch branches when both tips stay.
    n = len(q)
    minus = fit.five.roots(q, 312, 621, 631)[-1]
    assert fit.five.pierces(q+[minus], tri.tests(
        h[:847]+[(312, 621, n)], [(50, 64, 312, 621, n)]))


def request(q, h, bits):
    labels = [668, 621, 631, 670, inner(h, 312, 621, 631)]
    old = [r for r in h[:847] if max(r) < 590]
    assert (181, 582, 583) in old and (582, 583, 671) in h[847:1232]
    extra = [(340, 583, 590), (312, 533, 591), (312, 415, 592), (339, 582, 593),
             (312, 591, 594), (312, 592, 594)]
    for r in extra:
        assert tuple(labels[j-590] if j >= 590 else j for j in r) in h
    # In the two-circle code use 617 for the first interior of 583,
    # 618 for the free tip 671 and 619 for the second interior.
    fan = [(583, 590, 617), (582, 583, 618), (583, 617, 619), (583, 618, 619)]
    v = q[:590]+[q[j] for j in labels]+[q[0]]*22
    lines = [[bits, 583, 590, 340, 583, 582, 181]]+free.crossing.coordinates(v, bits)
    for group, stage in zip(TESTS, [fan[:1], fan[1:2], fan], strict=True):
        tri.tests(old+extra+stage, group)
        lines.extend([[len(group)], *group])
    return ''.join(' '.join(map(str, r))+'\n' for r in lines)


def lower(before, after, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'two'
        tri.compile_cover(Path(price.__file__).with_suffix('.cpp'), exe, bits)
        for i, (base, control) in enumerate(zip(before, after, strict=True)):
            pins(*base)
            result = subprocess.run([exe], input=request(*base, bits), text=True,
                                    capture_output=True, check=True)
            check = subprocess.run([exe], input=request(*control, bits), text=True,
                                   capture_output=True)
            assert check.returncode == 1 and not check.stderr
            print('disk, grid, visits, control', i, bits, int(result.stdout), 'escaped')


def roles(h):
    names = {i: (i,) for i in range(1002)}
    for t, k, i in h[1232:]:
        if k < 1002:
            key = (t, k if t >= 379 else 0)
            assert names.setdefault(i, key) == key
    assert len(names) == len(set(names.values())) and set(names) == set().union(*h)
    return names


def transfer(pair, selected):
    (p, g), (q, h) = pair
    source = roles(g)
    dest = {role: j for j, role in roles(h).items()}
    v, f = q.copy(), h.copy()
    used = set()
    for target, tips, centers in PATCHES:
        if target not in selected:
            continue
        assert centers <= gain.centers(g) and centers-gain.centers(h) == {target}

        def patch(faces):
            return [r for r in faces[847:1232] if r[2] in tips]+[
                r for r in faces[1232:] if r[0] in centers]

        rows = patch(g)
        moved = tips | {j for r in rows for j in r if j >= 1002}
        fringe = set().union(*rows)-moved
        assert used.isdisjoint(moved | fringe)
        used.update(moved | fringe)
        # Shared objects in the same run, including every tip on the seam.
        assert all(j < 1002 and p[j] is q[j] for j in fringe)
        changed = set()
        for i in sorted(moved):
            key = source[i]
            if key not in dest:
                assert key[0] == target and len(key) == 2
                dest[key] = len(v)
                v.append(p[i])
            else:
                j = dest[key]
                assert j >= 617 and fit.five.norm2(sub(p[i], v[j])).lo > 0
                changed.add(j)
                v[j] = p[i]
        assert len(changed) == (8 if target == 506 else 24)
        assert {r for r in h if not changed.isdisjoint(r)} == set(patch(h))
        f += [tuple(dest[source[j]] for j in r) for r in rows if r[0] == target and r[1] >= 617
              and max(r) >= 1002]
        assert {tuple(sorted(dest[source[j]] for j in r)) for r in rows} == {
            tuple(sorted(r)) for r in patch(f)}
        print('added, changes, fringe', target, len(changed), sorted(fringe), flush=True)
    assert all(v[j] is q[j] for j in range(617)) and f[:len(h)] == h
    assert gain.centers(f) == gain.centers(h) | selected
    assert {j for j, k in tri.identify6(v, f).items() if k == 7} == set(range(232)) | gain.centers(f)
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    refs = gain.run()
    before = [prev.verify(i, b, True) for i, b in enumerate(refs)]
    after = [grow(i, b) for i, b in enumerate(before)]
    lower(before, after, 44 if '--fine' in sys.argv else 40)
    for pair in (refs, after):
        for selected in ({506}, {529}, {506, 529}):
            v, f = transfer(pair, selected)
            print(gain.ring.patch.local.audit(v, f), flush=True)
