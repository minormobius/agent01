"""Additional discrete checks for fifth.md. Run nine.py as well."""

from itertools import product

from nine import A, B, C, D, LAST, Collar, search


def verify():
    c = Collar('110111101', '110110110', last_ring=LAST)

    def end(i):
        return c.window(('E', i), ('E', i))

    a, b, e = [end(4)], [end(8), end(1)], [end(5)]
    d = [c.window(('W', 7), ('W', 0))]
    left, right = range(43, 45), range(49, 51)
    alpha, delta = (13, -1), (35, 1)
    n = search(c, A, a, 5, deny_fan=[alpha])
    n += search(c, C, e, 5, deny_fan=[delta])
    # B's two quiet fans repeat onto the very same stars in D.
    for pin in [(28, -1), (20, 1)]:
        n += search(c, B, b, 6, deny_fan=[pin])

    n += search(c, D, [left], 5, pins=[alpha])
    n += search(c, D, [right], 5, pins=[delta])
    n += search(c, D, [left, right], 10, pins=[alpha, delta])

    # If D has just three active sites its leftmost projected column is
    # empty. Include this column in the adjacent C test. Site 50 repeats
    # onto site 35 with the preceding lateral neighbor inactive.
    triple = [(2, 50), (2, 51), (3, 135)]
    n += search(c, D, d, 3, required_sites=triple)
    assert all(c.projection[q] > 41 for q in triple)
    assert set(c.children[2, 50]).isdisjoint(triple)
    assert all(D[0] <= c.projection[q] <= D[1] for q in c.children[2, 50])
    n += search(c, (31, 41), e, 6, pins=[(50, -1)])
    print(n, 'subsets in nine additional checks')

    # Clip A at six and B,C at seven (the last value includes all larger
    # costs). Use the previous lower bounds on A,B,C,D from nine.py.
    for x, y, z in product(range(3, 7), range(6, 8), range(3, 8)):
        cost = 3
        if z <= 6:
            cost = 4
        if min(x, z) <= 5:
            cost = max(cost, 6)
        if min(x, z) <= 4:
            cost = max(cost, 7)
        if y == 6 or max(x, z) <= 5:
            cost = 11
        assert x + y + z + cost >= 23
    print('Nine spine sites, thirteen first-rim tips, at least 23 further sites.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    verify()
