"""Ten selected stars require eleven old edits. All sixth-ring positions free."""

from long_straight_free354 import both, controls
from long_straight_free375 import sharp, edges, implies
from long_straight_cost6 import requirements, exclude_small
from long_straight_sevenedits import clauses, rules
from long_straight_turn590 import force590
from long_straight_ten import construct


def local(scopes, pins, sites, budget):
    assert set.union(*scopes) <= sites <= set(range(617))
    local_rules = {i: [row for row in options if row <= sites]
                   for i, options in pins.items() if i in sites}
    nodes = exclude_small(scopes, local_rules, budget)
    print('old labels, clauses, excluded budget, nodes', len(sites), len(scopes), budget, nodes)


def four(p, f, new):
    # Works on either disk. Only the noncoplanarity implications and
    # the new pins are needed. The check at 590 was replayed on both.
    a, b, u, v = new
    r = requirements(p, f, {'reflections': []})
    for pins in (u, v):
        for i, row in pins.items():
            r[i].append(row)
    sites = a.union(b, *u.values(), *v.values())
    assert len(sites) == 120
    local([a, b], r, sites, 3)
    return sites


def lower(old, f, new, pair, turn, larger=None):
    a, b, u, v = new
    sites = four(old, f, new)
    r = rules(old, f)
    for pins in (u, v):
        for i, row in pins.items():
            r[i].append(row)
    # Alternative tests to prevent spending the same edit on both pairs.
    r[378].append(implies(old, f, edges(f), 378, [[111, 112, 387], [378, 387, 70, 71, 114]]))
    r[427].append(sharp(old, f, 427, 114, 375, 376, [375, 427, 115, 590, 591]))
    six = sites | pair | turn | {126, 130, 162, 237, 424, 463, 478, 479, 497, 500, 501, 557}
    assert len(six) == 166
    small = [pair, a, b, turn]
    local(small, r, six, 5)
    if larger is None:
        return
    previous = set.union(*larger) | {
        27, 82, 90, 96, 108, 127, 129, 132, 134, 170, 172, 174, 184, 208, 230,
        241, 245, 250, 304, 306, 347, 405, 435, 505, 535, 543, 550, 587, 600}
    assert len(larger) == 12 and len(previous) == 120
    assert previous & six == {24, 62, 90, 126, 127, 130, 170}
    local(small+larger, r, previous | six, 10)
    return small+larger, r, previous, six


def verify(fine, short):
    base, p, f = controls()
    old = base[0][:617]
    construct(base, p, f)
    new = both(p, f, old, fine)
    turn = force590(*base)
    if short:
        from long_straight_pair6 import read, scope, project, clash
        x, y = read('pair6')[2:4]
        clash(old, f, project(old, f, x), project(old, f, y))
        lower(old, f, new, scope(x) | scope(y), turn)
    else:
        pair, larger = clauses(*base)
        return (base, *lower(old, f, new, pair, turn, larger))


if __name__ == '__main__':
    import argparse
    if not __debug__:
        raise RuntimeError('Run without -O')
    parser = argparse.ArgumentParser()
    parser.add_argument('--fine', action='store_true')
    parser.add_argument('--short', action='store_true', help='stop at the exact six-star minimum')
    args = parser.parse_args()
    verify(args.fine, args.short)
