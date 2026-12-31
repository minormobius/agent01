"""Propose changes to a strip and emit only a certificate passing exact replay."""

import argparse
import contextlib
import io
import json
from pathlib import Path
import subprocess
import sys

from long_straight_chain6 import halfturn
from long_straight_cover import Strip, Q, rat, sub, here


def emit(p):
    print(*(x.lo / Q for x in p))


def export(s, src, lock, depth, seed, steps, budget):
    """Feed a prefix, all later dependencies and a starting proposal to C++."""
    for patch in src[:lock]:
        s.grow(patch)
    n = len(s.rows)
    nf = len(s.faces)
    for patch in src[lock:]:
        s.grow(patch)
    while len(s.bounds) < depth + 2:
        s.band()
    span = 12
    off = span + 3
    assert all(abs(w) <= off for f in s.faces for t, w in f)
    print(n, len(s.rows), nf, span, off, seed, steps, budget)
    for w in range(-off, off + 1):
        y = [tuple(map(rat, x)) for x in [(1, 0, 0), (0, 1, 0), (0, 0, 1), (0, 0, 0)]]
        for t in reversed(range(abs(w))):
            y = halfturn(s.p, (s.i, s.j)[(t + (w < 0)) % 2], y)
        for a in y[:3]:
            emit(sub(a, y[3]))
        emit(y[3])
    for p in s.pos[:n]:
        emit(p)

    def send(f):
        print(*sum(f, ()))

    for f in s.faces[:nf]:
        send(f)
    for row in s.rows[n:]:
        print(len(row), end=" ")
        send(row)
    print(s.bounds[-2])
    h = sum(src[lock:], [])
    for t, p in enumerate(s.pos[n:]):
        print(int(p is not None))
        if p is not None:
            emit(p)
            print(h[t] if type(h[t]) == int else 0)
    for _ in range(len(s.rows) - len(s.pos)):
        print(0)


def main():
    if not __debug__:
        raise RuntimeError("Re-enable assertions to run exact replay")
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("case", type=int, choices=[0, 1], help="0 for A, 1 for B")
    cli.add_argument("--exe", required=True, type=Path)
    cli.add_argument(
        "--input", type=Path, help="Single-case guide array, such as a previous output"
    )
    cli.add_argument(
        "--prefix", type=int, help="Discard all guides after this many added bands"
    )
    cli.add_argument(
        "--lock", type=int, default=1, help="Number of added bands held fixed"
    )
    cli.add_argument("--steps", type=int, default=5000)
    cli.add_argument("--budget", type=int, default=370)
    cli.add_argument("--seed", type=int, default=623)
    args = cli.parse_args()
    if args.input:
        src = json.loads(args.input.read_text())
    else:
        src = json.loads((here / "long_straight_cover.json").read_text())[args.case]
    if args.prefix is not None:
        assert 0 <= args.prefix <= len(src)
        src = src[: args.prefix]
    complete = len(src) - int(bool(src) and None in src[-1])
    assert 0 <= args.lock <= complete and all(
        None not in band for band in src[:complete]
    )
    assert (
        0 <= args.seed < 2**31 and 0 <= args.steps < 2**31 and 0 < args.budget < 10**8
    )
    proposal = io.StringIO()
    s = Strip(args.case)
    with contextlib.redirect_stdout(proposal):
        export(s, src, args.lock, complete + 1, args.seed, args.steps, args.budget)
    proc = subprocess.run(
        [args.exe.resolve()],
        input=proposal.getvalue(),
        text=True,
        capture_output=True,
        check=True,
    )
    print(proc.stderr, end="", file=sys.stderr)
    for line in reversed(proc.stdout.splitlines()):
        x = json.loads(line.split(" ", 1)[1])
        bands = src[: args.lock]
        for u, v in list(zip(s.bounds, s.bounds[1:]))[args.lock + 1 :]:
            bands.append(x[: v - u])
            x = x[v - u :]
        assert not x
        if any(None in b for b in bands[:-1]):
            continue
        t = Strip(args.case)
        try:
            with contextlib.redirect_stdout(sys.stderr):
                for b in bands:
                    t.grow(b)
                t.check()
        except AssertionError as e:
            print("Failed exact replay", e, file=sys.stderr)
            continue
        print(json.dumps(bands, separators=(",", ":")))
        return
    raise RuntimeError("No accepted proposal")


if __name__ == "__main__":
    main()
