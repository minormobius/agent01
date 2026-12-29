"""Replay the integer proofs for all round-three outputs. The plan selects inputs only."""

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

DIGEST = "63631b4734486c941ea65d90064fa2cd8f80aa746e263b9e1f221c72619907a7"
SETTINGS = {
    1: (120, 40, 14, 500),
    2: (1800, 56, 15, 500),
    3: (30000, 56, 15, 500),
    4: (240000, 56, 15, 10),
    5: (1100000, 56, 15, 500),
    6: (30000, 56, 15, 500, 1),
    7: (30000, 56, 15, 500, 2),
    8: (85000, 56, 15, 500, 2),
    9: (240000, 56, 15, 500, 2),
    10: (1100000, 56, 15, 500, 2),
    11: (240000, 56, 15, 500, 2),
}


def lower_half(boxes):
    """Validate both relabellings and return the complement of the 821 half."""

    def rays(i):
        w = tuple(map(int, boxes[i].split()))
        assert len(w) == 14
        return list(zip(w[::2], w[1::2]))

    def reverse(i, start):
        z = rays(i)
        return [z[(start - j) % 7] for j in range(7)]

    q = rays(344)
    assert reverse(641, 0) == q
    small = reverse(821, 3)
    assert all(a <= c <= d <= b for (a, b), (c, d) in zip(q, small, strict=True))
    assert small[1][0] == 437500000000
    assert q[1][0] == 375000000000
    assert q[1][1] == small[1][1]
    assert all(q[j] == small[j] for j in range(7) if j != 1)
    assert q[1][1] == 500000000000
    q[1] = (q[1][0], small[1][0])
    return " ".join(str(v) for pair in q for v in pair)


def partition(archive=None):
    raw = decompress((HERE / "star_r03.txt.gz").read_bytes())
    assert sha256(raw).hexdigest() == DIGEST
    if archive:
        folder = archive / "tmp/corner12/r03"
        assert raw == b"".join(
            (folder / f"part-{j:03d}-of-048.txt").read_bytes() for j in range(48)
        )
    boxes = inputs(raw, 48, 2512, 2672)
    region = {i for i, s in enumerate(boxes) if in_region(s)}
    assert len(region) == 715
    remaining = set(range(2672)) - region
    layers = {}
    for line in (HERE / "star_r03.plan").read_text().splitlines():
        num, *ids = map(int, line.split())
        assert num in SETTINGS and num not in layers
        assert ids and ids == sorted(set(ids)) and set(ids) <= remaining
        remaining -= set(ids)
        layers[num] = ids
    if 11 in layers:
        # Layer 11 covers only the lower half of 344. Its upper
        # half must already have a full proof, separately, as 821.
        assert layers[11] == [344] and 821 not in remaining
        lower_half(boxes)
        assert 641 in remaining
        remaining.remove(641)
    return boxes, region, layers, remaining


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--archive", type=Path, help="compare the snapshot with the original data"
    )
    p.add_argument("--layer", type=int, help="replay one layer alone")
    p.add_argument(
        "--open-input", type=Path, help="write the uncovered boxes for another C++ pass"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    boxes, region, layers, remaining = partition(args.archive)
    if args.open_input:
        rows = [f"{i} 4764940 {boxes[i]}" for i in sorted(remaining)]
        with args.open_input.open("x") as f:
            print(len(rows), *rows, sep="\n", file=f)
        print(
            f"Exported {len(rows)} boxes outside the plan. No proof replay requested."
        )
        return
    if args.layer is None:
        assert not remaining, "Incomplete round-three cover"
    if args.layer is not None and args.layer not in layers:
        p.error("Unknown layer")
    with TemporaryDirectory() as tmp:
        exe = compile_checker(tmp)
        for num, ids in layers.items():
            if args.layer is None or args.layer == num:
                print("Layer", num, flush=True)
                if num == 11:
                    print("Testing the closed lower half of 344 only.", flush=True)
                rows = {
                    i: (4764940, lower_half(boxes) if num == 11 else boxes[i])
                    for i in ids
                }
                run(exe, rows, SETTINGS[num])
    if args.layer is None:
        subprocess.run(
            [sys.executable, "-BS", str(HERE / "star.py"), "--region"],
            env={"OMP_NUM_THREADS": "4", **os.environ},
            check=True,
        )
        print(
            f"Including {len(region)} in the base region, {len(boxes) - len(remaining)} of {len(boxes)} covered. {len(remaining)} left."
        )


if __name__ == "__main__":
    main()
