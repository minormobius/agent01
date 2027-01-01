"""The last triangle of the fan at 311 can obstruct the bridge at 344."""

from contextlib import contextmanager
from itertools import combinations, product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_pair6 import (together, complete, repair, start, read, scope, filters,
                                 tests, trial, paired, reject, clash)
from long_straight_turn592 import enclose, blocked, complement, adjacent
from long_straight_turn569 import coordinates
from long_straight_repair6 import reflected, edges
from long_straight_fiveofsix import refine, root, check_pairs, identify6
from long_straight_paths import ray, pierces
from long_straight_twomove import choose
from long_straight_all147 import witnesses
from check import Q, add, sub, norm2


def cover(w, cases, f, l, r, arc, fine, *, binary=None):
    extra = (344, 407, 620)
    fan = [(311, 531, 617), (311, 532, 618), (311, 617, 619), (311, 618, 619)]
    crossing = [(*ed, *m) for z in fan for n, m in [(z, extra), (extra, z)]
                for ed in combinations(n, 2)]
    tests(f+fan+[extra], crossing)
    jobs = list(product([arc], l, r))
    lines = coordinates(w, 44 if fine else 40)
    for group in cases, crossing:
        lines.append([len(group)])
        lines.extend(group)
    lines.append([len(jobs)])
    for job in jobs:
        lines.extend(job)
    data = "".join(" ".join(map(str, row)) + "\n" for row in lines)
    if binary is None:
        with compiler(fine) as binary:
            return run(binary, data)
    return run(binary, data)


@contextmanager
def compiler(fine):
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/"cover"
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O2", "-std=c++20", *flags, Path(__file__).with_suffix(".cpp"),
                        "-o", binary], check=True)
        yield binary


def run(binary, data):
    result = subprocess.run([binary], input=data, check=True, text=True, stdout=subprocess.PIPE)
    counts = tuple(map(int, result.stdout.split()))
    print("jobs, visits, empty, need 344, both roots blocked locally", counts)
    return counts


def control(p, v, f, edge):
    # Same old triple for two separately embedded fans. Include every
    # face of the old disk, even those not used in the obstruction.
    w = enclose(v, edge, 80, 80)
    w[535] = root(w[207], w[314], w[534], 1)
    changed = {314, 534, 535}
    assert {t for t in f if changed.intersection(t)} == {
        (207, 208, 314), (207, 313, 534), (207, 314, 535),
        (207, 534, 535), (208, 314, 536)}
    assert all(norm2(sub(w[i], p[i])).lo > 0 for i in changed)
    parts = []
    for t in (344, 311):
        q, g = w.copy(), f.copy()
        if t == 344:
            for i, j, d, z in [(568, 176, -1, 739), (407, 177, 1, 648)]:
                assert tuple(sorted((t, i, j))) in f
                box = d, 1, z*(Q//1000), z*(Q//1000)
                g.append((t, i, len(q)))
                q.append(add(w[t], ray(w, (t, i, j), box)))
            sign = -1
        else:
            (_, sign, arms), = [a for a in witnesses() if a[0] == t]
            for j, i, guide in arms:
                assert j == t
                g.append((t, i, len(q)))
                q.append(choose([q[t], q[i]], guide, 10**10))
        q.append(root(q[t], q[617], q[618], sign))
        g.extend([(t, 617, 619), (t, 618, 619)])
        assert identify6(q, g)[t] == 7
        check_pairs(q, g, changed | {617, 618, 619})
        parts.extend(q[617:])
    assert pierces(w+parts, tests(f+[(344, 407, 618), (311, 620, 622)],
                                  [[311, 622, 344, 407, 618]]))
    print("both separate controls passed, combined edge 311-622 crosses")


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    anchors = (207, 208, 536)
    v = reflected(p, 314, anchors, edges(f))
    v[314] = refine(v[314], *(p[j] for j in anchors))
    (edge, cases, keep), contacts = read("mirror314")
    assert edge == [207, 313, 534] and tuple(edge) in f
    assert keep == [[-1, -1, 845, 1000], [-1, 1, 210, 321], [-1, 1, 464, 553],
                    [1, -1, 0, 40], [1, -1, 95, 295], [1, 1, 0, 1000]]
    pool = [r for r in f if {534, 535}.isdisjoint(r)] + [(207, 313, 617)]
    tests(pool, cases)
    print("old 534", blocked(v, edge, cases, complement(keep), tip=617))
    used = set(anchors+tuple(edge[:2])).union(*cases) - {617}
    boxes = keep[:3]+keep[4:5]+[[1, 1, 83, 1000]]
    assert len(contacts) == len(boxes)
    for (d, s, lo, hi), rows in zip(boxes, contacts):
        box = d, s, lo*(Q//1000), hi*(Q//1000)
        used |= adjacent(v, f, edge, box, [535, 314, rows], test=paired)
    control(p, v, f, edge)

    _, _, first, second = read("turn534")
    l, r, cases = first
    a, b, other = second
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    l[2] = [[-1, -1, 205, 1000], [1, 1, 0, 10], [1, 1, 68, 73], [1, 1, 728, 1000]]
    a[2] = [[-1, 1, 710, 905], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    cuts = [-40, 5, 27, 38, 44, 50, 70, 77, 80, 82, 83]
    for lo, hi in zip(cuts, cuts[1:]):
        u = enclose(v, edge, lo, hi)
        filters(u, f, l, r)
        filters(u, f, a, b)

    w = enclose(v, edge, -40, 83)
    reject(w, l, r, trial(f, 311, 531, 532, 617, cases), l[2][1:3], r[2])
    rows = trial(f, 344, 568, 407, 617, other)
    far = [b[2][1], [-1, -1, 600, 1000]]
    for arc in a[2]:
        reject(w, a, b, rows, [arc], far)
    for arc in l[2][::3]:
        clash(w, f, (l[0], tuple(arc)), (b[0], (-1, -1, 166, 600)))
    clash(w, f, (l[0], tuple(l[2][-1])), (b[0], tuple(b[2][-1])))
    counts = cover(w, cases, f, l[2][:1], r[2], b[2][-1], fine)
    assert counts == (3, 18843, 0, 31, 9392)
    used |= scope(first) | scope(second)
    assert used.isdisjoint({535, 292, 385, 550, 551, 566, 567, 600, 601, 552, 553})
    used -= {314, 534}
    assert len(used) == 47
    print("fixed positions forcing agreement at 314", len(used), sorted(used))
    return used


def reduce314(q, g, rows, *, fine=False):
    used = force(q, g, fine=fine)
    rest = []
    for row in rows:
        t = set(row["pair"]+row["triple"]+[552, 553])
        if 314 not in t or used.intersection(t):
            rest.append(row)
    assert (len(rows), len(rest), sum(r["with292"] for r in rest)) == (42, 38, 32)
    print("remaining, with 292", 38, 32)
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    from long_straight_mirror346 import reduce346
    q, g = together(*complete(*repair(*start())))
    reduce314(q, g, reduce346(q, g))
