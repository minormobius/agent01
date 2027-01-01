"""The far 566 turn forces one chart at 291 and excludes all three supports on that branch."""

from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

from long_straight_gap567 import (gap, solve, together, complete, repair, start,
                                  read, blocked, tests)
from long_straight_pair6 import filters, scope, trial, reject
from long_straight_turn569 import coordinates
from long_straight_free531 import adjacent, paired, complement, root
from long_straight_fiveofsix import refine
from long_straight_paths import ray
from check import Q, sub, add, dot, norm2


def native(p, mode, jobs, cases, early, fine):
    lines = [[mode]] + coordinates(p, 44 if fine else 40)
    for group in (cases, early):
        lines.append([len(group)])
        lines.extend(group)
    lines.append([len(jobs)])
    for job in jobs:
        lines.extend(job)
    data = "".join(" ".join(map(str, row))+"\n" for row in lines)
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/"cover"
        source = Path(__file__).with_name("long_straight_free531.cpp")
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", binary], check=True)
        result = subprocess.run([binary], input=data, check=True, text=True, stdout=subprocess.PIPE)
    counts = tuple(map(int, result.stdout.split()))
    print("jobs, visits, empty, early, both", counts)
    return counts


def moved532(p, f, r, witness):
    # Check the same contact as in the fixed case even when 311,531,532
    # can all vary. First sharpen the projected 291 arc on its lower side.
    cuts = [-715, -714, -712, -711, -709, -706, -703, -700, -697, -690, -684,
            -677, -664, -652, -639, -626, -613, -588, -562, -536, -510]
    for lo, hi in zip(cuts, cuts[1:]):
        w = solve(p, [175, 345, 566], lo, hi, 567, 346, -1)
        blocked(w, r[0], r[1], [[-1, -1, 440, 445]], tip=617)

    (edge, rows, keep), contacts = read("far532")
    free = {311, 531, 532, 552, 553, 566, 567}
    assert edge == [205, 533, 532] and tuple(sorted(edge)) in f
    assert keep == [[-1, -1, 492, 586], [1, -1, 0, 12], [1, 1, 0, 20]]
    assert free.isdisjoint(set().union(*rows))
    assert (free-{311, 532}).isdisjoint(set().union(*contacts))
    assert {(204, 205, 311), (204, 311, 531), (204, 530, 531),
            (205, 311, 532), (205, 532, 533)} <= set(f)
    pool = [t for t in f if free.isdisjoint(t)] + [(205, 533, 617)]
    tests(pool, rows)
    print("old 532", blocked(p, edge, rows, complement(keep), tip=617))
    checked = tests(f, contacts)
    assert Q % 10000 == 0
    unit = Q//1000
    for d, s, l, h in (keep[0], keep[-1]):
        adjacent(p, f, edge, (d, s, l*unit, h*unit), [311, 204, contacts],
                 signs=(-1,), test=paired)

    def turn(d, lo, hi):
        # Signed ten-thousandths. Do not cancel a return to the old 532.
        w = p.copy()
        v = ray(p, edge, (d, 1, lo*(unit//10), hi*(unit//10)))
        w[532] = add(w[205], v)
        return w

    def positive(w):
        a = w[205], w[204], w[532]
        w[311] = refine(root(*a, 1), *a)
        return w

    # On the distant chart, 531 must be unit from 204, 530 and 311.
    # For its unit direction to have dot product 1/2 with both other
    # directions, their mutual dot product must be at least -1/2.
    for lo in range(-586, -492, 20):
        w = positive(turn(-1, 10*lo, 10*min(-492, lo+20)))
        t = dot(sub(w[311], w[204]), sub(w[530], w[204]))
        assert 100*t.hi < -80*Q
    cuts = [22, 24, 27, 33, 38, 44, 55, 66, 88, 111, 155, 200]
    for lo, hi in zip(cuts, cuts[1:]):
        assert paired(positive(turn(1, lo, hi)), checked)
    # The contact only needs 532 here. Either root at 311 is allowed.
    cuts = [-120, -40, 0, 10, 15, 18, 20, 21, 22]
    for lo, hi in zip(cuts, cuts[1:]):
        print("moving 532", lo, hi, blocked(turn(1, lo, hi), r[0], witness,
                                           [[-1, -1, 444, 520]], tip=617))


def short(p, f, free):
    # The contact proved above still applies to the near branch because
    # neither the 532 bounds nor the piercing use 566 or 567.
    l, r, cases = read("short291")
    assert l[0] == [291, 551, 105] and r[0] == [291, 385, 106]
    assert r[2] == [[-1, -1, 444, 520], [1, -1, 0, 49]]
    assert free.isdisjoint(scope([l, r, cases]))
    rows = trial(f, 291, 551, 385, 617, cases)
    cuts = [101, 102, 105, 110, 121, 132, 137, 143]
    for lo, hi in zip(cuts, cuts[1:]):
        w = solve(p, [175, 345, 566], lo, hi, 567, 346, 1)
        filters(w, f, l, r)
        reject(w, l, r, rows, l[2], r[2][1:])
    upper = 0
    for lo in range(-11, 101):
        w = solve(p, [175, 345, 566], lo, lo+1, 567, 346, 1)
        upper = max(upper, norm2(sub(w[567], p[567])).hi)
    assert 10**6*upper < 205**2*Q
    print("pair, upper bound on squared displacement", upper/Q)


def far(q, g, *, fine=False):
    # Invoke after gap(q,g), which checks the old motion and the root sign.
    p, f = q[:617], g[:847]
    l, r, cases, early = read("far291")
    assert l[0] == [291, 551, 105] and r[0] == [291, 385, 106]
    assert r[2] == [[-1, -1, 440, 520], [-1, 1, 110, 255], [1, -1, 0, 49]]
    rows = [row for row in read("remaining8") if row["pair"] == [566, 567]]
    assert len(rows) == 3
    free = {552, 553}.union(*(row["triple"] for row in rows))
    assert free.isdisjoint(scope([l, r, cases+early]))
    trial(f, 291, 551, 385, 617, cases)
    tests(f+[(291, 551, 617), (291, 385, 618)], early)
    for lo in range(-715, -510, 10):
        w = solve(p, [175, 345, 566], lo, min(lo+10, -510), 567, 346, -1)
        filters(w, f, l, r)
    jobs = list(product([[1, -1, 510, 715]], l[2], r[2][1:]))
    assert native(p, 2, jobs, cases, early, fine) == (10, 44406, 39, 2273, 19896)
    # The only remaining right arc meets a particular old triangle.
    # Its position is known unless the triple starts at 311.
    witness = [[385, 617, 205, 532, 533]]
    tests(f+[(291, 385, 617)], witness)
    print("forced contact", blocked(p, r[0], witness, r[2][:1], tip=617))
    needed = {291, 385, 106, 205, 532, 533}
    survivors = [row for row in rows if needed.intersection(row["triple"]+row["pair"]+[552, 553])]
    assert [row["triple"] for row in survivors] == [[311, 531, 532]]
    moved532(p, f, r, witness)
    print("far pair supports excluded", len(rows))
    short(p, f, free)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    gap(q, g)
    far(q, g)
