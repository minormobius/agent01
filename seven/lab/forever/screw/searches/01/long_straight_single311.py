"""What one old change could still do, with every sixth-ring position free."""

from itertools import combinations
from pathlib import Path
import json
import sys
import tempfile

import long_straight_free311 as free
from long_straight_growth145 import five, tri
from check import cross, dot, sub

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
LEFT = {383: {439}, 429: {558}, 484: {452, 484}}
OVERLAPS = {439: 22, 558: 74, 452: 53, 484: 13}
REPEAT = {(387, 479), (504, 490), (525, 558), (568, 535), (571, 492)}


def solve(index, base, items, bits, exe):
    q, h = base
    old = h[:847]
    es = tri.edges(old)

    def neighbors(i):
        return sorted({j for e in es if i in e for j in e}-{i})

    def independent(a, b, c, d):
        z = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
        return z.lo > 0 or z.hi < 0

    sites = set.union(*(free.support(item) for item in items))
    pinned = {i for i in sites if any(independent(*s) for s in combinations(neighbors(i), 4))}
    for kind, i, anchors, row in DATA['mirror'][index]:
        assert kind == 'mirror' and i in sites-pinned and i in row
        w = tri.reflected(q, i, anchors, es)
        assert five.pierces(w, tri.tests(old, [row]))
        pinned.add(i)
    print('involved old labels, pinned by other labels', len(sites), len(pinned))

    repeat, left = set(), {}
    for item in items:
        t = item[0][0]
        for i in sorted(free.support(item)-pinned):
            # All other old positions are fixed in this case. These three
            # neighbors force a unique alternative if i really changes.
            w = tri.reflected(q, i, neighbors(i), es)
            if (t, i) in REPEAT:
                x, rows = DATA['new387'] if t == 387 else item[:2]
                assert x[0] == t
                counts = free.visit((w, h), x, rows, bits, exe)
                assert counts is not None
                print('rejected after reflection', t, i, counts)
                repeat.add((t, i))
            else:
                assert five.norm2(five.sub(q[i], w[i])).lo > 0
                assert tri.check_pairs(w, old, {i}) == (1691, OVERLAPS[i])
                left.setdefault(t, set()).add(i)
    assert repeat == REPEAT and left == LEFT
    print('at least two old changes for', sorted(item[0][0] for item in items if item[0][0] not in left))
    print('one-change candidates only', left)


def attain(base, items):
    # The original three no-change proofs already have disjoint supports.
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    scopes = {z[0][0]: free.support(z) for z in items if z[0][0] in LEFT}
    assert scopes.keys() == LEFT.keys()
    assert all(a.isdisjoint(b) for a, b in combinations(scopes.values(), 2))
    for changed in [(439,), (558,), (452,), (484,), (439, 558, 452), (439, 558, 484)]:
        p, g = q[:617], old.copy()
        for i in changed:
            anchors = sorted({j for e in es if i in e for j in e}-{i})
            assert set(changed).isdisjoint(anchors)
            p = tri.reflected(p, i, anchors, es)
            assert five.norm2(five.sub(p[i], q[i])).lo > 0

        done = set()
        for i in changed:
            t, j, k, c, d, a, e, b, f, x, sign = DATA['attain'][str(i)]
            assert i in LEFT[t] and t not in done and sign in (-1, 1)
            assert {r for r in old if t in r} == {tuple(sorted((t, u, c))) for u in (j, k)}
            done.add(t)
            r = len(p)
            p.append(five.point(p, t, j, c, d, a))
            p.append(five.point(p, t, k, c, e, b))
            p.append(five.point(p, t, r, j, f, x))
            p.append(five.roots(p, t, r+2, r+1)[sign])
            fan = [(t, j, r), (t, k, r+1), (t, r, r+2), (t, r+2, r+3), (t, r+1, r+3)]
            g.extend(tuple(sorted(face)) for face in fan)

        assert len(changed) == 1 or done == set(LEFT)
        counts = tri.identify6(p, g)
        assert {i for i, n in counts.items() if n == 7} == set(range(232)) | done
        tested = tri.check_pairs(p, g, set(changed) | set(range(617, len(p))))
        if len(changed) == 3:
            assert tested == (17871, 515 if changed[-1] == 452 else 396)
        print('attained', sorted(done), 'by reflecting', changed)


def verify(bases, bits):
    free.verify(bases, bits)
    data = json.loads(free.HERE.with_suffix('.json').read_text())
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        tri.compile_cover(free.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(bases):
            items = data['common']+data['extra'][i]
            solve(i, base, items, bits, exe)
            attain(base, items)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(free.sheets(), 44 if '--fine' in sys.argv else 40)
