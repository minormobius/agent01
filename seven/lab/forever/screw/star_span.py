"""Prove whole multiple-steep products by bands, independently of the complement."""

import argparse
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

import star_bounds
import star_chain
import star_lift
import star_orbits
import star_range
import star_roof
import star_strip
from star_roof import ARCH, Q

HERE = Path(star_range.__file__).resolve().parent
SETTINGS = {
    1: (1800, 48, 14, 500, 14),
    2: (24000, 64, 16, 500, 14),
    3: (135000, 64, 16, 500, 14),
}
CUT = 15 * Q // 16


def cover(inside, outside):
    """Can a cyclic shift or a reversal embed inside in outside?"""
    a = list(map(int, inside.split()))
    b = list(map(int, outside.split()))
    assert len(a) == len(b) == 14
    for direction in (1, -1):
        for j in range(7):
            if all(
                b[2 * k] <= a[2 * i] <= a[2 * i + 1] <= b[2 * k + 1]
                for i in range(7)
                for k in [(j + direction * i) % 7]
            ):
                return True
    return False


def cap(d):
    """First coordinate reaching 15/16, with ties covered."""
    assert len(d) == 7 and min(d) >= 3 and d.count(7) >= 2
    v = [[(x - 4) * Q // 4, (x - 3) * Q // 4] for x in d]
    for j, x in enumerate(d):
        if x == 7:
            v[j][0] = CUT
            yield j, " ".join(str(y) for p in v for y in p)
            v[j] = [3 * Q // 4, CUT]


def requests(jobs, selected, plan=None):
    """Use only the requested words, with no invocation of any complement."""
    methods = {
        i: k
        for row in (HERE / "star_arch.plan").read_text().splitlines()
        for k, *ids in [list(map(int, row.split()))]
        for i in ids
        if i in selected
    }
    assert methods.keys() == set(selected)
    assert all(k == 0 or k in star_roof.BUDGETS for k in methods.values())
    index = {}
    for line in (HERE / "star_range.plan").read_text().splitlines():
        level, i, *codes = map(int, line.split())
        if level in (29, 30):
            assert (level, i) not in index
            index[level, i] = codes
    if plan is None:
        plan = {}
        for line in (HERE / "star_span.plan").read_text().splitlines():
            i, *codes = map(int, line.split())
            assert i not in plan
            plan[i] = codes
    batches = defaultdict(dict)

    def add(cfg, key, txt):
        assert key not in batches[cfg]
        batches[cfg][key] = (4764940, txt)

    special = False
    for i in sorted(selected):
        d = star_strip.word(jobs[i])
        assert min(d) >= 3 and d.count(7) >= 2
        for j, leg in star_roof.branches(jobs[i]):
            label = 7 * i + j
            code = 2 if label in star_lift.MEDIUM else 1
            clipped = " ".join(str(min(int(x), star_lift.UPPER)) for x in leg.split())
            add(star_lift.BUDGETS[code], label, clipped)
        for level in (29, 30):
            if level == 29 and i in (22029, 22041, 22043):
                # Discharge all three together later.
                special = True
                continue
            for (j, box), k in zip(
                star_range.steps(d, level), index[level, i], strict=True
            ):
                assert 1 <= k <= 3
                add(
                    (*star_range.COST[level][k - 1], 500, 14),
                    level * 1000000 + 7 * i + j,
                    box,
                )
        done = []
        for (j, box), k in zip(cap(d), plan[i], strict=True):
            if k == 0:
                assert any(cover(box, w) for w in done)
                continue
            add(SETTINGS[k], 32000000 + 7 * i + j, box)
            done.append(box)
    if special:
        ids = (22029, 22041, 22043)
        # Check each word in the special group against the input or
        # against its explicit digits when it is outside the selection.
        v = dict(
            zip(
                ids,
                ((7, 6, 7, 4, 3, 3, 4), (7, 6, 7, 4, 4, 3, 4), (7, 6, 7, 4, 4, 4, 4)),
                strict=True,
            )
        )
        for i in set(selected).intersection(v):
            assert star_strip.word(jobs[i]) == v[i]
        for n, batch in enumerate(star_range.pairs(v), 4):
            for key, (_, box) in batch.items():
                add((*star_range.COST[29][n - 1], 500, 14), n * 1000000 + key, box)
    return methods, batches


def replay(jobs, selected):
    methods, batches = requests(jobs, selected)
    star_roof.replay(jobs, methods, ARCH)
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for cfg, batch in sorted(batches.items()):
            star_chain.run(exe, batch, cfg)


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--inventory", action="store_true", help="check assignments only"
    )
    args = parser.parse_args()
    star_bounds.verify()
    jobs, weights = star_orbits.roots()
    layers, _ = star_strip.partition(jobs)
    selected = set(layers[71])
    methods, batches = requests(jobs, selected)
    assert selected and len(methods) == len(selected)
    print(
        "Whole words",
        sorted(selected),
        "starting boxes",
        sum(weights[i] for i in selected),
    )
    for cfg, batch in sorted(batches.items()):
        print(cfg, len(batch), "tests")
    if args.inventory:
        print("Checked assignments. No payment tests replayed.")
    else:
        replay(jobs, selected)


if __name__ == "__main__":
    main()
