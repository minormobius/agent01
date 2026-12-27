"""Grow a partial disk one shell at a time. See README.md."""

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from disk import disk

seed_path = here.parent / "sheets" / "hinged_8.json"
cut = len(disk(7)[1]) + disk(7)[0] - disk(6)[0]


def boundary(tri):
    left = {}
    right = {}
    for _, i, j in tri:
        if i in right or j in left:
            raise ValueError("forked boundary")
        left[j] = i
        right[i] = j
    return left, right


def jobs(T, start, points):
    """Give every interior vertex of an exposed ring arc a star to attempt.
    The same edge key reserves the same shared tip on either side.
    """
    left, right = boundary(T[start:])
    degree = Counter(v for f in T for v in f)
    new = {}

    def vertex(key):
        return new.setdefault(key, points + len(new))

    result = {}
    for v in sorted(left.keys() & right.keys()):
        l, r = left[v], right[v]
        if degree[v] not in (2, 3):
            raise ValueError(v)
        a, b = vertex(("edge", l)), vertex(("edge", v))
        p = vertex(("first", v))
        q = p if degree[v] == 3 else vertex(("last", v))
        result[v] = (v, l, r, a, b, p, q, 0)
    return result, len(new)


def rebuild(table, chosen, n):
    # List shared apices before the private link vertices.
    tips = {}
    middle = []
    for v in sorted(chosen):
        _, l, r, a, b, p, q, _ = table[v]
        tips[l] = (l, a, v)
        tips[v] = (v, b, r)
        middle.append((v, a, p))
        if p != q:
            middle.append((v, p, q))
        middle.append((v, q, b))
    fs = [tips[i] for i in sorted(tips)] + middle
    order = [t[1] for t in fs[: len(tips)]]
    order.extend(t[2] for t in middle)
    order = list(dict.fromkeys(order))
    ids = {i: n + j for j, i in enumerate(order)}
    return [tuple(ids.get(i, i) for i in f) for f in fs], len(tips), order


def grow(lib, path, seed, depth, angles, attempts, turns, limit):
    import ctypes
    import time

    import numpy as np

    run = ctypes.CDLL(str(lib.resolve())).layer
    run.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int, ctypes.c_void_p] + [
        ctypes.c_int
    ] * 5
    run.restype = None
    with seed_path.open() as f:
        data = json.load(f)
    X = np.array(data["P"])
    T = list(map(tuple, data["T"]))
    rng = np.random.default_rng(seed)
    start = cut
    path.mkdir(exist_ok=False)
    for layer in range(9, depth + 1):
        then = time.perf_counter()
        n = len(X)
        tab, slots = jobs(T, start, n)
        if not tab:
            break
        x = np.full((n + slots, 3), np.nan)
        x[:n] = X
        table = np.array(list(tab.values()), dtype=np.int32)
        rng.shuffle(table)
        t = np.asarray(T, dtype=np.int32)
        subseed = int(rng.integers(1 << 31))
        current = path / f"{layer}.json"
        run(
            x.ctypes.data,
            t.ctypes.data,
            len(t),
            table.ctypes.data,
            len(tab),
            subseed,
            angles,
            attempts,
            turns,
        )
        chosen = sorted(int(v[0]) for v in table if v[-1] == 1)
        fs, k, order = rebuild(tab, chosen, n)
        fail = Counter(map(int, table[:, -1]))
        print(
            layer,
            "eligible",
            len(tab),
            "closed",
            len(chosen),
            "fail",
            *[fail[-i] for i in [1, 2, 3]],
            "faces",
            len(fs),
            len(T) + len(fs),
            "sec",
            round(time.perf_counter() - then, 2),
            flush=True,
        )
        entry = {
            "layer": layer,
            "eligible": len(tab),
            "closed": chosen,
            "fail": [fail[-i] for i in [1, 2, 3]],
            "new": x[order].tolist(),
        }
        current.write_text(json.dumps(entry, separators=(",", ":"), allow_nan=False))
        if not chosen:
            break
        if len(T) + len(fs) >= limit:
            break
        X = np.vstack((X, x[order]))
        start = len(T) + k
        T += fs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("library", type=Path)
    parser.add_argument("directory", type=Path, help="must be new")
    parser.add_argument("--seed", type=int, default=71)
    parser.add_argument("--depth", type=int, default=43)
    parser.add_argument(
        "--budget",
        type=int,
        nargs=3,
        default=(12, 7, 3),
        metavar=("ANGLES", "PAIRS", "TURNS"),
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=1000000,
        help="stop after the first pass reaching this many faces",
    )
    args = parser.parse_args()
    if min(args.budget) <= 0 or args.seed < 0 or args.depth < 9 or args.limit <= 0:
        parser.error("Use positive budgets and limit, nonnegative seed, depth >= 9.")
    grow(args.library, args.directory, args.seed, args.depth, *args.budget, args.limit)
