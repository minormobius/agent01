"""Verify the complete grid assignment and optionally replay every ordinary word."""

import argparse
from collections import Counter, defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

import star_bounds
import star_chain
import star_middle
import star_orbits
import star_range
import star_roof
import star_span
import star_strip

HERE = Path(__file__).resolve().parent


def remaining(jobs):
    _, a = star_orbits.partition(jobs)
    _, b = star_strip.partition(jobs)
    return {i: star_strip.word(jobs[i]) for i in sorted(a & b)}


def level30():
    # The lower height, 29/32, is already excluded by the range proof.
    return {
        int(r[1])
        for r in map(str.split, (HERE / "star_range.plan").read_text().splitlines())
        if r[0] == "30"
    }


def divide(words, plan):
    through = level30()
    pending = {}
    paid = defaultdict(dict)
    copied = {}
    for i, d in words.items():
        assert min(d) >= 3 and d.count(7) in (2, 3)
        for level, legs in [(30, star_range.steps(d, 30)), (32, star_span.cap(d))]:
            if level == 30 and i in through:
                continue
            prior = {}
            for j, box in legs:
                label = 7 * i + j
                witness = next(
                    (
                        key
                        for key, value in prior.items()
                        if star_range.cover(box, value)
                    ),
                    None,
                )
                if witness is not None:
                    copied[level, label] = witness
                elif level == 32 and label in plan:
                    assert plan[label] in star_span.SETTINGS
                    paid[plan[label]][label] = (4764940, box)
                    prior[label] = box
                else:
                    pending[level, label] = box
                    prior[label] = box
    assert set(plan) == {label for batch in paid.values() for label in batch}
    for (level, _), label in copied.items():
        assert (level, label) in pending or (level == 32 and label in plan)
    # Every shared neighbour lies below half height in the remaining band.
    for level, key in pending:
        d = words[key // 7]
        shared = [x for j, x in enumerate(d) if d[j - 1] == d[(j + 1) % 7] == 7]
        assert len(shared) == d.count(7) - 1
        assert level == 32 and set(shared) == {5}
        assert 6 not in d
        if d.count(7) == 2:
            assert shared == [5]
            j = next(k for k in range(7) if d[k] == d[(k + 2) % 7] == 7)
            v = d[j:] + d[:j]
            assert v[3] == v[6] == 5
            assert max(v[4:6]) <= 4
        else:
            assert min(d) >= 5
    return pending, dict(paid), copied


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--replay", action="store_true", help="repeat the partial payment tests"
    )
    p.add_argument(
        "--emit", type=Path, help="write the open products in signed checker format"
    )
    p.add_argument(
        "--all",
        action="store_true",
        help="also replay every whole word and all lower bands",
    )
    args = p.parse_args()
    star_bounds.verify()
    jobs, weights = star_orbits.roots()
    words = remaining(jobs)
    plan = {}
    for line in (HERE / "star_frontier.plan").read_text().splitlines():
        key, code = map(int, line.split())
        assert key not in plan
        plan[key] = code
    pending, paid, copied = divide(words, plan)
    whole = {i: box for i, box in jobs.items() if i not in words}
    first, rest = star_middle.select(whole)
    # This checkpoint claims a full proof. Fail on any coverage regression.
    assert not words and not pending and not plan
    assert len(first) == 9973 and len(rest) == 15656
    assert first.keys() | rest.keys() == jobs.keys()
    assert sum(weights.values()) == 132665
    methods, lower = star_span.lower(jobs, words, level30() & words.keys())
    print(
        "Assigned lower bands",
        len(methods),
        "inside proofs and",
        sum(map(len, lower.values())),
        "other tests",
    )
    print(
        "Covered words",
        len(jobs) - len(words),
        "of",
        len(jobs),
        "starters",
        sum(weights.values()) - sum(weights[i] for i in words),
        "of",
        sum(weights.values()),
    )
    print(
        "Open words",
        len(words),
        "by steep count",
        sorted(Counter(d.count(7) for d in words.values()).items()),
    )
    print(
        "Open tests",
        len(pending),
        "by level",
        sorted(Counter(lev for lev, key in pending).items()),
        "partial passes",
        len(plan),
        "by symmetry",
        len(copied),
    )
    print("Index  Digits   Starters   Remaining (level, position)")
    for i, d in words.items():
        need = sorted((lev, key % 7) for lev, key in pending if key // 7 == i)
        print(f"{i:5d}  {''.join(map(str, d))}  {weights[i]:8d}   {need}")
    if args.emit:
        lines = [
            f"{level * 1000000 + key} 4764940 {box}"
            for (level, key), box in sorted(pending.items())
        ]
        with args.emit.open("x") as f:
            print(len(lines), file=f)
            for line in lines:
                print(line, file=f)
    if args.all:
        star_middle.replay(whole, first, rest)
        if methods:
            star_roof.replay(jobs, methods, star_roof.ARCH)
            with TemporaryDirectory() as folder:
                exe = star_chain.compile_checker(folder)
                for cfg, batch in sorted(lower.items()):
                    star_chain.run(exe, batch, cfg)
    if not args.all and (not args.replay or not paid):
        print("Inventory only. No payment tests replayed.")
        return
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for code, batch in sorted(paid.items()):
            star_chain.run(exe, batch, star_span.SETTINGS[code])
    if args.all:
        print("Verified B > .0010079 on all 25,629 words and 132,665 starting boxes.")


if __name__ == "__main__":
    main()
