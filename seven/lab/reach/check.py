"""Rebuild the disk from lists of complete stars. Certify unit lengths and embedding."""

import argparse
import json
import subprocess
import tempfile
from collections import Counter
from decimal import Decimal
from pathlib import Path

from advance import boundary, cut, here, jobs, rebuild, seed_path
from record import unpack, witness

# isort: split
# advance adds seven/lab to the import path.
import patch_exact as proof


def read(folder, depth):
    seed = json.loads(seed_path.read_text(), parse_float=Decimal)
    P = seed["P"]
    T = [tuple(f) for f in seed["T"]]
    prev = proof.topology(len(P), T)
    start = cut
    sizes = []
    for i, data in enumerate(unpack(folder), 9):
        if i > depth:
            break
        assert sum(data["fail"]) + len(data["closed"]) == data["eligible"]
        table, _ = jobs(T, start, len(P))
        chosen = data["closed"]
        assert chosen == sorted(set(chosen)) and set(chosen) <= table.keys()
        assert data["layer"] == i and data["eligible"] == len(table)
        new, k, ids = rebuild(table, chosen, len(P))
        assert len(data["new"]) == len(ids)
        old = len(P)
        P.extend(data["new"])
        loc = [set() for _ in ids]
        for f in new:
            for a in f:
                if a >= old:
                    loc[a - old].update(v for v in f if v < a)
        assert all(1 <= len(s) <= 3 for s in loc)
        prev.extend(sorted(s) for s in loc)
        start = len(T) + k
        T.extend(new)
        left, right = boundary(new[k:])
        arcs = 0
        longest = 0
        total = 0
        for x in right.keys() - left.keys():
            arcs += 1
            size = 0
            while x in right:
                x = right[x]
                size += 1
            longest = max(longest, size)
            total += size
        assert total == len(right)
        sizes.append((i, len(table), len(chosen), len(P), len(T)))
        print(*sizes[-1], arcs, longest, flush=True)
    counts = Counter(v for t in T for v in t)
    assert len(counts) == len(P) and max(counts.values()) == 7
    assert sum(x == 7 for x in counts.values()) == 3438 + sum(row[2] for row in sizes)
    assert len(P) - sum(map(len, prev)) + len(T) == 1
    print(
        len(P),
        sum(map(len, prev)),
        len(T),
        sum(x == 7 for x in counts.values()),
        flush=True,
    )
    # Each peeling step keeps precisely the vertices at distance at
    # least one more from the boundary. Only small interiors survive.
    live = {v for v in counts if counts[v] == 7}
    sizes = [len(P)]
    while live:
        sizes.append(len(live))
        remaining = live.copy()
        for a, b, c in T:
            if a not in live or b not in live or c not in live:
                remaining.discard(a)
                remaining.discard(b)
                remaining.discard(c)
        assert len(remaining) < len(live)
        live = remaining
    print("Centers by minimum boundary distance", sizes, flush=True)
    if folder == witness and depth >= 43:
        assert sizes == [808242, 240064, 5371, 244, 85, 29, 8, 1]
    return P, T, prev


def certify(path, depth, slow):
    P, T, prev = read(path, depth)
    X = proof.certify_lengths(P, prev, radius_digits=50)
    print("Unit positions certified", flush=True)
    if slow:
        proof.certify_pairs(X, T)
        return
    assert proof.G == 10**18
    with tempfile.TemporaryDirectory() as folder:
        engine = Path(folder) / "pairs"
        subprocess.run(
            ["g++", "-O3", "-std=c++17", here / "pairs.cpp", "-o", engine], check=True
        )
        with tempfile.TemporaryFile(mode="w+") as f:
            print(len(P), len(T), file=f)
            for p in X:
                print(*(c // 100 for c in p), file=f)
            for t in T:
                print(*t, file=f)
            f.seek(0)
            subprocess.run([engine], stdin=f, check=True)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Assertions must be enabled.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", nargs="?", default=witness, type=Path)
    parser.add_argument("--depth", type=int, default=10**9)
    parser.add_argument(
        "--python-pairs",
        action="store_true",
        help="Use the original, slower Python pair test",
    )
    args = parser.parse_args()
    certify(args.record, args.depth, args.python_pairs)
