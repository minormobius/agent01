"""Cross-check the old run's bookkeeping. Does not replay the numerical filters."""

import json
import re
import sys
from collections import defaultdict
from fractions import Fraction as F
from hashlib import sha256
from math import ceil, floor, log2, prod
from pathlib import Path

from star_grid import digest, grid, shuffled


def widened(lines):
    # The r02 -> r03 job generator widens thin sides and merges by inclusion.
    groups = defaultdict(list)
    for line in lines:
        tag, _depth, *values = line.split()
        x = tuple(map(float, values))
        step = 2.0 ** ceil(log2(max(b - a for a, b in zip(x[::2], x[1::2])) / 32))
        y = []
        for a, b in zip(x[::2], x[1::2]):
            y.extend(
                (max(-1.0, floor(a / step) * step), min(1.0, ceil(b / step) * step))
                if b - a < step
                else (a, b)
            )
        groups[tag].append((x, tuple(y)))

    def contains(box, small):
        return all(
            box[j] <= small[j] and box[j + 1] >= small[j + 1] for j in range(0, 14, 2)
        )

    def order(z):
        return -prod(b - a for a, b in zip(z[::2], z[1::2])), z

    for tag, pairs in groups.items():
        keep = []
        for y in sorted({wide for x, wide in pairs}, key=order):
            if not any(contains(z, y) for z in keep):
                keep.append(y)
        assert all(any(contains(z, x) for z in keep) for x, _ in pairs)
        for z in keep:
            yield tag + " 60 " + " ".join(format(v, ".17g") for v in z)


def parse_row(s):
    tag, d, *vals = s.split()
    v = tuple(map(float, vals))
    assert len(v) == 14 and all(-1 <= x <= y <= 1 for x, y in zip(v[::2], v[1::2]))
    return tag, int(d), v


def max_j2(a, b, c, d):
    # Concave quadratic on a rectangle. Test the stationary point
    # if present, and the four edge maxima (including endpoints).
    a, b, c, d = map(F, (a, b, c, d))
    pairs = [(x, max(c, min(d, x / 2))) for x in (a, b)]
    pairs.extend((max(a, min(b, y / 2)), y) for y in (c, d))
    if a <= 0 <= b and c <= 0 <= d:
        pairs.append((0, 0))
    return max(F(3, 4) - x * x - y * y + x * y for x, y in pairs)


def check_queue(
    source, lines, visited, finished, opened, maximum, cap, r, part, observer=None
):
    by_tag = defaultdict(list)
    for i, s in enumerate(source):
        tag, d, v = parse_row(s)
        assert 20 <= d <= cap and all(x < y for x, y in zip(v[::2], v[1::2]))
        assert all(x == 0 or abs(x) >= 2.0**-100 for x in v)
        assert all(a >= 0 or b <= 0 for a, b in zip(v[::2], v[1::2]))
        by_tag[tag].append((i, d, v))
    # A visit removes one node. A split pushes two, a depth stop
    # parks one. Every other visit is a discard.
    assert opened == sum(s.startswith("O ") for s in lines)
    splits, rem = divmod(visited - opened + len(lines) - len(source), 2)
    drops = visited - opened - splits
    assert rem == 0 and min(splits, drops) >= 0
    assert len(source) + splits == drops + len(lines)
    prev = -1
    mass = defaultdict(int)
    stack = defaultdict(list)
    owners = []
    flat = outside = 0
    for k, s in enumerate(lines):
        op = s.startswith("O ")
        label, d, v = parse_row(s.removeprefix("O "))
        assert 20 <= d <= cap and (not op or d == cap == maximum)
        collapsed = [j for j in range(0, 14, 2) if v[j] == v[j + 1]]
        if collapsed:
            # trim can raise the lower end above the old upper end.
            # When that happens the worker sets the upper equal to it.
            (axis,) = collapsed
            assert r == 2
            assert (part, k, axis // 2) in {
                (10, 84, 4),
                (12, 154, 3),
                (13, 433, 6),
                (21, 1, 4),
                (31, 1, 3),
            }
            flat += 1
            assert any(
                max_j2(v[axis], v[axis + 1], v[t], v[t + 1]) < -F(2, 10**14)
                for t in ((axis + 2) % 14, (axis - 2) % 14)
            )
        parents = [
            (i, depth, u)
            for i, depth, u in by_tag[label]
            if depth <= d
            and all(
                u[j] <= v[j] and (v[j + 1] <= u[j + 1] or j in collapsed)
                for j in range(0, 14, 2)
            )
        ]
        assert len(parents) == 1, (r, part, k)
        i, depth, u = parents[0]
        owners.append(i)
        if collapsed and v[axis] > u[axis + 1]:
            assert part != 13
            outside += 1
            # Even allowing every original height on the collapsed
            # axis cannot repair the pair with its reported neighbour.
            assert any(
                max_j2(u[axis], u[axis + 1], v[t], v[t + 1]) < -F(7, 10**13)
                for t in ((axis + 2) % 14, (axis - 2) % 14)
            )
        assert i >= prev and (depth == d or d <= maximum + 1)
        if depth == d:
            assert v == u
        prev = i
        mass[i] += 1 << (cap - d)
        assert mass[i] <= 1 << (cap - depth)
        stack[i].append((d, op))
    assert len(stack) == len(source) - finished
    for items in stack.values():
        # Each root saves its LIFO stack, followed by all parked leaves.
        # Only the final two pending siblings may have equal depths.
        assert items == sorted(items)
        pending = [d for d, op in items if not op]
        assert len(set(pending[:-1])) == len(pending[:-1])
    if observer is not None:
        observer.part(part, source, lines, owners, stack, visited, drops)
    return splits, drops, opened, flat, outside


def run(root, observer=None):
    jobs = list(grid())
    assert len({v.split()[0] for v in jobs}) == len(jobs) == 132665
    assert digest(jobs, 1) == "91b23c6a4c4c729c"
    cumulative = [0] * 3
    for r in range(1, 8):
        if r == 3:
            jobs = list(widened(jobs))
        audit = observer if r <= 4 else None
        if audit is not None:
            audit.begin(r, jobs)
        code = digest(jobs, r)
        ordered = shuffled(jobs, r)
        total = 0
        tally = [0] * 5
        work = root / "runs" / f"out-{r + 16:02d}"
        outputs = root / "tmp" / "corner12" / f"r{r:02d}"
        files = {}
        for logfile in sorted(work.glob("*/*.log")):
            log = logfile.read_text()
            cmd = log.splitlines()[0].removeprefix("$ ")
            args = cmd.split()
            assert args[2:5] == ["0.25", "0.001", str(r)]
            part = int(args[5])
            assert args[6] == "48" and args[8:10] == [
                "seven/lab/sheets/corner_box.rule",
                "corner12",
            ]
            assert args[10:] == (["none"] if r < 3 else ["2"])
            status = json.loads(logfile.with_name("status.json").read_text())["status"][
                int(logfile.stem)
            ]
            assert status["cmd"] == cmd and status["code"] == 0 and not status["cut"]
            assert part not in files and 0 <= part < 48
            source = ordered[part::48]
            count = len(source)
            assert (
                args[1]
                == "seven/lab/corner_"
                + ("pool" if r <= 2 else "guard" if r <= 6 else "fine")
                + ".py"
            )
            if r >= 3:
                assert (
                    "cuts " + ("70bcccfb6b41be1c" if r < 7 else "d1b7bc7e647538d0")
                    in log
                )
            assert f"{len(jobs)} boxes in the list ({code}), {count} here;" in log
            assert "e6fbd2f4229dd2c1" in log and "rule b038cac2cce5e51a" in log
            assert "UNSOUND" not in log and "SOUND " in log
            match = re.search(
                r"WORK in (\d+) finished (\d+) left (\d+) open (\d+) visits (\d+) deepest (\d+)",
                log,
            )
            assert match is not None, logfile
            inp, finished, left, opened, visits, deepest = map(int, match.groups())
            total += visits
            assert inp == count and finished <= count and opened <= left
            lines = (outputs / f"part-{part:03d}-of-048.txt").read_text().splitlines()
            assert lines.pop() == f"END in {count} left {left}" and len(lines) == left
            counts = check_queue(
                source,
                lines,
                visits,
                finished,
                opened,
                deepest,
                160 if r < 3 else 200,
                r,
                part,
                audit,
            )
            tally = [a + b for a, b in zip(tally, counts)]
            files[part] = [s.removeprefix("O ") for s in lines]
        assert len(files) == 48
        nxt = [s for part in range(48) for s in files[part]]
        print(
            "round",
            r,
            code,
            len(jobs),
            "in",
            total,
            "visits",
            len(nxt),
            "out",
            len({x.split()[0] for x in nxt}),
            "grid ids",
            flush=True,
        )
        assert tally[3:] == ([5, 4] if r == 2 else [0, 0])
        print(
            tally[0],
            "splits,",
            tally[1],
            "discards,",
            tally[2],
            "parked,",
            tally[3],
            "collapsed,",
            tally[4],
            "outside",
            flush=True,
        )
        cumulative = [a + b for a, b in zip(cumulative, tally[:3])]
        if r == 4:
            assert cumulative == [217816427, 217935418, 2375]
            assert sum(cumulative) == 435754220
        if audit is not None:
            audit.finish(nxt)
        jobs = nxt
    data = b"".join(p.read_bytes() for p in sorted(outputs.glob("part*.txt")))
    assert (
        sha256(data).hexdigest()
        == "eb23bf22889d9d1e0387778db3230ca71a6b97a7c301ff4b234135cb9f2c2093"
    )
    assert len(jobs) == 4148


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    run(Path(sys.argv[1]))
