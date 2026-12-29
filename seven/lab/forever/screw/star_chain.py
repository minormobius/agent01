"""Verify selected round-four cases and check four purported upper examples."""

import argparse
import os
import subprocess
import sys
from collections import Counter
from fractions import Fraction
from hashlib import sha256
from math import ceil
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_bounds import verify
from star_r04 import partition

# Zero-based in the 554 after the domain proofs. These sets only select search budgets.
MORE = {
    0,
    2,
    55,
    57,
    72,
    74,
    99,
    100,
    113,
    171,
    173,
    174,
    235,
    286,
    298,
    308,
    310,
    312,
    350,
    375,
    376,
    405,
    407,
    409,
    505,
    507,
    512,
    539,
}
WIDE = {99, 100, 113, 286, 298}
SOURCE = "069e2580be5913fa2ce46c8e3bfb23ce08af5772ca76e85ea6069e659c4a2ad4"
EXAMPLES = {213: (5000, 10000), 215: (50, 1000), 222: (5000, 1000), 527: (5000, 20000)}


def compile_checker(tmp):
    exe = str(Path(tmp) / "ordinary")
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
            str(HERE / "star_chain.cpp"),
            "-o",
            exe,
        ],
        check=True,
    )
    return exe


def cases(src):
    sample = (HERE / "star_samples.txt").read_text().splitlines()
    assert len(sample) == len(EXAMPLES)
    if src is not None:
        data = src.read_bytes()
        assert sha256(data).hexdigest() == SOURCE
        assert sample == [data.decode("ascii").splitlines()[i - 1] for i in EXAMPLES]
    requests = {}
    for (i, (radius, gap)), line in zip(EXAMPLES.items(), sample):
        b, *h = map(Fraction, line.split())
        assert len(h) == 7
        t = [round(x * 10**12) for x in h]
        box = " ".join(str(v) for y in t for v in [y - radius, y + radius])
        requests[i] = (ceil(b * 10**6) + 4763933 + gap, box)
    return requests


def run(exe, jobs, settings):
    lines = [f"{i} {target} {box}" for i, (target, box) in jobs.items()]
    data = "\n".join([str(len(lines)), *lines]) + "\n"
    result = subprocess.run(
        [exe, *map(str, settings)],
        check=False,
        input=data,
        text=True,
        capture_output=True,
        env={"OMP_NUM_THREADS": "4", **os.environ},
    )
    if result.stderr or result.returncode not in (0, 1):
        raise RuntimeError(f"verifier exited {result.returncode} {result.stderr}")
    seen = set()
    stats = Counter()
    open_ids = []
    depth = 0
    for line in result.stdout.splitlines():
        i, state, nodes, level = line.split()
        i = int(i)
        assert i in jobs and i not in seen and state in ("proved", "OPEN")
        seen.add(i)
        stats[state] += 1
        stats["visits"] += int(nodes)
        depth = max(depth, int(level))
        if state == "OPEN":
            open_ids.append(i)
    assert seen == set(jobs) and result.returncode == int(bool(open_ids))

    print(
        f"{stats['proved']} of {len(seen)} proved, {stats['visits']} visits, max depth {depth}.",
        flush=True,
    )
    if open_ids:
        print("Open indices", sorted(open_ids), flush=True)
        raise SystemExit(1)
    return result.stdout


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--archive", type=Path, help="compare the round-four archive with seven-data"
    )
    p.add_argument(
        "--source",
        type=Path,
        help="compare the four lines with sheets/corner_check.txt",
    )
    p.add_argument(
        "--samples", action="store_true", help="only check the four archived scores"
    )
    p.add_argument(
        "--log", type=Path, help="save a per-index report for the round-four run"
    )
    p.add_argument(
        "--group",
        choices=["526", "23", "5"],
        help="only replay this group of round-four chain cases",
    )
    p.add_argument(
        "--all",
        action="store_true",
        help="include the 1328 domain cases from star_r04.py",
    )
    args = p.parse_args()
    if sum(map(bool, [args.samples, args.group, args.all])) > 1:
        p.error("Choose one scope")
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    with TemporaryDirectory() as tmp:
        exe = compile_checker(tmp)
        run(exe, cases(args.source), (1, 96, 18))
        if args.samples:
            return
        other = partition(args.archive)["other"]
        assert WIDE < MORE < set(range(554)) and len(other) == 554
        groups = [
            (set(range(554)) - MORE, (3800, 56, 15, 10)),
            (MORE - WIDE, (1500000, 56, 15, 10)),
            (WIDE, (1500000, 56, 15, 500)),
        ]
        assert [len(g) for g, _ in groups] == [526, 23, 5]
        logs = []
        for ids, settings in groups:
            if args.group and args.group != str(len(ids)):
                continue
            jobs = {i: (4764940, other[i]) for i in sorted(ids)}
            logs.append(run(exe, jobs, settings))
        if args.log:
            args.log.write_text("".join(logs))
        if args.group:
            return
        print("All 554 chain cases passed.", flush=True)
    if args.all:
        cmd = [sys.executable, "-BS", str(HERE / "star_r04.py")]
        if args.archive:
            cmd += ["--archive", str(args.archive)]
        subprocess.run(cmd, check=True, env={"OMP_NUM_THREADS": "4", **os.environ})
        print("All 1882 round-four boxes passed.")
    else:
        print("Use --all to include the other 1328 boxes.")


if __name__ == "__main__":
    main()
