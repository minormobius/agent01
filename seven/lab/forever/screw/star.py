"""Replay the exact checks on Claude's ordinary-row jobs. See star.md."""

import argparse
import os
import subprocess
from collections import Counter
from fractions import Fraction
from gzip import decompress
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from star_grid import digest, grid

HERE = Path(__file__).resolve().parent
R06 = "b48c05105dd5a1c864fd840d41636b360822956ead713f42f9901d0f4b4d570b"
R07 = "eb23bf22889d9d1e0387778db3230ca71a6b97a7c301ff4b234135cb9f2c2093"
SCALE = 10**12
BOUNDS = (
    [(863000, 884000), (683000, 697000), (-265000, -250000)]
    + [(-31250, 31250)] * 3
    + [(0, 36000)]
)
REGION = [v * (SCALE // 10**6) for pair in BOUNDS for v in pair]


def enclose(token, upper):
    # Enclose both the printed decimal and the binary64 it round-trips to.
    x = Fraction(token)
    y = Fraction.from_float(float(token))
    if upper:
        return -int((-max(x, y) * SCALE) // 1)
    return int((min(x, y) * SCALE) // 1)


def inputs(data, parts, received, remaining):
    result = []
    counts = Counter()
    in_total = n_end = start = 0
    for i, line in enumerate(data.decode("ascii").splitlines(), 1):
        if line.startswith("END"):
            a, b, n, c, k = line.split()
            assert [a, b, c] == ["END", "in", "left"] and i - start - 1 == int(k)
            in_total += int(n)
            n_end += 1
            start = i
            continue
        job, depth, *limits = line.removeprefix("O ").split()
        assert 20 <= int(depth) <= 200 and len(limits) == 14
        counts[job] += 1
        values = [enclose(s, j % 2) for j, s in enumerate(limits)]
        result.append(" ".join(map(str, values)))
    assert n_end == parts and in_total == received and len(result) == remaining
    assert start == len(result) + n_end
    print(
        n_end,
        "parts,",
        in_total,
        "received,",
        len(result),
        "remaining,",
        len(counts),
        "original grid ids",
        flush=True,
    )
    return result


def in_region(line):
    q = list(map(int, line.split()))
    return (
        all(q[j] >= REGION[j] and q[j + 1] <= REGION[j + 1] for j in range(0, 14, 2))
        and q[3] - q[4] <= 953 * (SCALE // 1000)
        and 5 * q[3] + q[13] <= 5 * 699 * (SCALE // 1000)
    )


def jobs(archive):
    prior = decompress((HERE / "star_r06.txt.gz").read_bytes())
    assert sha256(prior).hexdigest() == R06
    data = decompress((HERE / "star_r07.txt.gz").read_bytes())
    assert sha256(data).hexdigest() == R07
    result = inputs(prior, 48, 2213, 3436)
    result.extend(inputs(data, 48, 3436, 4148))
    if archive:

        def read(path, count):
            return b"".join(
                (
                    archive / "tmp" / path / f"part-{j:03d}-of-{count:03d}.txt"
                ).read_bytes()
                for j in range(count)
            )

        earlier = inputs(read("corner12/r05", 48), 48, 1882, 2213)
        covered = sum(map(in_region, earlier))
        assert covered == 2017
        print(covered, "of", len(earlier), "round 5 boxes inside region", flush=True)
        assert read("corner12/r06", 48) == prior
        assert read("corner12/r07", 48) == data
        more = inputs(read("rows1/N/r01", 8), 8, 4148, 3368)
        result.extend(more)
    assert all(map(in_region, result))
    return str(len(result)) + "\n" + "\n".join(result) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--archive", type=Path, help="root of the pinned seven-data export"
    )
    parser.add_argument(
        "--region",
        action="store_true",
        help="prove the continuous region in star.md independently of all archives",
    )
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    if args.region:
        if args.archive:
            parser.error("--region is independent of --archive")
        request = "1\n" + " ".join(str(v) for v in REGION) + "\n"
    elif args.archive:
        from star_history import run

        run(args.archive)
    else:
        initial = list(grid())
        fingerprint = digest(initial, 1)
        assert len(set(initial)) == len(initial) == 132665
        assert fingerprint == "91b23c6a4c4c729c"
        print(len(initial), "grid jobs, input", fingerprint, flush=True)
    if not args.region:
        request = jobs(args.archive)
    with TemporaryDirectory() as folder:
        exe = str(Path(folder) / "ordinary")
        subprocess.run(
            [
                "g++",
                "-std=c++17",
                "-O3",
                "-fopenmp",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                "-Wall",
                "-Wextra",
                "-Werror",
                str(HERE / "star.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        cmd = [exe, "--region"] if args.region else [exe]
        subprocess.run(
            cmd,
            input=request,
            text=True,
            check=True,
            env={"OMP_NUM_THREADS": "4", **os.environ},
        )


if __name__ == "__main__":
    main()
