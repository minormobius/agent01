"""A low-chord star for which either sign at a flat fold gives a false opposite."""

from long_straight_sides import (
    certificates, examples, expand, flat_masks, more, needed, read,
)
from long_straight_signed import star, test_star, fold_sign, norm2, sub
from long_straight_sector_check import cell


def verify():
    # The first guide gives p2 = (-1/2, sqrt(3)/2, 0) exactly.
    p = star([(-1, 0, 0), (5, 2, -4), (8, -4, 0), (3, -2, 7)], 1)
    L = tuple(sorted(test_star(p)))
    assert len(L) == 8
    h = tuple(fold_sign(p, i) for i in range(7))
    assert h == (1, 0, -1, -1, -1, -1, -1)
    D = tuple((5, 6) if i == 1 else cell(norm2(sub(p[i-1], p[(i+1) % 7])))
              for i in range(7))
    assert D == ((0, 1), (5, 6), (0, 1), (5, 6), (3, 4), (2, 3), (1, 2))
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    can = flat_masks(states)
    for sign, index in [(-1, 8467), (1, 8473)]:
        state = L, (h[0], sign, *h[2:]), D
        assert states[index] == state
        assert can[index] == needed(state) == (1 << 1)
        print("sign, full index, possible and required flat mask", sign, index, can[index])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
