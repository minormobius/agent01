"""Integer V row proof with the second payments. Export any jobs left open."""

import argparse
import json
import subprocess
from gzip import decompress
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from star_transfers import HERE, check, read
from star_v_grid import GRID_SHA, compare, controls


def coefficients():
    raw = json.loads(decompress((HERE / "star_transfers.json.gz").read_bytes()))
    m = read("V", raw["V"])
    data = []
    for k in (1, 2):
        for x in m["V", k]:
            v = x * 10**12
            a, b = v // 1, -(-v // 1)
            assert a <= v <= b and b - a <= 1
            data.append(f"{a} {b}")
    assert len(data) == 310
    return "\n".join(data) + "\n"


def run(pole=False):
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "v")
        subprocess.run(
            [
                "g++",
                "-O3",
                "-std=c++17",
                "-fopenmp",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                str(HERE / "star_v_price.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        return subprocess.check_output(
            [exe] + (["--pole"] if pole else []), input=coefficients(), text=True
        )


def verify(report, lab=None):
    raw = decompress((HERE / "star_v_grid.txt.gz").read_bytes())
    assert sha256(raw).hexdigest() == GRID_SHA
    lines = report.splitlines()
    cells, left = compare(raw, "\n".join(lines[: 8**5]))
    if lab:
        controls(lab, left)
    rows = iter(lines[8**5 :])
    for size, budget in [(1, 4000), (2, 12000)]:
        done = set()
        visits = cost = 0
        for j in sorted(left):
            table, i, ok, n = map(int, next(rows).split())
            assert size == table and j == i and ok in (0, 1) and 1 <= n <= budget + 1
            visits += n
            if ok:
                assert n <= budget
                done.add(i)
                cost += n
        print(
            f"Layer {size} passed {len(done)} of {len(left)}, {cost} successful visits, {visits} overall."
        )
        assert (len(done), cost, visits) == {
            1: (560, 170598, 347517),
            2: (124, 297558, 466030),
        }[size]
        left -= done
    assert next(rows, None) is None
    print(f"{785 - len(left)} of 785 passed the price test. {len(left)} still open.")
    return cells, left


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--lab",
        type=Path,
        help="compare with seven/lab at 3b2dd80d and test the listed V locations",
    )
    p.add_argument(
        "--remaining", type=Path, help="write the surviving original V grid lines"
    )
    p.add_argument(
        "--pole",
        action="store_true",
        help="only check the polar example and neighbourhoods",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check(args.lab)
    if args.pole:
        if args.remaining:
            p.error("Choose either --pole or --remaining")
        run(True)
        return
    cells, left = verify(run(), args.lab)
    if args.remaining:
        with args.remaining.open("x") as f:
            for j in sorted(left):
                print(cells[j], file=f)


if __name__ == "__main__":
    main()
