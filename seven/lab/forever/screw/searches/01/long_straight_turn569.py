"""The last four supports fail even with a continuous turn at old 569."""

from itertools import combinations, product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_pairfour import (narrow, repair_pair, cost, verify, together, start,
                                    complete, repair, read, tests, scope, trial)
from long_straight_cost6 import requirements, exclude_small
from long_straight_gates import blocked
from long_straight_paths import complement, ray
from long_straight_swing import adjacent
from check import Q, add


def coordinates(p, bits=40):
    # Enclose the Python intervals on a coarser binary grid.
    lines = []
    for v in p:
        row = []
        for x in v:
            lo, hi = (x.lo << bits)//Q, -((-x.hi << bits)//Q)
            assert lo*Q <= x.lo << bits <= x.hi << bits <= hi*Q
            row.extend((lo, hi))
        lines.append(row)
    return lines


def run_native(p, cases, crossings, prior, jobs, *, fine=False):
    lines = coordinates(p, 44 if fine else 40)
    for group in (cases, crossings):
        lines.append([len(group)])
        lines.extend(group)
    lines.extend([prior, [len(jobs)]])
    for h, l, r in jobs:
        lines.extend((h, l, r))
    data = "".join(" ".join(map(str, line)) + "\n" for line in lines)
    source = Path(__file__).with_suffix(".cpp")
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/"turn"
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", binary], check=True)
        result = subprocess.run([binary], input=data, check=True, text=True, stdout=subprocess.PIPE)
    counts = tuple(map(int, result.stdout.split()))
    print("jobs, visits, empty, bridge contacts, both roots excluded", counts)
    return counts


def native(p, cases, crossings, prior, jobs, *, free551=False):
    counts = run_native(p, cases, crossings, prior, jobs)
    expected = (18, 121382, 2, 695, 60003) if free551 else (18, 120778, 2, 674, 59722)
    assert counts == expected


def turn(p, f, *, projection=None, alternate_left=None):
    assert (len(p), len(f)) == (617, 847)
    (edge, first, keep), old, more = read("turn569")
    assert edge == [176, 345, 569] and tuple(edge) in f
    assert keep == [[1, -1, 0, 79], [1, 1, 0, 4]]
    # Use reference 569 as angle origin only. Relabel its trial position
    # to 617 to keep it distinct from all fixed labels in the filter.
    pool = [s for s in f if 569 not in s and 568 not in s] + [(176, 345, 617)]
    tests(pool, first)
    print("old 569 angle filter", blocked(p, edge, first, complement(keep), tip=617))
    unit = Q//1000
    assert 1000*unit == Q
    far = (1, -1, 26*unit, 79*unit)
    if projection is not None:
        # The move at 568 can be excluded without using old 464.
        old = [row for row in old if 464 not in row]
    used = adjacent(p, f, edge, far, [568, 344, old])
    used.update(set(edge[:2]).union(*first) - {617})

    # Neither old 568 nor any face containing it enters the rest.
    a, (left, right, cases) = read("pair6")[:2]
    assert a[1][0] == [291, 385, 106] and not scope(a) & {568, 569}
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    prior = [-1, -1, 322, 372]  # projected at 291 in verify()
    if projection is None:
        assert alternate_left is None
        used.update(scope(a))
    else:
        # The caller supplies a separate proof of the same arc at
        # 291–385. Recheck the fixed left bridge and omit the old
        # witness at 434, or all 551 witnesses in the alternate proof.
        used.update(projection)
        if alternate_left is None:
            cases = [r for r in cases if 434 not in r]
        else:
            assert alternate_left[0] == left[0]
            assert alternate_left[2] == [[-1, 1, 705, 1000], [1, -1, 707, 1000], [1, 1, 0, 92]]
            left = alternate_left
            cases = [r for r in cases if 551 not in r]
        tests(f+[(345, 566, 617)], left[1])
        blocked(p, left[0], left[1], complement(left[2]), tip=617)
    assert all(569 not in row for row in left[1])
    # The left bridge stays fixed during this turn. Repeat the right
    # filter over the entire turn using these outward interval bands.
    keep_right = [[-1, -1, 0, 60], [-1, 1, 0, 150], [1, 1, 0, 110]]
    rows = right[1] + [r for r in more if r not in right[1]]
    tests(f+[(345, 569, 617)], rows)
    bands = [-26, -23, -19, -15, -11, -4, 0, 4]
    for lo, hi in zip(bands, bands[1:]):
        w = p.copy()
        w[569] = add(p[176], ray(p, edge, (1, 1, lo*unit, hi*unit)))
        print("345 right filter", lo, hi, blocked(w, right[0], rows, complement(keep_right), tip=617))

    trial(f, 345, 566, 569, 617, cases)
    x, y = (291, 385, 620), (345, 569, 618)
    crossings = [(*e, *t) for s, t in ((x, y), (y, x)) for e in combinations(s, 2)]
    tests(f+[x, y], crossings)
    ids = scope((left, [right[0], rows, keep_right], cases))
    assert 568 not in ids
    used.update(ids - {569})
    assert not used & {568, 569} and used <= set(range(617))
    jobs = list(product([[1, -1, 0, 26], [1, 1, 0, 4]], left[2], keep_right))
    native(p, cases, crossings, prior, jobs, free551=alternate_left is not None)
    return used


def certify(q, g, *, details=False):
    p, f = q[:617], g[:847]
    scopes = verify(q, g)
    repair_pair(q, g, scopes)
    implications, extra, last = narrow(q, g, cost(q, g, scopes))
    used = turn(p, f)
    assert all(used.isdisjoint(s) for s in last)
    rules = requirements(p, f, {"reflections": read("paircost")+read("fivepins")})
    for i, group in implications:
        rules[i].append(group)
    required = scopes + extra + [used]
    print("exclude four changes", exclude_small(required, rules, 4))
    found = []
    n = exclude_small(required, rules, 5, supports=found)
    print("five changes, nodes and distinct candidates", n, len(set(found)))
    assert len(found) == len(set(found)) == 8
    print("candidates", sorted(found))
    return (found, required, rules) if details else found


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    certify(*together(*complete(*repair(*start()))))
