"""Outer supports in placement.md. Standard library, no numerical geometry."""

from itertools import product


class Collar:
    """Each later rim starts at the shared child preceding position zero."""

    def __init__(self, e, w, last_ring=6):
        n = len(e)
        assert len(w) == n and n % 2
        self.parents, self.children, self.projection = {}, {}, {}
        self.rim = [(k, i % n) for i in range(0, 4 * n, 2) for k in 'EW']
        self.on = {(1, i) for i, (k, j) in enumerate(self.rim)
                   if (e if k == 'E' else w)[j] == '1'}
        counts = [1 if k == 'E' else 2 for k, _ in self.rim]
        for depth in range(1, last_ring + 1):
            following = []
            for i, count in enumerate(counts):
                left = len(following)
                right = left + 4 - count
                self.children[depth, i] = [(depth + 1, j) for j in range(left, right + 1)]
                for j in range(left, right):
                    following.append(2 if j == left else 1)
                    parents = [(depth, i)]
                    if j == left:
                        parents.insert(0, (depth, i - 1))
                    site = (depth + 1, j)
                    self.parents[site] = parents
                    # Negative indices are outside all tested intervals.
                    self.projection[site] = j if depth == 1 else self.projection.get(parents[0], -1)
            counts = following

    def window(self, first, last):
        """Inclusive ring-two child indices of a specified run or tip."""
        i, j = self.rim.index(first), self.rim.index(last)
        if j < i:
            j += len(self.rim) // 2
        if i == j:
            assert first[0] == 'E' and (1, i) in self.on
            assert (1, i - 1) not in self.on or (1, i + 1) not in self.on
        else:
            assert i > 0 and self.rim[i][0] == 'W' and j == i + 2
            assert [(1, m) in self.on for m in range(i - 1, j + 2)] == [0, 1, 1, 1, 0]
        return range(self.children[1, i][0][1], self.children[1, j][-1][1] + 1)

    def check(self, interval, windows, expected):
        lo, hi = interval
        budget = len(expected)
        assert all(lo <= r.start < r.stop <= hi + 1 for r in windows)
        seen, solutions = set(), set()

        def inside(site):
            return 2 <= site[0] <= 6 and lo <= self.projection[site] <= hi

        def visit(chosen):
            if chosen in seen:
                return
            seen.add(chosen)

            def active(site):
                if site[0] == 1:
                    return site in self.on
                return site in chosen or not inside(site)

            def extend(candidates):
                if len(chosen) < budget:
                    for q in candidates:
                        if inside(q):
                            visit(chosen | {q})

            for site in sorted(chosen):
                d, i = site
                parents, children = self.parents[site], self.children[site]
                link = parents + [(d, i + 1)] + children[::-1] + [(d, i - 1)]
                assert len(link) == 7 and len(set(link)) == 7
                assert all(q[0] == 1 or q in self.projection for q in link)
                bits = list(map(active, link)) * 2
                for j in range(7):
                    if not any(bits[j:j + 5]):
                        return extend((link * 2)[j:j + 5])
                if len(parents) == 1 and not any(map(active, parents + children)):
                    return extend(parents + children)
            solutions.add(chosen)

        for seed in product(*windows):
            visit(frozenset((2, i) for i in seed))
        # Stopping at the first passing subset is safe because it already
        # exhausts the budget in every case.
        assert solutions == {frozenset((2, i) for i in expected)}
        print(interval, len(seen), 'subsets, unique minimum', expected)
        return budget


def check_period(e, w, rows, total):
    collar = Collar(e, w)
    extra = 0
    start = rows[0][0][0]
    for (lo, hi), labels, expected in rows:
        assert lo == start
        start = hi + 1
        windows = [collar.window(*pair) for pair in labels]
        extra += collar.check((lo, hi), windows, expected)
    assert start == rows[0][0][0] + 5 * len(e)
    assert extra + e.count('1') + w.count('1') == total
    print(len(e), 'spine, at least', total, 'off spine')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check_period('011', '101', [
        ((5, 19), [(('E', 1), ('E', 1))], [8, 9, 10]),
    ], 7)
    check_period('110111101', '110110110', [
        ((8, 17), [(('E', 4), ('E', 4))], [13, 14, 15]),
        ((18, 30), [(('E', 8), ('E', 8)), (('E', 1), ('E', 1))], [18, 19, 20, 28, 29, 30]),
        ((31, 40), [(('E', 5), ('E', 5))], [33, 34, 35]),
        ((41, 52), [(('W', 7), ('W', 0))], [45, 46, 47, 48]),
    ], 29)
