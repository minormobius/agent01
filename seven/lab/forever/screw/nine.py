"""Finite checks in nine.md. A site is (ring, position). No floating point."""

from itertools import product

from placement import Collar

LAST = 8
A, B, C, D = (7, 17), (18, 30), (31, 40), (41, 51)
LEFT, RIGHT = range(43, 46), range(48, 51)


def implications(c, pins, absent, bounds=D):
    """For each selected vertex, every listed set needs an active member."""
    extra = {}
    for i, side in absent:
        # Deny a specified pin at a particular position in its own group.
        extra[2, i] = [c.children[2, i] + [(2, i + side)]]
    for source, side in pins:
        # Transfer a pin to its repeated star in the requested interval.
        i, = [k for k in range(bounds[0], bounds[1] + 1) if (k - source) % 15 == 0]
        q = c.children[2, i]
        assert len(q) == 3 and side in (-1, 1)
        arc = [(2, i + side)] + (q[::-1] if side == 1 else q)
        adjacent = [c.parents[2, i][(side + 1) // 2], (2, i - side)]
        # Two consecutive quiet rays in the arc recover its oriented normal.
        extra[2, i] = [[v] + arc[j:j + 2] for v in adjacent for j in range(3)]
        # Flat fan. The middle and the child on the pinned side cannot
        # both have four inactive rays outside their two flat faces.
        mid, end = q[1], q[1 + side]
        beyond = (3, end[1] + side)
        extra[mid] = [c.children[mid] + c.children[end] + [beyond]]
    return extra


def search(c, bounds, windows, cap, *, pins=(), absent=(), required=None,
           deny_fan=(), required_sites=None, faces=False):
    extra = implications(c, pins, absent, bounds)
    for i, side in deny_fan:
        # Negate the sufficient hypothesis of the new angle test (fifth.md).
        # The neighboring private child i-side is forced active by the
        # five-neighbor rule if i is active and all these sites are quiet.
        quiet = ([(2, i + side * j) for j in (1, 2, 3)] +
                 c.children[2, i] + c.children[2, i - side])
        extra.setdefault((2, i), []).append(quiet)
    seen, passed, cache = set(), set(), {}

    def inside(x):
        return 2 <= x[0] <= LAST and bounds[0] <= c.projection[x] <= bounds[1]

    def clauses(x):
        if x not in cache:
            d, i = x
            parents, children = c.parents[x], c.children[x]
            link = parents + [(d, i + 1)] + children[::-1] + [(d, i - 1)]
            assert len(link) == len(set(link)) == 7
            rows = [(link * 2)[j:j + 5] for j in range(7)]
            if len(parents) == 1:
                rows.append(parents + children)
            if faces:
                # Complements of maximal independent sets in the seven-cycle.
                rows.extend([link[(j + step) % 7] for step in (1, 3, 5, 6)]
                            for j in range(7))
            rows.extend(extra.get(x, ()))
            tests = []
            for row in rows:
                # First rim fixed. Everything else outside the box may move.
                if any(v in c.on or (v[0] >= 2 and not inside(v)) for v in row):
                    continue
                tests.append(frozenset(v for v in row if inside(v)))
            cache[x] = sorted(tests, key=len)
        return cache[x]

    def visit(selected):
        if selected in seen:
            return
        seen.add(selected)
        need = None
        for x in sorted(selected):
            for row in clauses(x):
                if row.isdisjoint(selected):
                    if len(selected) == cap or not row:
                        return
                    if need is None or len(row) < len(need):
                        need = row
                    break
        if need is None:
            passed.add(selected)
        else:
            for v in need:
                visit(selected | {v})

    for seed in product(*windows):
        start = frozenset((2, i) for i in seed)
        assert all(map(inside, start))
        visit(start)
    # Stop only at a failing budget or a passing subset. In the latter
    # case the asserted result must already exhaust the entire budget.
    expected = set()
    if required is not None:
        assert len(required) == cap
        expected.add(frozenset((2, i) for i in required))
    if required_sites is not None:
        assert required is None and len(required_sites) == cap
        expected.add(frozenset(required_sites))
    assert passed == expected, (bounds, windows, cap, len(passed))
    print(bounds, 'cap', cap, 'tested', len(seen), 'passing', len(passed))
    return len(seen)


def check():
    c = Collar('110111101', '110110110', last_ring=LAST)

    def end(i):
        return c.window(('E', i), ('E', i))

    a, b, e = [end(4)], [end(8), end(1)], [end(5)]
    d = [c.window(('W', 7), ('W', 0))]
    assert [list(r) for r in a + b + e + d] == [
        list(range(i, i + width)) for i, width in [(10, 4), (20, 4), (25, 4), (35, 4), (43, 8)]]
    assert list(range(A[0], A[0] + 45)) == [
        i for lo, hi in (A, B, C, D) for i in range(lo, hi + 1)]
    assert c.children[1, c.rim.index(('W', 7))] == [(2, i) for i in LEFT]
    assert c.children[1, c.rim.index(('W', 0)) + 18] == [(2, i) for i in RIGHT]

    alpha, beta, gamma, delta = (13, -1), (15, 1), (33, -1), (35, 1)
    n = search(c, B, b, 6, required=[18, 19, 20, 28, 29, 30])
    for bounds, windows, outer, inner, start in [
        (A, a, alpha, beta, 13), (C, e, delta, gamma, 31)
    ]:
        n += search(c, bounds, windows, 2)
        n += search(c, bounds, windows, 5, absent=[outer])
        n += search(c, bounds, windows, 5, absent=[inner], required=list(range(start, start + 5)))
    n += search(c, D, d, 2)
    for side, outer, inner in [(LEFT, alpha, beta), (RIGHT, delta, gamma)]:
        n += search(c, D, [side], 3, pins=[outer])
        n += search(c, D, [side], 6, pins=[outer, inner])
    n += search(c, D, [LEFT, RIGHT], 8, pins=[alpha, beta, gamma, delta])
    n += search(c, D, d, 4, pins=[alpha, delta], required=[45, 46, 47, 48])
    print(n, 'subsets in 14 checks')

    # 6 in the first two coordinates means 6 or more.
    for x, y in product(range(3, 7), repeat=2):
        z = 3
        if min(x, y) <= 5:
            z = 4
        if min(x, y) <= 4:
            z = 7
        if max(x, y) <= 4:
            z = 9
        assert x + 6 + y + z >= 20
        if x + 6 + y + z == 20:
            assert (x, y, z) == (5, 5, 4)
    print('At least 20 further sites. At equality the costs are 5, 6, 5, 4.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check()
