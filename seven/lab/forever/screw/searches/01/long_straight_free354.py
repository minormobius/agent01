"""Two more free pairs on both fifth disks. No sixth-ring anchors."""

from itertools import product
import json
from pathlib import Path
import subprocess
import tempfile

from long_straight_free375 import project, filters, check as check375, controls, sharp
from long_straight_force305 import tests
from long_straight_repair6 import edges, implies
from long_straight_turn569 import coordinates


def cover(p, groups, jobs, fine):
    bits = 44 if fine else 40
    rows = [[bits]] + coordinates(p, bits)
    for group in groups:
        rows.extend([[len(group)], *group])
    rows.append([len(jobs)])
    for l, r in jobs:
        rows.extend([l, r])
    data = ''.join(' '.join(map(str, row))+'\n' for row in rows)
    with tempfile.TemporaryDirectory() as directory:
        exe = Path(directory)/'check'
        options = ['-DSEVEN_FINE_GRID', '-ftrapv'] if fine else []
        subprocess.run(['g++', '-std=c++20', '-O3', *options,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        subprocess.run([exe], text=True, input=data, check=True)


def check(p, f, fine=False):
    assert (len(p), len(f)) == (617, 847)
    a, b, groups, pins = json.loads(Path(__file__).with_suffix('.json').read_text())
    l, r = a[:2]
    assert l[0] == [354, 610, 168] and r[0] == [354, 404, 167]
    x, y = l[2], r[2]
    assert x == [[-1, -1, 0, 1000], [-1, 1, 0, 137], [1, -1, 0, 178], [1, 1, 845, 1000]]
    assert y == [[1, -1, 720, 766], [1, 1, 0, 225]]
    near = [[-1, -1, 130, 211]]
    used = project(p, f, a, [
        ([[-1, -1, 211, 1000], x[-1]], y, 0),
        ([[-1, -1, 0, 130], *x[1:3]], y, 0),
        (near, y[1:], 0), (near, y[:1], 1)])
    l, r = b
    assert l[0] == [355, 458, 166] and r[0] == [355, 404, 167]
    filters(p, f, l, r)
    jobs = list(product(l[2], r[2]))
    assert len(jobs) == 16
    used.update({*l[0], *r[0]}.union(*l[1], *r[1]))
    first = [(355, 458, 617), (355, 404, 618), (355, 617, 619), (355, 618, 619)]
    second = [(354, 610, 620), (354, 404, 621), (354, 620, 622), (354, 621, 622)]
    for extra, group in zip((first, second, first+second), groups, strict=True):
        tests(f + extra, group)
        used.update(set().union(*group))
    cover(p, groups, jobs, fine)
    used.intersection_update(range(617))
    assert set(map(int, pins)) == used and len(used) == 41
    es = edges(f)
    rules = {int(i): implies(p, f, es, int(i), v) for i, v in pins.items()}
    print('354/355 direct and with anchors', len(used), len(used.union(*rules.values())))
    return used, rules


def both(p, f, old, fine=False):
    a, u = check375(p, f)
    b, v = check(p, f, fine)
    assert u[427] == sharp(old, f, 427, 114, 375, 376, [114, 427, 115, 234, 590])
    assert 590 not in a.union(b, *(row for i, row in u.items() if i != 427), *v.values())
    for sites, rules in ((a, u), (b, v)):
        assert sites == set(rules)
        assert all(i not in row for i, row in rules.items())
        assert all(old[i] is p[i] for i in sites.union(*rules.values()) - {590})
    return a, b, u, v


if __name__ == '__main__':
    import argparse
    if not __debug__:
        raise RuntimeError('Run without -O')
    parser = argparse.ArgumentParser()
    parser.add_argument('--fine', action='store_true')
    args = parser.parse_args()
    base, p, f = controls()
    both(p, f, base[0], args.fine)
