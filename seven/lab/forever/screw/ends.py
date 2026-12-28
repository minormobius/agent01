"""Check the two-for-one count in ends.md using the site tests of five.md."""

from itertools import product

from five import allowed, cycle, mark


def potential(x):
    return -int(x in {(1, 0, 0, 1), (1, 0, 1, 0), (1, 1, 0, 1), (1, 1, 1, 1)})


def certify():
    sites = [x for x in product(range(2), repeat=4) if not x[0] or x[2] or x[3]]
    count = 0
    for x, y in product(sites, repeat=2):
        if allowed(x, y):
            count += 1
            v, e, _, w = y
            assert e + w + 2 * mark(x, y) - 2 * v >= potential(y) - potential(x)
    assert (len(sites), count) == (14, 58)
    print(len(sites), 'types,', count, 'transitions. Off spine >= 2/3.')


def separated(e_bits, w_bits, windows, expected, minimum):
    """Map first-rim labels to inclusive child intervals, unwrapping a seam."""
    n = len(e_bits)
    assert n % 2 and len(w_bits) == n
    path = [(kind, i % n) for i in range(0, 2 * n, 2) for kind in 'EW']
    active = [int((e_bits if k == 'E' else w_bits)[i]) for k, i in path]
    offsets = [0]
    for k, _ in path:
        offsets.append(offsets[-1] + (3 if k == 'E' else 2))
    period = offsets[-1]
    intervals = []
    for group in windows:
        starts, ends = [], []
        for label, i in group:
            j = path.index((label, i))
            if label == 'E':
                assert active[j] and not (active[j - 1] and active[(j + 1) % len(path)])
                length = 1
            else:
                assert (active * 2)[j - 1:j + 4] == [0, 1, 1, 1, 0]
                length = 3
            turns, k = divmod(j + length, len(path))
            starts.append(offsets[j])
            ends.append(offsets[k] + period * turns)
        intervals.append((min(starts), max(ends)))
    assert intervals == expected
    gaps = [b[0] - a[1] for a, b in zip(intervals, intervals[1:])]
    gaps.append(period + intervals[0][0] - intervals[-1][1])
    assert min(gaps) >= 5
    assert sum(active) + 3 * len(windows) == minimum
    print(n, 'spine, gaps', gaps, 'at least', minimum, 'off spine')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError("Enable assertions")
    certify()
    # five.cycle includes one mark per run. Add the second charge.
    assert cycle('011', '101', {('W', 0): 4}) + 1 == 6
    runs = {('E', 4): 5, ('E', 1): 5, ('W', 7): 3}
    assert cycle('110111101', '110110110', runs) + len(runs) == 19
    separated('011', '101', [[('E', 1)]], [(10, 13)], 7)
    windows = [[('E', 4)], [('E', 8), ('E', 1)], [('E', 5)], [('W', 7)]]
    separated('110111101', '110110110', windows,
              [(10, 13), (20, 28), (35, 38), (43, 50)], 25)
