"""The regional proof in odd.md. Standard library only. Also run nine.py and fifth.py."""

from itertools import product

from nine import A, B, C, D, LAST, Collar, search


def check():
    c = Collar('110111101', '110110110', last_ring=LAST)
    n = 0

    def test(region, windows, cap, **kwargs):
        nonlocal n
        n += search(c, region, windows, cap, faces=True, **kwargs)

    # Each possible set of neighbors without an adjacent pair is contained
    # in one of these seven triples, including across the cyclic join.
    for mask in range(128):
        live = {j for j in range(7) if mask >> j & 1}
        pair = any((i + 1) % 7 in live for i in live)
        assert pair == all(any((i + j) % 7 in live for j in (1, 3, 5, 6)) for i in range(7))

    for i, lo in [(4, 10), (6, 15), (8, 20), (1, 25), (5, 35), (0, 45)]:
        k = next(k for k, t in enumerate(c.rim) if t == ('E', i)
                 and c.children[1, k][0] == (2, lo))
        assert (1, k) in c.on
        if i in (4, 1, 8, 5):
            assert (1, k + (1 if i in (8, 5) else -1)) not in c.on
        assert c.children[1, k] == [(2, j) for j in range(lo, lo + 4)]

    alpha, beta, gamma, delta = (13, -1), (15, 1), (33, -1), (35, 1)
    left, right = range(43, 45), range(49, 51)
    test(D, [range(43, 51)], 4, required=[45, 46, 47, 48])
    test(D, [left], 7, pins=[alpha, beta])
    test(D, [right], 7, pins=[gamma, delta])
    test(D, [left, right], 11, pins=[alpha, delta])
    test(D, [left, right], 13, pins=[alpha, beta, gamma, delta])

    test(A, [range(10, 14)], 3, required=[13, 14, 15])
    test(A, [range(10, 12)], 6, deny_fan=[alpha])
    test(C, [range(37, 39)], 6, deny_fan=[delta])
    test(A, [range(10, 12), range(15, 18)], 7, deny_fan=[alpha])

    # The exceptions at cost 7 and 8 are listed to use the exact boundary.
    l, r = (28, -1), (20, 1)
    low, high = range(20, 24), range(25, 29)
    middle = [(2, j) for j in (23, 24, 25)] + [(3, j) for j in range(62, 66)]
    for source in (l, r):
        test(B, [low, high], 7, deny_fan=[source], required_sites=middle)
    test(B, [range(20, 23), high], 8, deny_fan=[r],
         required_sites=[(2, j) for j in (18, 19, 20, 28, 29, 30)] + [(3, 48), (3, 49)])
    test(B, [low, range(26, 29)], 8, deny_fan=[l])
    test(B, [range(20, 23), range(26, 29)], 9, deny_fan=[l, r])
    assert c.projection[3, 47] == 17 and c.parents[3, 48] == [(2, 18)]
    assert [c.projection[q] for q in c.children[3, 48]] == [17, 18, 18, 18]
    assert all(18 <= c.projection[q] <= 30 for i in (28, 29) for q in c.children[2, i])
    print(n, 'subsets in fourteen tests')
    arithmetic()


def arithmetic():
    # L,R mean that a source row actually fires, even if the corresponding
    # window also contains an active site for another reason.
    for a, b, c, d in product(range(3, 13), range(6, 16), range(3, 13), range(4, 14)):
        if a + b + c + d >= 26:
            continue
        for left, right in product([False, True], repeat=2):
            if not left and (a <= 5 or b == 6):
                continue
            if not right and (c <= 5 or b == 6):
                continue
            if left and right:
                if d < (14 if max(a, c) <= 4 else 12):
                    continue
            elif left or right:
                small, other = (a, c) if left else (c, a)
                if d < (8 if small <= 4 else 6):
                    continue
                if b == 7 and other == 6:
                    continue
                if small <= 5 and b == 7:
                    continue
                if b == 8 and other == 6:
                    if right or (a == 3 or (a == 5 and d == 6)):
                        continue
            else:
                if b == 7 and min(a, c) == 6:
                    continue
                if b == 8 and min(a, c) == 6:
                    continue
                if b == 9 and max(a, c) == 6:
                    continue
                if (a, b, c, d) == (7, 7, 7, 4):
                    continue
            raise AssertionError((a, b, c, d, left, right))
    print('At least 26 sites past the first rim. Off-spine fraction at least 39/48.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check()
