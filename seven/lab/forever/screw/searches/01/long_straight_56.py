"""Check the exact product structure of the remaining seven-center candidates."""

from itertools import product

from long_straight_turn240 import (apply, update, reduce_sets, six, together,
                                   complete, repair, start)


PAIRS = ((552, 553), (588, 589), (590, 591), (592, 593))
QUARTETS = (
    (344, 407, 568, 569), (346, 405, 566, 567), (464, 465, 568, 569),
    (530, 531, 550, 551), (530, 531, 566, 567),
    (532, 533, 550, 551), (532, 533, 566, 567), (532, 533, 568, 569),
    (534, 535, 550, 551), (534, 535, 566, 567),
    (345, 566, 567, 569), (566, 567, 568, 569),
    (345, 566, 568, 569), (550, 551, 568, 569))


def factor(found):
    expected = {tuple(sorted(a+b)) for a, b in product(PAIRS, QUARTETS)}
    actual = {tuple(sorted(s)) for s in found}
    assert len(found) == len(actual) == 56 and actual == expected
    assert all({551, 566, 569}.intersection(s) for s in actual)
    print("candidate pairs, quartets, sets", len(PAIRS), len(QUARTETS), len(actual))
    return actual


def run(q, g, *, details=False):
    candidates = reduce_sets(q, g, six(q, g))
    result, stronger = apply(q, g, update(q, g, candidates, details=True), details=True)
    factor(result[1])
    return (result, stronger) if details else result


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run(*together(*complete(*repair(*start()))))
