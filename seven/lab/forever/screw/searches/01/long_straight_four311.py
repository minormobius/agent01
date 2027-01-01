"""Four local changes are necessary for the pair 311,344 by itself."""

from long_straight_sevenedits import (
    omit465, projection, force531, force_both, force346, force567, rules,
    by_size, enumerate_sets, mirror313, mirror534, together, complete, repair, start)
from long_straight_drop310 import force as drop310
from long_straight_turn313 import force as turn313
from long_straight_mirror314 import force as mirror314
from long_straight_threeangles import ROWS, read, scope, classify
from long_straight_squeeze311 import squeeze as squeeze311
from long_straight_squeeze407 import squeeze as squeeze407


def obstruction(p, f, i):
    # The turn at 311 now uses the unchanged positions 292,385 in its
    # initial filter. No assumption on either site in the two 407 cases.
    row = ROWS[i]
    t, j, k, x, a, y, b = row[:7]
    data = read('four311') if i == 0 else read('threeangles')[i]
    classify(p, f, row, data)
    (_, rows, _), left, right, _ = data
    charts = read('squeeze311') if i == 0 else read('squeeze407')
    used = {j, k, a, b}.union(*rows, *left, *right, scope(charts[0]), scope(charts[1]))
    if t == 343:
        used.update([343, 407, 178, 464, 465])
    assert used.isdisjoint({552, 553}) and (i == 0 or used.isdisjoint({292, 385}))
    # The original center is merely a reference ray for the circle.
    # Its parameter zero is included. Both wing positions are recomputed.
    return used - {t, x, y, 617, 618, 619}


def verify(q, g, *, full=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    if full:
        squeeze311(q, g)
        squeeze407(q, g)
    regions = [obstruction(p, f, i) for i in range(3)]
    regions += [omit465(p, f), projection(q, g), force531(q, g, omit543=True),
                force_both(q, g, omit405=True), force346(q, g, omit535=True),
                force567(q, g), drop310(q, g), turn313(q, g)]
    r = rules(p, f)
    r[534].append(mirror534(p, f))
    r[313].append(mirror313(p, f))
    r[314].append(mirror314(q, g))
    core = set.union(*regions)
    local = core | {90, 96, 174, 181, 182, 184, 208, 230, 291, 337, 338, 339,
                    347, 408, 409, 413, 414, 536, 543}
    print('core, local, labels', len(core), len(local), sorted(local))
    assert (len(core), len(local)) == (77, 96) and local <= set(range(617))
    pins = {i: [s for s in entries if s <= local] for i, entries in r.items() if i in local}
    assert not enumerate_sets(regions, pins, 3)
    assert not by_size(regions, pins, 3)
    return regions, r


if __name__ == "__main__":
    import argparse
    if not __debug__:
        raise RuntimeError("Run without -O")
    parser = argparse.ArgumentParser()
    parser.add_argument('--full', action='store_true', help='also rerun the two squeeze proofs')
    args = parser.parse_args()
    verify(*together(*complete(*repair(*start()))), full=args.full)
