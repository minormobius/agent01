"""Integer replay for ordinary stars with specified polar rays."""

import argparse
from itertools import combinations_with_replacement, product
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
from star_bounds import verify

HERE = Path(__file__).resolve().parent
Q = 10**12


def line(box):
    assert len(box) == 7
    assert all(-Q <= a <= b <= Q for a, b in box)
    return " ".join(str(x) for interval in box for x in interval)


def quarter(j):
    return j * (Q // 4), (j + 1) * (Q // 4)


def pairs():
    """Symmetry representatives for two polar rays, plus a triple control."""
    h, n = (Q // 2,) * 2, (Q,) * 2
    # Three poles. The only possible cyclic spacings are 2,2,3.
    yield line([n, h, n, h, n, h, h])
    # Opposite signs at distance three. Reflect and negate to make t_5 <= 0.
    for j in (-2, -1):
        yield line([n, h, (-Q // 2,) * 2, (-Q,) * 2, (-Q // 2,) * 2, quarter(j), h])
    # Equal signs at distance three.
    for j in range(-2, 4):
        yield line([n, h, h, n, h, quarter(j), h])
    # Equal signs at distance two. Reversal interchanges 4 and 5.
    for i, j in combinations_with_replacement(range(-2, 4), 2):
        yield line([n, h, n, h, quarter(i), quarter(j), h])


def single(delta=0, error=0):
    """One ray of height at least 1-delta/Q and its two neighbours."""
    assert 0 <= delta <= Q // 10000 and delta <= 2 * error <= Q // 20
    # h sqrt(1-x^2) <= sqrt(3 delta / (2Q)).
    assert (2 * error - delta) ** 2 >= 6 * delta * Q
    h = (Q // 2 - error, Q // 2 + error)
    n = (Q - delta, Q)
    for w in product(range(-2, 4), range(-4, 4), range(-4, 4), range(-2, 4)):
        if w > w[::-1]:
            continue
        middle = []
        for k, j in enumerate(w):
            a, b = quarter(j)
            if k in (0, 3) and j == -2:
                a -= error
            middle.append((a, b))
        yield line([n, h, *middle, h])


def threshold(millionths):
    # sqrt(5) > 2.236067 and hence 7 - sqrt(5) < 4.763933.
    assert 2236067**2 < 5 * 10**12
    return 4763933 + millionths


def pair_test(exe):
    rows = list(pairs())
    assert len(rows) == len(set(rows)) == 30
    central = (15, 16, 20)
    outer = tuple(i for i in range(9, 30) if i not in central)
    assert all(
        max(abs(v) for v in map(int, rows[i].split()[8:12])) <= Q // 4 for i in central
    )
    runs = [
        (central, 20000, (2200, 80, 16, 500, 9)),
        (outer, 100000, (3600, 96, 18, 500, 9)),
        (range(1, 3), 400000, (1500, 80, 16, 500, 9)),
        (range(3, 9), 800000, (1500, 80, 16, 500, 9)),
        (range(1), 800000, (1500, 80, 16, 500, 9)),
    ]
    seen = set()
    for ids, bound, cfg in runs:
        assert not seen.intersection(ids)
        seen.update(ids)
        print(
            f"Checking indices {list(ids)} at B > {bound / 10**6:g}.",
            flush=True,
        )
        star_chain.run(exe, {i: (threshold(bound), rows[i]) for i in ids}, cfg)
    assert seen == set(range(30))


def widen(row, delta, error):
    """Allow either prescribed pole to move, retaining all compatible neighbours."""
    assert 0 < delta <= Q // 10000 and delta <= 2 * error <= Q // 20
    assert (2 * error - delta) ** 2 >= 6 * delta * Q
    raw = list(map(int, row.split()))
    result = []
    for a, b in zip(raw[::2], raw[1::2], strict=True):
        if a == b:
            assert abs(a) in (Q, Q // 2)
            w = delta if abs(a) == Q else error
            result.append((max(-Q, a - w), min(Q, a + w)))
        else:
            # Reflect the opposite-sign case to make the free height <= 0.
            result.append((a - error if a == -Q // 2 else a, b))
    return line(result)


def near_pairs(exe):
    base = list(pairs())
    wide = [widen(row, Q // 10000, Q // 80) for row in base]
    narrow = [widen(row, Q // 1000000, Q // 800) for row in base]
    assert len(set(wide)) == len(set(narrow)) == 30
    for s, t in zip(narrow, wide, strict=True):
        x, y = list(map(int, s.split())), list(map(int, t.split()))
        assert all(y[j] <= x[j] <= x[j + 1] <= y[j + 1] for j in range(0, 14, 2))
    middle = {15, 16, 20}
    full = set(range(30)) - middle
    for group, rows, cfg in [
        (full, wide, (6000, 64, 16, 500, 9)),
        (middle, narrow, (3600, 64, 16, 500, 8)),
    ]:
        print(f"Checking pair products {sorted(group)} at B > .01.", flush=True)
        star_chain.run(
            exe, {i: (threshold(10000), rows[i]) for i in sorted(group)}, cfg
        )


CONFIGS = {
    "apex": [(350, 40, 14, 500, 9), (3600, 56, 15, 500, 9), (45000, 64, 16, 500, 9)],
    "collar": [(350, 40, 14, 500, 8), (3600, 56, 15, 500, 9), (45000, 80, 18, 500, 9)],
}


def partition(kind):
    assert kind in ("apex", "collar")
    widths = (0, 0) if kind == "apex" else (Q // 10000, Q // 80)
    rows = list(single(*widths))
    assert len(rows) == len(set(rows)) == 1176
    left = set(range(len(rows)))
    groups = {}
    for line0 in (HERE / f"star_{kind}.plan").read_text().splitlines():
        k, *ids = map(int, line0.split())
        assert k in (0, 2, 3) and k not in groups
        assert ids and ids == sorted(set(ids)) and set(ids) <= left
        left.difference_update(ids)
        groups[k] = ids
    if kind == "apex":
        assert 0 not in groups
        # Every product needing extra work can meet another polar height.
        assert all(
            any(abs(int(v)) == Q for v in rows[i].split()[4:12])
            for ids in groups.values()
            for i in ids
        )
    else:
        # Every exception to the first layer reaches +1 in the four free
        # coordinates. None reaches -1, even though two coordinates may.
        for ids in groups.values():
            for i in ids:
                values = list(map(int, rows[i].split()[4:12]))
                assert Q in values and -Q not in values
        # In the remaining wider products the four free lower endpoints
        # have a short list of possibilities, up to reversal.
        for i in groups.get(0, []):
            a, b, c, d = (int(x) for x in rows[i].split()[4:12:2])
            assert a >= 0 and b >= -Q // 4
            assert c in (Q // 4, Q // 2) and d == 3 * Q // 4
            if b <= 0:
                assert a == 0
            elif b != 3 * Q // 4:
                assert a == 3 * Q // 4 and b == Q // 4
    groups[1] = sorted(left)
    return rows, groups


def thin_rows(wide):
    # The enlarged products with the same index certify part of this cover.
    narrow = list(single(Q // 100000000, Q // 8000))
    assert len(narrow) == len(set(narrow)) == len(wide) == 1176
    for big, small in zip(wide, narrow, strict=True):
        x, y = list(map(int, big.split())), list(map(int, small.split()))
        assert all(x[j] <= y[j] <= y[j + 1] <= x[j + 1] for j in range(0, 14, 2))
    return narrow


def intermediate_rows(wide):
    # A larger height in any coordinate has already been excluded by thin_rows.
    cap = Q - Q // 100000000
    rows = []
    for small in single(Q // 1000000, Q // 800):
        x = list(map(int, small.split()))
        cut = [(max(-cap, a), min(cap, b)) for a, b in zip(x[::2], x[1::2], strict=True)]
        rows.append(line(cut))
    assert len(rows) == len(set(rows)) == len(wide) == 1176
    for big, small in zip(wide, rows, strict=True):
        x, y = list(map(int, big.split())), list(map(int, small.split()))
        assert all(x[j] <= y[j] <= y[j + 1] <= x[j + 1] for j in range(0, 14, 2))
    return rows


def run_one(exe, kind):
    rows, groups = partition(kind)
    pending = groups.pop(0, [])
    for k, ids in sorted(groups.items()):
        if ids:
            print(f"Checking {kind} layer {k}.", flush=True)
            star_chain.run(
                exe, {i: (4764940, rows[i]) for i in ids}, CONFIGS[kind][k - 1]
            )
    print(f"Verified {len(rows) - len(pending)} of {len(rows)} products.", flush=True)
    if kind == "collar":
        narrow = thin_rows(rows)
        if pending:
            print(
                "Checking the remaining products at absolute height >= .99999999.",
                flush=True,
            )
            star_chain.run(
                exe,
                {i: (4764940, narrow[i]) for i in pending},
                (22000, 64, 16, 500, 9),
            )
        print(
            "All 1,176 products verified at absolute height >= .99999999.", flush=True
        )

        mid = intermediate_rows(rows)
        if pending:
            star_chain.run(
                exe,
                {i: (4764940, mid[i]) for i in pending},
                (36000, 64, 16, 500, 8),
            )
        print("All 1,176 products verified at absolute height >= .999999.", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument(
        "--single",
        action="store_true",
        help="check the assigned single-pole products in place of the pair estimates",
    )
    group.add_argument(
        "--collar",
        action="store_true",
        help="check the full thin collar and the listed wider products",
    )
    group.add_argument(
        "--pair-collar",
        action="store_true",
        help="check the stronger bounds near two polar rays",
    )
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        if args.single:
            run_one(exe, "apex")
        elif args.collar:
            run_one(exe, "collar")
        elif args.pair_collar:
            near_pairs(exe)
        else:
            pair_test(exe)


if __name__ == "__main__":
    main()
