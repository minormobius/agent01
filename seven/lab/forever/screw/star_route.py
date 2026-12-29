"""Bound the remaining historical work, conditional on the plans and queue audit."""

import argparse
import subprocess
import sys
from collections import Counter, defaultdict
from fractions import Fraction
from pathlib import Path

import star_early
import star_history
import star_orbits
import star_r03
import star_r04
import star_strip
from star import HERE
from star_history import parse_row


def minimum_work(h, leaves):
    """Lower bounds on visits and discards in any compatible binary tree."""
    depth = Counter(d for d, _ in leaves)
    opened = sum(flag for _, flag in leaves)
    count = splits = 0
    for j in range(max(depth, default=h), h, -1):
        count = (count + depth[j] + 1) // 2
        splits += count
    assert count + depth[h] <= 1
    discards = 1 + splits - len(leaves)
    assert discards >= 0
    return splits + opened + discards, discards


def test_minima():
    # All binary trees of height at most three. Allow even a parked
    # leaf above the depth cap, as a stronger combinatorial test.
    def all_trees(h):
        yield (), 1, 1
        yield ((h, False),), 0, 0
        yield ((h, True),), 1, 0
        if h < 3:
            children = list(all_trees(h + 1))
            for a, v, d in children:
                for b, w, e in children:
                    yield a + b, 1 + v + w, d + e

    total = 0
    for leaves, v, d in all_trees(0):
        lower_v, lower_d = minimum_work(0, leaves)
        assert lower_v <= v and lower_d <= d
        total += 1
    assert total == 21612


def grid_subset(jobs):
    # These are the exact quarter coordinates used by star_grid.grid().
    labels = {format(k / 4, ".17g"): k for k in range(-4, 5)}
    assert all(4 * Fraction(x) == k for x, k in labels.items())
    words = [tuple(labels[x] for x in z.split()[2::2]) for z in jobs]
    images = [star_orbits.canonical(q) for q in words]
    reps = sorted(set(images))
    assert len(reps) == 25629 and set(reps) <= set(words)
    _, left = star_orbits.partition(range(len(reps)))
    _, remaining = star_strip.partition(range(len(reps)))
    open_words = {reps[i] for i in left & remaining}
    current = set()
    valid = 0
    for row, q, t in zip(jobs, words, images, strict=True):
        if q[0] >= max(max(q), -1 - min(q)) and q[1] >= q[-1]:
            valid += 1
            if t in open_words:
                current.add(row)
    assert valid == 53502
    return current


def reassign(original, jobs):
    # One covering widened input per reachable round-two row suffices.
    groups = defaultdict(list)
    for row in jobs:
        tag, _, v = parse_row(row)
        groups[tag].append((v, row))
    out = set()
    for s in original:
        tag, _, x = parse_row(s)
        row = next(
            row
            for v, row in groups[tag]
            if all(v[i] <= x[i] <= x[i + 1] <= v[i + 1] for i in range(0, 14, 2))
        )
        out.add(row)
    return out


class Route:
    def __init__(self, archive):
        boxes, region = star_early.load(archive)
        _, remaining = star_early.partition(boxes, region)
        self.open = {
            1: {i - 20000 for i in remaining if i >= 20000},
            2: {i for i in remaining if i < 20000},
            3: star_r03.partition(archive)[3],
            4: set(),
        }
        star_r04.partition(archive)
        self.total_v = self.total_d = 0

    def begin(self, n, jobs):
        self.n = n
        assert len(set(jobs)) == len(jobs)
        if n == 1:
            self.active = grid_subset(jobs)
        if n == 3:
            self.active = reassign(self.active, jobs)
        assert self.active <= set(jobs)
        self.parts = self.visits = self.drops = 0
        self.used = {}
        self.inputs = len(jobs)

    def part(self, part, source, lines, owners, stack, visits, drops):
        flags = [s in self.active for s in source]
        self.used[part] = [flags[j] for j in owners]
        assert len(lines) == len(owners)
        minima = [
            minimum_work(int(s.split()[1]), stack.get(j, ()))
            for j, s in enumerate(source)
        ]
        assert (
            sum(v for v, d in minima) <= visits and sum(d for v, d in minima) <= drops
        )
        if not any(flags):
            return
        self.parts += 1
        self.visits += visits - sum(
            v for j, (v, d) in enumerate(minima) if not flags[j]
        )
        self.drops += drops - sum(d for j, (v, d) in enumerate(minima) if not flags[j])

    def finish(self, rows):
        reached = [x for p in range(48) for x in self.used[p]]
        assert len(reached) == len(rows)
        pending = {j for j in self.open[self.n] if reached[j]}
        print(
            f"Route {self.n}: {len(self.active)}/{self.inputs} inputs in {self.parts} parts, "
            f"at most {self.visits} visits, {self.drops} discards. "
            f"{sum(reached)} reached outputs, {len(pending)} carry on.",
            flush=True,
        )
        self.total_v += self.visits
        self.total_d += self.drops
        self.active = {rows[j] for j in pending}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive", type=Path)
    p.add_argument(
        "--replay",
        action="store_true",
        help="also run the independent integer proof drivers",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    test_minima()
    if args.replay:
        for script in [
            "star_orbits.py",
            "star_strip.py",
            "star_early.py",
            "star_r03.py",
            "star_chain.py",
        ]:
            cmd = [sys.executable, "-BS", str(HERE / script)]
            if script == "star_chain.py":
                cmd.append("--all")
            subprocess.run(cmd, check=True)
    else:
        print("Using the plans only. No integer replay requested.")
    audit = Route(args.archive)
    star_history.run(args.archive, audit)
    assert not audit.active
    print(
        "Conditional route bound:", audit.total_v, "visits,", audit.total_d, "discards."
    )


if __name__ == "__main__":
    main()
