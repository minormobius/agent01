"""Follow the forced root at 590 during every surviving turn of 591."""

from itertools import product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_turn592 import (reduce592, enclose, reduce551, finish, together,
                                   complete, repair, start, read, scope, tests, trial,
                                   filters, reject, clash, adjacent, blocked, complement,
                                   PAIRS, QUARTETS, Q)
from long_straight_turn569 import coordinates
from long_straight_locks6 import paired

TURNS = [[1, -1, 0, 125], [1, 1, 0, 32]]


def kernel(p, f, rows, bridges, bits):
    assert bits in (40, 44)
    assert all(max(r) <= 618 for r in bridges)
    trial(f, 235, 591, 588, 617, rows + bridges)
    lines = coordinates(p, bits)
    for group in (rows, bridges):
        lines.append([len(group)])
        lines.extend(group)
    # All possible left bridge angles. The only discarded points are
    # coincidences of a new tip with its distinct old opposite.
    circle = [[d, s, 0, 1000] for d, s in product([1, -1], repeat=2)]
    jobs = list(product(TURNS, circle, [[1, -1, 0, 16]]))
    lines.append([len(jobs)])
    for job in jobs:
        lines.extend(job)
    data = "".join(" ".join(map(str, row)) + "\n" for row in lines)
    source = Path(__file__).with_suffix(".cpp")
    with TemporaryDirectory() as tmp:
        exe = Path(tmp)/"turn"
        flags = ["-O3"] if bits == 40 else ["-O2", "-ftrapv", "-DSEVEN_FINE_GRID"]
        subprocess.run(["g++", *flags, "-std=c++20", source, "-o", exe], check=True)
        result = subprocess.run([exe], input=data, text=True, stdout=subprocess.PIPE, check=True)
    counts = tuple(map(int, result.stdout.split()))
    print("jobs, visits, empty, early contacts, both roots excluded", counts)
    expected = (8, 31820, 19, 4562, 11333) if bits == 40 else (8, 31858, 19, 4565, 11349)
    assert counts == expected


def force590(q, g):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    (edge, cases, keep), witnesses, extra, bridges, right = read("turn590")
    assert edge == [115, 235, 591] and tuple(edge) in f
    assert keep == [[-1, -1, 128, 159], [1, -1, 0, 125], [1, 1, 0, 600]]
    pool = [r for r in f if {590, 591}.isdisjoint(r)] + [(115, 235, 617)]
    tests(pool, cases)
    print("old 591 filter", blocked(p, edge, cases, complement(keep), tip=617))
    used = set(edge[:2]).union(*cases) - {617}
    unit = Q//1000
    for d, s, lo, hi, i in [(-1, -1, 128, 159, 0), (1, 1, 32, 600, 2)]:
        used |= adjacent(p, f, edge, (d, s, lo*unit, hi*unit),
                         [590, 234, witnesses[i]], test=paired)
    # The sign uses (234 - 115) cross (591 - 115) in both implementations.
    all_cases = sum(witnesses, [])
    for d, s, lo, hi in TURNS:
        used |= adjacent(p, f, edge, (d, s, lo*unit, hi*unit),
                         [590, 234, all_cases], signs=(-1,), test=paired)

    (a, b, joint), (left, _, other) = read("pair6")[2:4]
    assert a[0] == [235, 591, 115] and b[0] == [235, 588, 116]
    assert b[2] == [[-1, -1, 291, 422], [1, -1, 0, 16]]
    assert all({590, 591}.isdisjoint(r) for r in b[1])
    tests(f+[(235, 588, 617)], b[1])
    print("235 right filter", blocked(p, b[0], b[1], complement(b[2]), tip=617))
    for bits in (40, 44):
        kernel(p, f, joint + extra, bridges, bits)
    used |= set(a[0]+b[0]).union(*b[1], *joint, *extra, *bridges) - {590, 591, 617, 618, 619}

    assert left[0] == [236, 589, 116] and right[0] == [236, 388, 117]
    assert left[2] == [[-1, 1, 511, 616], [1, -1, 701, 881], [1, 1, 0, 108]]
    assert all(590 not in r for r in left[1]+right[1])
    cuts = [-125, -85, -45, -5, 32]
    for l, h in zip(cuts, cuts[1:]):
        filters(enclose(p, edge, l, h), f, left, right)
    other = [r for r in other if {590, 591}.isdisjoint(r)]
    rows = trial(f, 236, 589, 388, 617, other)
    reject(p, left, right, rows, [left[2][0], left[2][2], [1, -1, 701, 755]], right[2])
    clash(p, f, (b[0], tuple(b[2][0])), (left[0], (1, -1, 755, 881)))
    used |= scope([left, right, other]) - {591}
    assert len(used) == 43 and used <= set(range(617)) and used.isdisjoint({590, 591})
    print("required change among", len(used), sorted(used))
    return used


def reduce590(q, g, groups):
    used = force590(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    quartets = [b for b in QUARTETS if {464, 534, 550}.isdisjoint(b)]
    pairs = [a for a in PAIRS if a[0] in (552, 588)]
    expected = {tuple(sorted(a+b)) for a in pairs for b in quartets}
    print("after turning 591", *map(len, out))
    assert len(expected) == 16 and {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [22, 16]
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce590(q, g, reduce592(q, g, reduce551(q, g, finish(q, g))))
