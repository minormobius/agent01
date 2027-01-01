"""Restore six old sites. The other five would contradict the four-star bound."""

from functools import lru_cache
import json
from pathlib import Path
from long_straight_eleven import exclude_small, verify, implies, edges
from long_straight_paths import ray, add, sub, scale, rat, norm2, Q, blocked, complement
from long_straight_force305 import tests
from long_straight_turn588 import force588
from long_straight_turn592 import force592
from long_straight_turn593 import force593


def split(old, f, candidates, previous, six, extra):
    es = edges(f)
    pins = {i: implies(old, f, es, i, [anchors, row]) for i, anchors, row in [
        (175, [60, 171, 176], [175, 176, 49, 60, 61]),
        (176, [60, 175, 177], [566, 567, 60, 175, 176]),
        (204, [93, 203, 205], [206, 312, 93, 203, 204]),
        (205, [93, 204, 206], [203, 204, 93, 205, 206])]}
    assert len(candidates) == len(set(map(tuple, candidates))) == 73200
    left, right = set(), set()
    count = 0
    for labels in candidates:
        s = frozenset(labels)
        a, b = s & previous, s & six
        assert len(s) == 11 and len(a) == 5 and len(b) == 6 and a.isdisjoint(b)
        if any(s.isdisjoint(row) for row in extra):
            continue
        if any(i in s and s.isdisjoint(row) for i, row in pins.items()):
            continue
        left.add(a)
        right.add(b)
        count += 1
    print('surviving supports, left and right', count, len(left), len(right))
    assert count == len(left)*len(right) == 36040 and len(left) == 53
    return left, set().union(*right)


def outside(x, tri, radius, depth=0):
    # On this equilateral triangle squared distance to x is bounded below
    # by the smallest vertex value minus (side length)^2 / 3.
    d = [norm2(sub(v, x)) for v in tri]
    if 3*4**depth*(min(z.lo for z in d)-radius**2*Q) > Q:
        return True
    if depth == 6 or min(z.hi for z in d) <= radius**2*Q:
        return False
    a, b, c = tri
    l, m, n = [scale(add(i, j), rat(1, 2)) for i, j in ((a, b), (b, c), (c, a))]
    return all(outside(x, child, radius, depth+1)
               for child in [(a, l, n), (b, m, l), (c, n, m), (l, m, n)])


def moving344(old, f, moved, restored):
    edge = (176, 177, 344)
    assert edge in f and 344 in moved and moved.isdisjoint(edge[:2])
    rows = [[60, 61, 176, 177, 617], [61, 173, 176, 177, 617],
            [175, 345, 176, 177, 617], [176, 617, 59, 178, 179],
            [176, 617, 177, 178, 343], [176, 617, 178, 343, 465],
            [177, 617, 60, 171, 175], [177, 617, 60, 175, 176]]
    fixed = [tri for tri in f if moved.isdisjoint(tri)]
    tests(fixed+[(176, 177, 617)], rows)
    keep = [[1, -1, 0, 266], [1, 1, 0, 6], [1, 1, 728, 731]]
    # d=1,z=0 cannot occur here because 344 changed.
    print('344 complement', blocked(old, edge, rows, complement(keep), tip=617))

    def cover(sign, a, b, depth=0):
        x = add(old[176], ray(old, edge, (1, sign, a, b)))
        if all(outside(x, tri, 1) for tri in restored.values()):
            return 1
        assert depth < 14
        c = (a+b)//2
        return cover(sign, a, c, depth+1)+cover(sign, c, b, depth+1)

    assert Q % 1000 == 0
    print('344 retained arcs', [cover(s, l*(Q//1000), h*(Q//1000)) for _, s, l, h in keep])


def splice(old, f, left, reset):
    stars = {291, 311, 344, 345}
    es = edges(f)
    near = {i: {a if b == i else b for a, b in es if i in (a, b)} for i in stars}
    # Restoring B preserves all edges and does not move any old anchor
    # of the four retained stars. Check even the union of all right sides.
    possible = set().union(*left)
    assert reset.isdisjoint(possible | stars | set.union(*near.values()))
    assert all(reset.isdisjoint(t) or possible.isdisjoint(t) for t in f)
    restored = {t: [old[i] for i in t] for t in f if not reset.isdisjoint(t)}

    @lru_cache(None)
    def far(i, t, r):
        return outside(old[i], restored[t], r)

    # Every affected old face has a fixed vertex. A different fixed vertex
    # may separate it from each restored triangle.
    pieces = {(t, tuple(i for i in t if i not in s)) for s in left for t in f if not s.isdisjoint(t)}
    for t, anchors in pieces:
        for u in restored:
            assert any(far(i, u, 1) for i in anchors), (t, anchors, u)
    print('old face patterns and restored triangles', len(pieces), len(restored))
    for i in sorted(stars):
        if any(i not in s for s in left):
            assert all(far(i, u, 1) for u in restored)
        moved = [s for s in left if i in s]
        if not moved:
            continue
        if i == 344:
            moving344(old, f, reset.union(*moved), restored)
            continue
        for s in moved:
            for u in restored:
                assert any(far(j, u, 2) for j in near[i]-s), (i, s, u)
    print('restoration possible on every support. Apply squeeze407 to the five changes.')


def snapshot():
    data = json.loads(Path(__file__).with_suffix('.json').read_text())
    left, reset = {frozenset(row) for row in data['left']}, set(data['reset'])
    assert len(left) == 53 and len(reset) == 48 and all(len(s) == 5 for s in left)
    return left, reset


def twelve(base, scopes, pins, previous, six):
    old, f = base[0][:617], base[1][:847]
    candidates = []
    nodes = exclude_small(scopes, pins, 11, supports=candidates)
    print('budget eleven nodes and supports', nodes, len(candidates))
    extra = [test(*base) for test in (force588, force592, force593)]
    groups = split(old, f, candidates, previous, six, extra)
    assert groups == snapshot()
    splice(old, f, *groups)


if __name__ == '__main__':
    import argparse
    if not __debug__:
        raise RuntimeError('Run without -O')
    parser = argparse.ArgumentParser()
    parser.add_argument('--fine', action='store_true')
    parser.add_argument('--restoration-only', action='store_true',
                        help='test the geometric step on the saved projection only')
    args = parser.parse_args()
    if args.restoration_only:
        from long_straight_all147 import together, complete, repair, start
        q, g = together(*complete(*repair(*start())))
        print('Using the saved projection. This skips the eleven-edit enumeration.')
        splice(q[:617], g[:847], *snapshot())
    else:
        twelve(*verify(args.fine, False))
