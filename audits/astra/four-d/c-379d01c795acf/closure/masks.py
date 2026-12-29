"""Audit the shared-table domain cuts independently of the live path search."""

from itertools import product
from pathlib import Path
import sys

from dispatch import batches

src = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(src))
import star_roof as roof  # noqa: E402
import star_strip as strip  # noqa: E402

Q = 10**12
A = 111 * Q // 128
C = 27 * Q // 32
assert (A, C) == (roof.ARCH, roof.MAXIMUM)
cuts = (
    (0, 2, 6, 11, 18, 27, 38, 50, 64),
    (0, 12, 24, 35, 45, 53, 59, 62, 64),
    (0, 2, 5, 10, 18, 28, 39, 51, 64),
    (0, 13, 26, 37, 46, 54, 60, 63, 64),
)


def cell(d, i, cap=Q):
    # Walk from the edge farthest from zero, in either hemisphere.
    sign = 1 if d >= 4 else -1
    rank = max(d - 4, 3 - d)
    if rank == 3 and cap < Q:
        step = (cap - 3 * Q // 4) // 8
        return tuple(sorted(sign * (cap - step * j) for j in (i, i + 1)))
    return tuple(sorted(sign * (64 * rank + cuts[rank][j]) * (Q // 256) for j in (7 - i, 8 - i)))


def endpoints(box):
    t = list(map(int, box.split()))
    assert len(t) == 14
    return tuple(zip(t[::2], t[1::2]))


def masks():
    same = empty = n = 0
    for d in range(8):
        for cap in (C, A):
            for k in range(1, 256):
                pieces = [cell(d, i, cap) for i in range(8) if k >> i & 1]
                bounds = (min(a for a, b in pieces), max(b for a, b in pieces))
                assert roof.hull([d] * 7, [k] * 7, cap) == list(bounds) * 7
        for i, j, h in product(range(16), range(8), range(-1, 8)):
            left = ((d - 4) * 16 + (i if d < 4 else 15 - i)) * Q // 64
            right = left + Q // 64
            assert endpoints(strip.residual([d] * 7, [1 << i] * 7)) == ((left, right),) * 7
            values = [(left, right), cell(d, j)]
            if h >= 0:
                values.append(cell(d, h))
            l0 = max(a for a, b in values)
            r0 = min(b for a, b in values)
            ans = strip.joint([d] * 7, [1 << i] * 7, [1 << j] * 7, None if h < 0 else [1 << h] * 7)
            if l0 > r0:
                assert ans is None
                empty += 1
            else:
                assert endpoints(ans) == ((l0, r0),) * 7
                same += l0 == r0
            n += 1
    print(n, "two- and three-table cell intersections,", empty, "empty,", same, "singletons")
    print(2 * 8 * 255, "nonempty shortened masks match exactly")


def subtract(rect, paid):
    # Return slabs covering everything not paid. Keep their common boundaries.
    middle = list(rect)
    for j, (a, b) in enumerate(rect):
        lo, hi = paid[j]
        if lo >= b or hi <= a:
            yield rect
            return
    for j, (a, b) in enumerate(rect):
        lo, hi = paid[j]
        if a < lo:
            yield (*middle[:j], (a, lo), *middle[j + 1 :])
        if b > hi:
            yield (*middle[:j], (hi, b), *middle[j + 1 :])
        middle[j] = (max(a, lo), min(b, hi))


def cover(jobs, selected, cap, batches):
    pay = []
    for group in batches:
        for limit, box in group.values():
            assert limit == 4764940
            pay.append(endpoints(box))
    forced = 0
    for i in selected:
        box = endpoints(jobs[i])
        full = list(box)
        for j, (a, b) in enumerate(box):
            # If adjacent heights straddle zero, J^2>=0 forces |t|<=sqrt(3)/2.
            # Do this from the actual endpoints, without consulting forced().
            for neighbor in (box[j - 1], box[(j + 1) % 7]):
                c, d = neighbor
                if a >= 0 and d <= 0 or b <= 0 and c >= 0:
                    full[j] = (max(a, -A), min(b, A))
        forced += tuple(full) != box
        inside = tuple((max(a, -cap), min(b, cap)) for a, b in box)
        left = [full]
        for paid in [inside] + pay:
            left = [piece for item in left for piece in subtract(item, paid)]
            if not left:
                break
        assert not left, (i, left[0])
    print(
        len(selected),
        "products covered at inner cap",
        cap,
        "with",
        len(pay),
        "outer boxes,",
        forced,
        "admit a determinant cut",
    )


def check():
    assert 4 * A * A > 3 * Q * Q
    by, jobs, weight = batches(src)
    selected = by["short"]
    assert set(selected.values()) == {65, 68, 69, 70}
    few = {i: k for i, k in selected.items() if k <= 68}
    mid = {i for i, k in selected.items() if k == 69}
    one = {i for i, k in selected.items() if k == 70}
    inside, groups = roof.assignment(jobs, few)
    assert inside.keys() == few.keys()
    cover(jobs, few, A, groups.values())
    inside, shared = roof.band(jobs, mid)
    assert inside.keys() == mid
    cover(jobs, mid, C, [shared])
    low, high, singles = roof.single_products(jobs, one)
    assert low.keys().isdisjoint(high) and low.keys() | high.keys() == one
    cover(jobs, low, C, [singles])
    cover(jobs, high, A, [singles])
    print(len(selected), "words", sum(weight[i] for i in selected), "starters, uncovered 0")


if __name__ == "__main__":
    masks()
    check()
