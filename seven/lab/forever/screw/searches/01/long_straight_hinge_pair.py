"""A two-star refit and a six-vertex obstruction, using exact inequalities."""

from collections import Counter

from long_straight_diamond import Q, audit, fold_sign, grow, norm2, patch, sub
from long_straight_orbits import letters
from long_straight_sector import certificates, examples, expand, more, read


def fixed():
    p, links = patch()
    del links[4]
    del p[30:]
    u, v, w, d, e, t = (p[i] for i in (5, 4, 7, 6, 24, 3))
    a = [sub(x, u) for x in (v, w, d, e)]
    b = [sub(x, v) for x in (t, w, u)]
    assert (fold_sign(a, 1), fold_sign(a, 2), fold_sign(b, 1)) == (-1, 1, -1)
    assert 9 * norm2(sub(w, e)).lo > 25 * Q
    assert norm2(sub(t, u)).hi < Q
    assert norm2(sub(v, d)).lo > Q
    return p, links


def refit():
    p, links = fixed()
    grow(p, links, 4, [18, 3, 7, 5], [(45, 93, 10), (73, 48, 95)], 1, 100)
    grow(p, links, 5, [30, 4, 7, 6, 24], [(50, 87, 2)], 1, 100)
    r = audit(p, links, 10)
    assert r[4] == ([(0, 2), (0, 3), (0, 5), (2, 4), (2, 5), (2, 6), (3, 6)],
                    [-1, 1, -1, -1, 1, -1, -1])
    assert r[5] == ([(0, 2), (0, 4), (1, 3), (1, 4), (1, 5), (1, 6),
                     (2, 4), (2, 5), (2, 6), (3, 6)],
                    [1, -1, -1, 1, -1, 1, -1])


def obstruction():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    # U starts V,W,D,E. V ends T,W then wraps to U.
    u = [(letters(L)[0], h[0], D[0]) for L, h, D in states
         if (0, 2) in L and h[1:3] == (-1, 1) and D[2][1] > 5]
    v = [(letters(L)[0], h[0], D[0]) for L, h, D in states
         if (0, 5) not in L and h[6] == -1]
    assert len(u) == 92 and len(v) == 9227
    assert Counter((x, s) for x, s, _ in u) == {('a', -1): 7, ('c', -1): 85}
    assert Counter((x, s) for x, s, _ in v) == {
        ('a', 1): 3940, ('c', -1): 3143, ('b', 1): 1160,
        ('c', 1): 903, ('b', -1): 81}
    assert all(hi <= 4 for x, s, (lo, hi) in u if x == 'c')
    assert all(lo >= 4 for y, t, (lo, hi) in v if y == 'b' and t == -1)
    for x, s, (a, b) in set(u):
        for y, t, (c, d) in set(v):
            if s != t or (x == 'a') != (y == 'a') or x == y == 'c':
                continue
            assert max(a, c) >= min(b, d)
    print("low states U, V, compatible pairs", len(u), len(v), 0)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError("Run without -O")
    refit()
    obstruction()
