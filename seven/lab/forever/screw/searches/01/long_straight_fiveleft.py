"""Inclusion maximality and conditional old-position costs at 139 through 142."""

from pathlib import Path
import json

from long_straight_threegains import build, together, complete, repair, start, gains
from long_straight_force305 import retained, filters, trial
from long_straight_locks6 import joint, paired
from long_straight_stuck6 import at_334, minimum
from long_straight_repair6 import edges, reflected, implies
from long_straight_cost6 import requirements, exclude_small

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
OLD = set(range(617))


def exclude(patch, name):
    group, left, right, cases = DATA['recipes'][name]
    t, i, _ = left[0]
    u, j, _ = right[0]
    assert t == u and name in (str(t), str(t)+'new', str(t)+'mirror')
    assert t not in group and all(a != t for a, _, _ in patch[1][1232:])
    p, f = retained(*patch, group)
    if name == '241mirror':
        p = reflected(p, 467, [172, 348, 466], edges(f))
    filters(p, f, left, right)
    rows = trial(f, t, i, j, len(p), cases)
    retry = None
    if t == 334:
        assert j == 429
        retry = at_334
    leaves = joint(p, left, right, rows, test=paired, depth_limit=42, retry=retry)
    used = set(left[0]+right[0]).union(*left[1], *right[1], *cases) & OLD
    if name == '241mirror':
        used = (used | {172, 348, 466}) - {467}
    print('exclusion', name, group, len(used), leaves)
    return set(group), used


def pins(p, f, stage):
    data = json.loads(Path(__file__).with_name('long_straight_cost6.json').read_text())
    library = [(i, [row]) for i, rows in data['reflections'] for row in rows]
    selected = [library[k] for k in DATA['reflections'] + DATA['also'][str(stage)]]
    return requirements(p, f, {'reflections': selected})


def lower(patch, name, tests, mirror, bound):
    # Only the new triples for the listed fans must remain stationary.
    # Old points including their centers are allowed to change.
    centers = sorted(set.union(*(group for group, _ in tests)))
    p, f = retained(*patch, centers)
    r = pins(p, f, len(patch[0])-1002)
    es = edges(f)
    for i, row in DATA['extra'][name].items():
        r[int(i)].append(implies(p, f, es, int(i), row))
    if mirror is not None:
        group, used = mirror
        assert group <= set(centers)
        r[467].append(used)
    rules = {i: [s & OLD for s in rows] for i, rows in r.items() if i in OLD}
    nodes = exclude_small([s for _, s in tests], rules, bound-1)
    print('conditional lower bound', name, centers, bound, nodes)


def verify(patches):
    for stage, (patch, cost, released) in enumerate(zip(patches, (10, 8, 6, 6),
                                                        (6, 5, 4, 4), strict=True), 139):
        p, f = patch
        full = {t for t, _, _ in f[1232:]}
        assert len(full) == stage
        targets = sorted(set(range(232, 379))-full)
        tests = {t: exclude(patch, str(t)+('new' if stage == 142 and t in (233, 234) else ''))
                 for t in targets}
        assert minimum([group for group, _ in tests.values()]) == released
        mirror = exclude(patch, '241mirror') if 241 in tests else None
        lower(patch, str(stage), list(tests.values()), mirror, cost)
        if stage == 139:
            lower(patch, '305', [tests[305]], None, 2)
            lower(patch, 'single', [tests[241]], mirror, 2)
            lower(patch, 'pair', [tests[241], tests[305]], mirror, 4)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    verify(gains(*build(*together(*complete(*repair(*start()))))))
