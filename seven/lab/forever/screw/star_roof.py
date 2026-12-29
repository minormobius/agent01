"""Extend the ordinary seven-star proof to absolute heights at most 27/32."""

import argparse
import subprocess
from collections import Counter
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
import star_middle
import star_orbits
import star_strip
from star import HERE
from star_bounds import verify

Q = 10**12
MAXIMUM = 27 * Q // 32
ARCH = 111 * Q // 128
BUDGETS = {
    1: (500, 40, 14, 500, 10),
    2: (9000, 56, 15, 500, 10),
    3: (150000, 64, 16, 500, 10),
}


def controls():
    # One height has magnitude sqrt(2/3), the other six are zero.
    # Try both signs, all positions and every choice of zero endpoints.
    for i, (j, d, a) in enumerate(product(range(7), (0, 7), product((3, 4), repeat=6))):
        yield -1 - i, 14000000, *a[:j], d, *a[j:]


def cell(d, i, maximum=MAXIMUM):
    assert 0 <= d < 8 and 0 <= i < 8
    if d in (0, 7):
        w = (maximum - 3 * Q // 4) // 8
        a = 3 * Q // 4 + (7 - i) * w
        return (-a - w, -a) if d == 0 else (a, a + w)
    return star_strip.cell(d, i, True)


def grid(maximum=MAXIMUM):
    bounds = []
    for d in range(8):
        for j in range(8):
            l, r = cell(d, j if d < 4 else 7 - j, maximum)
            assert l == (bounds[-1] if bounds else -maximum)
            if j == 0 and d:
                assert l == (d - 4) * (Q // 4)
            assert l < r
            bounds.extend((l, r))
    assert bounds[-1] == maximum
    return bounds


def hull(digits, masks, maximum=MAXIMUM):
    out = []
    for d, m in zip(digits, masks, strict=True):
        assert 0 < m < 256
        live = [cell(d, i, maximum) for i in range(8) if m >> i & 1]
        out.extend((min(a for a, _ in live), max(b for _, b in live)))
    assert len(out) == 14
    return out


def inventory(jobs):
    methods = {}
    for row in (HERE / "star_roof.plan").read_text().splitlines():
        code, *ids = map(int, row.split())
        assert (code == 0 or code in BUDGETS) and ids == sorted(set(ids))
        assert ids and all(i in jobs and i not in methods for i in ids)
        methods.update(dict.fromkeys(ids, code))
    original = {i: box for i, box in jobs.items() if i not in methods}
    first, rest = star_middle.select(original)
    assert len(first) + len(rest) + len(methods) == len(jobs) == 25629
    print(
        "Additional assignments", sorted(Counter(methods.values()).items()), flush=True
    )
    return methods, original, first, rest


def payload(jobs, methods):
    rows = list(controls())
    assert len(rows) == 896
    for i in sorted(methods):
        digits = star_strip.word(jobs[i])
        assert 7 in digits
        rows.append((i, 4764940, *digits))
    return rows


def run_table(rows, maximum=MAXIMUM):
    assert maximum in (MAXIMUM, ARCH)
    text = str(len(rows)) + "\n" + "".join(" ".join(map(str, r)) + "\n" for r in rows)
    with TemporaryDirectory() as folder:
        exe = str(Path(folder) / "table")
        subprocess.run(
            [
                "g++",
                "-std=c++17",
                "-O3",
                "-fopenmp",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                "-DSEVEN_SECTOR",
                "-DSEVEN_CHARGE",
                "-DSEVEN_ROOF=111" if maximum == ARCH else "-DSEVEN_ROOF",
                str(HERE / "star_strip.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        return subprocess.check_output([exe], input=text, text=True).splitlines()


def check(rows, lines, methods, maximum=MAXIMUM):
    assert list(map(int, lines[0].split())) == grid(maximum)
    groups = {code: {} for code in BUDGETS}
    for row, result in zip(rows, lines[1:], strict=True):
        i, target, *digits = row
        j, passes, count, *masks = map(int, result.split())
        assert j == i and 0 < passes <= 12 and 0 <= count <= 7168
        assert len(masks) == 7 and all(0 <= m <= 255 for m in masks)
        if i < 0:
            assert count > 0
            for d, m in zip(digits, masks, strict=True):
                value = 2 * Q**2 if d in (0, 7) else 0
                assert any(
                    3 * min(a * a, b * b) <= value <= 3 * max(a * a, b * b)
                    for k in range(8)
                    if m >> k & 1
                    for a, b in [cell(d, k, maximum)]
                )
        elif methods[i] == 0:
            assert count == 0
        else:
            assert count > 0
            groups[methods[i]][i] = (
                target,
                " ".join(map(str, hull(digits, masks, maximum))),
            )
    return groups


def forced(digits):
    # Each far quarter must have at least one opposite weak sign next to it.
    high = [j for j, d in enumerate(digits) if d in (0, 7)]
    assert len(digits) == 7 and 4 * ARCH**2 > 3 * Q**2
    return bool(high) and all(
        any((digits[(j + h) % 7] < 4) != (digits[j] < 4) for h in (-1, 1)) for j in high
    )


def replay(jobs, methods, maximum=MAXIMUM):
    rows = payload(jobs, methods)
    groups = check(rows, run_table(rows, maximum), methods, maximum)
    print("Checked all 896 controls and regenerated the residual products.", flush=True)
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for code, batch in groups.items():
            if batch:
                star_chain.run(exe, batch, BUDGETS[code])


OUTER = {
    1: (1600, 48, 14, 500, 10),
    2: (25000, 64, 16, 500, 10),
    3: (80000, 64, 16, 500, 13),
    4: (250000, 64, 16, 500, 14),
    5: (250000, 64, 16, 500, 14),
}


def branches(box):
    """Select the first absolute height reaching ARCH, retaining all ties."""
    t = list(map(int, box.split()))
    for j, d in enumerate(star_strip.word(box)):
        if d not in (0, 7):
            continue
        a, b = t[2 * j : 2 * j + 2]
        if d == 7:
            assert a < ARCH < b
            outer, inner = [ARCH, b], [a, ARCH]
        else:
            assert a < -ARCH < b
            outer, inner = [a, -ARCH], [-ARCH, b]
        t[2 * j : 2 * j + 2] = outer
        yield j, " ".join(map(str, t))
        t[2 * j : 2 * j + 2] = inner


def split_plan():
    plan = {}
    for line in (HERE / "star_outer.plan").read_text().splitlines():
        i, inside, *outside = map(int, line.split())
        assert i not in plan and (inside == 0 or inside in BUDGETS)
        assert outside and all(code in OUTER for code in outside)
        plan[i] = inside, outside
    return plan


def two_neighbours(box):
    """Enlarge an outside product with both neighbours in [1/4,1/2]."""
    w = Q // 4
    bounds = [ARCH, Q, w, 2 * w, -w, 0] + [-w, w] * 2 + [-w, 0, w, 2 * w]
    actual = list(map(int, box.split()))
    for a, b, u, v in zip(
        actual[::2], actual[1::2], bounds[::2], bounds[1::2], strict=True
    ):
        assert u <= a <= b <= v
    return " ".join(map(str, bounds))


def outer_pair(box):
    """Two common products containing the outside branch of 762abc4."""
    w = Q // 4
    cut = 7 * Q // 8
    t = list(map(int, box.split()))
    assert len(t) == 14 and t[:2] == [ARCH, Q]
    other = [-2 * w, -w] + [-w, w] * 3 + [0, w]
    for key, bottom, top, start in ((1, ARCH, cut, w), (2, cut, Q, 2 * w)):
        bounds = [bottom, top, start, 3 * w] + other
        for a, b, u, v in zip(
            t[2::2], t[3::2], bounds[2::2], bounds[3::2], strict=True
        ):
            assert u <= a <= b <= v
        yield key, " ".join(map(str, bounds))


def assignment(jobs, assigned):
    methods = {}
    groups = {k: {} for k in OUTER}
    plan = split_plan()
    for i, code in assigned.items():
        if code == 68:
            methods[i], codes = plan[i]
            for (j, box), k in zip(branches(jobs[i]), codes, strict=True):
                if k == 5:
                    for key, part in outer_pair(box):
                        groups[k][key] = 4764940, part
                elif k == 4:
                    # The same enclosure suffices for every such branch.
                    groups[k][1] = 4764940, two_neighbours(box)
                else:
                    groups[k][7 * i + j] = 4764940, box
        else:
            assert forced(star_strip.word(jobs[i]))
            methods[i] = code - 64
            assert methods[i] == 0 or methods[i] in BUDGETS
    return methods, groups


BAND = (15000, 56, 15, 500, 10)


def inside_plan(selected):
    # Use the inside proofs only. Calling inventory/replay on the
    # full-grid complement here would introduce a circular dependency.
    inner = {}
    for line in (HERE / "star_roof.plan").read_text().splitlines():
        method, *ids = map(int, line.split())
        assert method == 0 or method in BUDGETS
        for i in ids:
            if i in selected:
                assert i not in inner
                inner[i] = method
    assert inner.keys() == set(selected)
    return inner


def band(jobs, selected):
    inner = inside_plan(selected)
    for i in selected:
        d = star_strip.word(jobs[i])
        assert d[0] == 7 and d[1] in (4, 5, 6) and d[6] == 3
        assert all(v in (3, 4) for v in d[2:6]) and forced(d)
    w = Q // 4
    bounds = [MAXIMUM, ARCH, 0, 3 * w] + [-w, w] * 4 + [-w, 0]
    return inner, {1: (4764940, " ".join(map(str, bounds)))}


def single_products(jobs, selected):
    """The words 752abc4 and 753abc4, a,b,c in {3,4}."""
    low, high, batch = {}, {}, {}
    w = Q // 4
    u = 7 * Q // 8
    tail = [-w, w] * 3 + [0, w]
    for i in selected:
        d = star_strip.word(jobs[i])
        assert d[:2] == (7, 5) and d[2] in (2, 3) and d[6] == 4
        assert all(x in (3, 4) for x in d[3:6])
        if d[2] == 2:
            high[i] = 1 if i == 12094 else 2
            batch[1] = [ARCH, u, w, 3 * w, -2 * w, -w] + tail
        else:
            low[i] = 1
            batch[2] = [MAXIMUM, ARCH, w, 2 * w, -w, 0] + tail
            batch[3] = [ARCH, u, w, 2 * w, -w, 0] + tail
        batch[2 + d[2]] = [u, Q, w, 2 * w, (d[2] - 4) * w, (d[2] - 3) * w] + tail
    return low, high, {k: (4764940, " ".join(map(str, v))) for k, v in batch.items()}


def shortened(jobs, assigned):
    assert set(assigned.values()) <= set(star_strip.SHORTENED)
    multiple = {i for i, k in assigned.items() if k == 71}
    if multiple:
        import star_span

        star_span.replay(jobs, multiple)
    added = {i for i, k in assigned.items() if k == 70}
    if added:
        low, high, batch = single_products(jobs, added)
        if low:
            replay(jobs, low, MAXIMUM)
        if high:
            replay(jobs, high, ARCH)
        with TemporaryDirectory() as folder:
            star_chain.run(
                star_chain.compile_checker(folder), batch, (250000, 64, 16, 500, 14)
            )

    selected = {i for i, k in assigned.items() if k == 69}
    if selected:
        inside, shared = band(jobs, selected)
        replay(jobs, inside)
        with TemporaryDirectory() as folder:
            star_chain.run(star_chain.compile_checker(folder), shared, BAND)
    rest = {i: k for i, k in assigned.items() if k < 69}
    methods, groups = assignment(jobs, rest)
    if methods:
        replay(jobs, methods, ARCH)
    if any(groups.values()):
        with TemporaryDirectory() as folder:
            exe = star_chain.compile_checker(folder)
            for code, batch in groups.items():
                if batch:
                    star_chain.run(exe, batch, OUTER[code])
    print("Verified", len(assigned), "full products by height cuts.")


def second():
    """One large height and six small ones. The central cube is separate."""
    w = Q // 4
    bounds = [MAXIMUM, Q] + [-w, w] * 6
    return {1: (4764940, " ".join(map(str, bounds)))}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--inventory", action="store_true", help="only check assignments")
    mode.add_argument(
        "--all", action="store_true", help="also replay the original grid proofs"
    )
    mode.add_argument(
        "--second", action="store_true", help="replay just the second-height extension"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    if args.second:
        with TemporaryDirectory() as folder:
            exe = star_chain.compile_checker(folder)
            star_chain.run(exe, second(), (50000, 56, 15, 500, 10))
        print("Verified the extension with six absolute heights at most 1/4.")
        return
    jobs, _ = star_orbits.roots()
    methods, original, first, rest = inventory(jobs)
    if args.inventory:
        print("All products assigned. No payment proofs replayed.")
        return
    replay(jobs, methods)
    print("Verified all additional products at B > .0010079.", flush=True)
    if args.all:
        star_middle.replay(original, first, rest)
        print("Verified the complete cube of radius 27/32.")


if __name__ == "__main__":
    main()
