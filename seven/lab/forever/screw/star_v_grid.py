"""Check coverage of Claude's second V grid and prune it by interval geometry."""

import argparse
import subprocess
from collections import Counter
from fractions import Fraction
from gzip import decompress
from hashlib import sha256
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory

from star_grid import label
from star_transfers import HERE, check

GRID_SHA = "90df87cac0eafd646432e54a1953ce1ba9b03941fd22f505437e4e9d6128ebc3"
CHECK_SHA = "3582fb6cfe7f362c36807ba05def43d5351e2265e40922e811f0f00545cf39e4"


def index(digits):
    z = 0
    for i in digits:
        assert 0 <= i < 8
        z = 8 * z + i
    return z


def grid(raw):
    rows = {}
    for s in raw.decode("ascii").splitlines():
        tag, depth, *w = s.split()
        assert depth == "15" and len(w) == 10
        bounds = [4 * Fraction(x) for x in w]
        assert all(x.denominator == 1 for x in bounds)
        t = [int(x) for x in bounds[::2]]
        assert [a + 1 for a in t] == bounds[1::2]
        assert label(t) == tag
        j = index([x + 4 for x in t])
        assert j not in rows
        rows[j] = s
    return rows


def controls(lab, kept):
    data = (lab / "sheets/row_V.check").read_bytes()
    assert sha256(data).hexdigest() == CHECK_SHA
    rows = data.decode().splitlines()
    assert len(rows) == 600
    for s in rows:
        _score, *x = map(Fraction, s.split())
        assert len(x) == 5
        if x[1] < x[3]:
            x.reverse()
        choices = [[i for i in range(8) if i - 4 <= 4 * q <= i - 3] for q in x]
        assert any(index(t) in kept for t in product(*choices))
    print("All 600 listed samples locate in retained boxes after reflection.")


def compare(raw, report):
    cells = grid(raw)
    assert len(cells) == 3044
    lines = [tuple(map(int, x.split())) for x in report.splitlines()]
    assert len(lines) == 8**5
    counts = Counter(why for why, n in lines)
    visits = sum(n for why, n in lines)
    first = {j for j, (why, n) in enumerate(lines) if why in (0, 7)}
    kept = {j for j, (why, n) in enumerate(lines) if why == 0}
    assert first <= cells.keys()
    assert counts == {1: 10752, 2: 10822, 3: 5364, 5: 2719, 6: 82, 7: 2244, 0: 785}
    assert visits == 268942 and len(first) == 3029
    print(
        len(cells), "worker boxes,", len(first), "after initial geometry, none missing."
    )
    print(visits, "subdivision visits,", len(kept), "retained quarter boxes.")
    return cells, kept


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--lab",
        type=Path,
        help="compare with seven/lab at 3b2dd80d and test 600 sample locations",
    )
    p.add_argument(
        "--grid", type=Path, help="compare a local grid output against the snapshot"
    )
    p.add_argument(
        "--remaining", type=Path, help="write the surviving original grid lines"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check(args.lab)
    raw = decompress((HERE / "star_v_grid.txt.gz").read_bytes())
    assert sha256(raw).hexdigest() == GRID_SHA
    if args.grid:
        assert grid(args.grid.read_bytes()) == grid(raw)
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "grid")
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
                str(HERE / "star_v_grid.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        report = subprocess.check_output([exe], text=True)
    cells, kept = compare(raw, report)
    if args.lab:
        controls(args.lab, kept)
    if args.remaining:
        with args.remaining.open("x") as f:
            for j in sorted(kept):
                print(cells[j], file=f)


if __name__ == "__main__":
    main()
