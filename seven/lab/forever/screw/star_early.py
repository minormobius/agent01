"""Check grouped integer proofs for outputs of the first two rounds."""

import argparse
import os
import subprocess
import sys
from gzip import decompress
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE, in_region, inputs
from star_bounds import verify
from star_chain import compile_checker, run

# The prefix 20000 distinguishes indices in round one from those in round two.
DATA = {
    1: (
        132665,
        1733,
        35,
        20000,
        "13ee6356855176880e6633ef88f57dcbd7d1ec2b39f380d162b3b21814473bd5",
    ),
    2: (
        1733,
        14304,
        360,
        0,
        "6848b0be327219e80354127124fe3709cec79c7dbba10089cc48125c1fb92a63",
    ),
}
BUDGETS = {
    1: (60, 40, 14, 500, 2),
    2: (1800, 56, 15, 500, 2),
    3: (20000, 56, 15, 500, 2),
    4: (40000, 56, 15, 500, 3),
    5: (60000, 56, 15, 500, 4),
    6: (90000, 56, 15, 500, 4),
    7: (1200000, 64, 16, 500, 9),
}


def load(archive=None):
    boxes, region = {}, set()
    for n, (received, remaining, inside, offset, digest) in DATA.items():
        folder = f"r{n:02d}"
        raw = decompress((HERE / f"star_{folder}.txt.gz").read_bytes())
        assert sha256(raw).hexdigest() == digest
        if archive:
            src = archive / "tmp/corner12" / folder
            assert raw == b"".join(
                (src / f"part-{j:03d}-of-048.txt").read_bytes() for j in range(48)
            )
        rows = inputs(raw, 48, received, remaining)
        members = {i + offset for i, row in enumerate(rows) if in_region(row)}
        assert len(members) == inside
        region.update(members)
        for i, row in enumerate(rows):
            v = tuple(map(int, row.split()))
            assert i + offset not in boxes
            assert all(-(10**12) <= a <= b <= 10**12 for a, b in zip(v[::2], v[1::2]))
            boxes[i + offset] = v
    return boxes, region


def hull(group):
    return tuple(
        (max if i % 2 else min)(a) for i, a in enumerate(zip(*group, strict=True))
    )


def partition(boxes, region):
    remaining = set(boxes) - region
    layers = {}
    owners = {}
    for line in (HERE / "star_early.plan").read_text().splitlines():
        code, *ids = map(int, line.split())
        if code == 0:
            # This row is covered by a previously listed hull, after
            # relabelling. Attach it to the same replay, with no change
            # to that hull or the coordinates sent to the verifier.
            target, source, sign, start, step = ids
            assert target in remaining and source in owners
            assert sign in (-1, 1) and step in (-1, 1) and 0 <= start < 7
            members, big = owners[source]
            v = boxes[target]
            for j in range(7):
                k = 2 * ((start + step * j) % 7)
                a, b = v[k : k + 2]
                if sign == -1:
                    a, b = -b, -a
                assert big[2 * j] <= a <= b <= big[2 * j + 1]
            members.append(target)
            remaining.remove(target)
            continue
        assert code in BUDGETS and ids and ids == sorted(set(ids))
        assert set(ids) <= remaining
        remaining.difference_update(ids)
        v = hull([boxes[j] for j in ids])
        for j in ids:
            q = boxes[j]
            assert all(v[i] <= q[i] <= q[i + 1] <= v[i + 1] for i in range(0, 14, 2))
        owners[ids[0]] = ids, v
        layers.setdefault(code, {})[ids[0]] = (ids, " ".join(map(str, v)))
    return layers, remaining


def report(covered):
    for n, (_, m, _, offset, _) in DATA.items():
        count = sum(i in covered for i in range(offset, offset + m))
        print(f"Round {n} verified {count} of {m}. {m - count} left.", flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--archive", type=Path, help="compare the snapshots with the original data"
    )
    choose = p.add_mutually_exclusive_group()
    choose.add_argument(
        "--round-one", action="store_true", help="verify the complete first output list"
    )
    choose.add_argument(
        "--round-two", action="store_true", help="verify the complete second output list"
    )
    choose.add_argument("--layer", type=int, help="replay a single layer alone")
    choose.add_argument(
        "--open-input",
        type=Path,
        help="export omitted individual boxes without replaying proofs",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    boxes, region = load(args.archive)
    layers, remaining = partition(boxes, region)
    if args.open_input:
        with args.open_input.open("x") as f:
            print(len(remaining), file=f)
            for i in sorted(remaining):
                print(i, 4764940, *boxes[i], file=f)
        print("Exported", len(remaining), "boxes. No proof replay requested.")
        return
    if args.layer is not None and args.layer not in layers:
        p.error("Unknown layer")
    focus = None
    if args.round_one or args.round_two:
        _, count, _, offset, _ = DATA[1 if args.round_one else 2]
        focus = set(range(offset, offset + count))
        assert not focus.intersection(remaining)
    covered = set()
    with TemporaryDirectory() as tmp:
        exe = compile_checker(tmp)
        for code, groups in sorted(layers.items()):
            if focus is not None:
                groups = {
                    i: item for i, item in groups.items() if focus.intersection(item[0])
                }
            if groups and (args.layer is None or args.layer == code):
                print("Layer", code, flush=True)
                run(
                    exe,
                    {i: (4764940, row) for i, (_, row) in groups.items()},
                    BUDGETS[code],
                )
                for ids, _row in groups.values():
                    covered.update(ids)
    if args.layer is None:
        subprocess.run(
            [sys.executable, "-BS", str(HERE / "star.py"), "--region"],
            env={"OMP_NUM_THREADS": "4", **os.environ},
            check=True,
        )
        covered.update(region)
        if focus is not None:
            assert focus <= covered
        else:
            assert covered == set(boxes) - remaining
    report(covered)


if __name__ == "__main__":
    main()
