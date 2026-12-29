"""Check intersections of three closed slice masks by enumerating all grid points."""

from collections import Counter
from itertools import product
from random import Random

from star_strip import CUTS, chain_box, joint


def points(mask, cuts, rank):
    # The low bit is the slice farthest from zero.
    return {
        x + 64 * rank
        for j in range(len(cuts) - 1)
        if mask >> (len(cuts) - 2 - j) & 1
        for x in range(cuts[j], cuts[j + 1] + 1)
    }


def check():
    scale = 10**12 // 256
    rng = Random(536)
    for mixed in (False, True):
        counts = Counter()
        for d, i, j, k in product(range(8), range(16), range(8), range(8)):
            if mixed:
                a, b, c = (
                    rng.randrange(1, 65536),
                    rng.randrange(1, 256),
                    rng.randrange(1, 256),
                )
            else:
                a, b, c = 1 << i, 1 << j, 1 << k
            rank = 3 - d if d < 4 else d - 4
            common = (
                points(a, range(0, 65, 4), rank)
                & points(b, CUTS[rank], rank)
                & points(c, CUTS[rank], rank)
            )
            xs = [(-1 if d < 4 else 1) * scale * v for v in common]
            line = joint([d] * 7, [a] * 7, [b] * 7, [c] * 7)
            if line is None:
                assert not xs
            else:
                assert list(map(int, line.split())) == [min(xs), max(xs)] * 7
            counts[min(len(common), 2)] += 1
        assert sum(counts.values()) == 8192
        name = "Mixed masks" if mixed else "Single bits"
        print(
            f"{name} gave {counts[0]} empty, {counts[1]} singleton and {counts[2]} wider hulls."
        )


def check_forced():
    """Exercise exact and almost forced differences across every edge."""
    q = 10**12

    def line(bounds):
        return " ".join(str(v) for pair in bounds for v in pair)

    count = 0
    for i, direction, slack in product(range(7), (-1, 1), (0, 1, 10**5)):
        j = (i + direction) % 7
        bounds = [(-q, q)] * 7
        bounds[i] = (q // 2 - slack, 3 * q // 4)
        bounds[j] = (-3 * q // 4, -q // 2)
        original = line(bounds)
        if slack == 0:
            bounds[i] = (q // 2,) * 2
            bounds[j] = (-q // 2,) * 2
        for code in (
            22,
            23,
            30,
            31,
            36,
            37,
            *range(42, 47),
            *range(50, 55),
            *range(58, 63),
        ):
            expected = original if code in (22, 30, 36, 42, 50, 58) else line(bounds)
            assert chain_box(code, original) == expected
            count += 1
    print(f"Checked {count} forced-height and near-equality cases.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
    check_forced()
