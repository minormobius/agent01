"""Audit the result stream for the reconstructed early hulls. Order may vary."""

import sys
from collections import defaultdict
from pathlib import Path
from hashlib import sha256


def read(file):
    lines = file.read_text().splitlines()
    n = int(lines[0])
    assert n == len(lines) - 1 == 3111
    saved = {}
    for line in lines[1:]:
        i, t, b = line.split(" ", 2)
        assert int(i) not in saved and t == "4764940"
        saved[int(i)] = b
    return saved


def compare(file, src, archive):
    saved = read(file)
    sys.path.insert(0, str(src.resolve()))
    import star_early

    boxes, region = star_early.load(archive)
    layers, other = star_early.partition(boxes, region)
    owner = {k: box for layer in layers.values() for k, (members, box) in layer.items()}
    assert not other and owner == saved
    print("Archives and original driver match", len(saved), "hulls")


def summarize(file, results, plan):
    saved = read(file)
    group = {}
    for line in plan.read_text().splitlines():
        n, k, *_ = map(int, line.split())
        if n:
            assert k not in group
            group[k] = n
    assert set(group) == set(saved)
    seen = {}
    by = defaultdict(list)
    for row in results.read_text().splitlines():
        i, state, v, d = row.split()
        i, v, d = map(int, (i, v, d))
        assert (
            state == "proved"
            and i in saved
            and i not in seen
            and 0 <= v <= 1250000
            and 0 <= d <= 128
        )
        seen[i] = row
        by[group[i]].append((v, d))
    assert set(seen) == set(saved)
    print("early input", sha256(file.read_bytes()).hexdigest())
    print("layer count visits deepest")
    for n, val in sorted(by.items()):
        print(n, len(val), sum(v for v, d in val), max(d for v, d in val))
    print(
        "total",
        len(seen),
        sum(v for a in by.values() for v, d in a),
        max(d for a in by.values() for v, d in a),
    )
    for i in (20974, 21213, 20701, 21345, 0):
        print(seen[i])
    print(
        "output sorted by numeric id",
        sha256("".join(seen[k] + "\n" for k in sorted(seen)).encode()).hexdigest(),
    )


if __name__ == "__main__":
    (compare if sys.argv[1] == "compare" else summarize)(*map(Path, sys.argv[2:]))
