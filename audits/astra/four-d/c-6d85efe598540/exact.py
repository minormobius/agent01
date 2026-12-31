"""One-period lower and upper lines in the peak height, all arithmetic rational."""

from fractions import Fraction as F


def height(maps, caps, word):
    """State preceding a step >= both lines applied to following state.
    caps[bit] bounds the *following* state. Height variable is common to all steps.
    Each map has pairs (slope,intercept,height coefficient) with positive slopes.
    """
    bound = None

    def update(num, den):
        nonlocal bound
        if den == 0:
            assert num >= 0
        else:
            assert den > 0
            value = num / den
            if bound is None or value < bound:
                bound = value

    for i in range(len(word)):
        low = []
        upper = [caps[word[i - 1]]]
        all_rows = [(F(1), F(0), F(0))]
        for bit in word[i:] + word[:i]:
            all_rows = [
                (r * a, v + r * b, m + r * d) for r, v, m in all_rows for a, b, d in maps[bit]
            ]
        for r, v, m in all_rows:
            if r == 1:
                update(-v, m)
            else:
                item = (v / (1 - r), m / (1 - r))
                if r < 1:
                    low.append(item)
                else:
                    upper.append(item)
        assert low
        for v, m in low:
            for u, d in upper:
                update(u - v, m - d)
    return bound
