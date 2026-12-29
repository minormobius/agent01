"""Integer replay on whole starting boxes, quotiented by star symmetries."""

import argparse
from collections import Counter
from fractions import Fraction
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_bounds import verify
from star_chain import compile_checker, run
from star_grid import digest, grid

BUDGETS = {
    1: (1, 28, 9, 500, 2),
    2: (15, 28, 9, 500, 2),
    3: (150, 32, 12, 500, 2),
    4: (1500, 40, 14, 500, 2),
    5: (50000, 56, 15, 500, 9),
    6: (30000, 64, 16, 500, 10),
}


def canonical(t):
    """Quarter-height bin [i/4,(i+1)/4] negates to bin -1-i."""
    largest = max(max(t), -1 - min(t))
    out = ()
    for word in (t, tuple(-1 - i for i in t)):
        for i, a in enumerate(word):
            if a == largest:
                q = word[i:] + word[:i]
                out = max(out, q, (a,) + q[:0:-1])
    return out


def roots():
    data = list(grid())
    assert len(set(data)) == len(data) == 132665
    assert digest(data, 1) == "91b23c6a4c4c729c"
    # All endpoints output by grid() are exact multiples of a quarter.
    labels = {format(k / 4, ".17g"): k for k in range(-4, 5)}
    assert all(4 * Fraction(token) == k for token, k in labels.items())
    ways = Counter()
    original = set()
    for line in data:
        _k, depth, *tokens = line.split()
        assert depth == "20" and len(tokens) == 14
        word = tuple(labels[x] for x in tokens[::2])
        assert all(labels[x] == a + 1 for x, a in zip(tokens[1::2], word))
        original.add(word)
        ways[canonical(word)] += 1
    assert len(original) == 132665 and len(ways) == 25629
    assert ways.keys() <= original
    assert all(1 <= v <= 28 for v in ways.values())
    jobs = {}
    weights = {}
    for i, t in enumerate(sorted(ways)):
        assert canonical(t) == t
        jobs[i] = " ".join(str(b * 250000000000) for a in t for b in (a, a + 1))
        weights[i] = ways[t]
    return jobs, weights


def partition(jobs):
    remaining = set(jobs)
    layers = {}
    for line in (HERE / "star_orbits.plan").read_text().splitlines():
        code, *ids = map(int, line.split())
        assert code in BUDGETS and code not in layers
        assert ids and ids == sorted(set(ids)) and set(ids) <= remaining
        layers[code] = ids
        remaining.difference_update(ids)
    return layers, remaining


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--layer", type=int, help="replay only the selected layer")
    p.add_argument(
        "--open-input",
        type=Path,
        help="export omitted representatives without replaying proofs",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, weights = roots()
    layers, remaining = partition(jobs)
    print("132665 initial boxes in", len(jobs), "orbits.", flush=True)
    if args.open_input:
        with args.open_input.open("x") as f:
            print(len(remaining), file=f)
            for i in sorted(remaining):
                print(i, 4764940, jobs[i], file=f)
        print("Exported", len(remaining), "boxes. No proof replay requested.")
        return
    if args.layer is not None and args.layer not in layers:
        p.error("Unknown layer")
    done = set()
    with TemporaryDirectory() as tmp:
        exe = compile_checker(tmp)
        for code, ids in layers.items():
            if args.layer is None or args.layer == code:
                print("Layer", code, flush=True)
                run(exe, {i: (4764940, jobs[i]) for i in ids}, BUDGETS[code])
                done.update(ids)
    print(
        f"Verified {len(done)} orbits covering {sum(weights[i] for i in done)} original boxes."
    )


if __name__ == "__main__":
    main()
