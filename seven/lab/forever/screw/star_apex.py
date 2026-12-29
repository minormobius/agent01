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
    groups[1] = sorted(left)
    return rows, groups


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
    if pending:
        print(
            f"{len(pending)} omitted products are listed under code 0 of the plan.",
            flush=True,
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--single",
        action="store_true",
        help="check the assigned single-pole products in place of the pair estimates",
    )
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        if args.single:
            run_one(exe, "apex")
        else:
            pair_test(exe)


if __name__ == "__main__":
    main()
