"""Two independent two-site repairs. Test them with the earlier six stars."""

from long_straight_optimal import build, fan, point, roots, identify6, check_pairs, norm2, sub
from long_straight_free375 import controls

# For a block, move i around (o,l), then take the indicated sphere root for j.
# Rows after the move are the two new fans. Angles use denominator 10**8.
BLOCKS = [
    ((518, 215, 321, 1, -17457000, 519, 322, -1),
     (354, -1, [(610, 168, -1, -56335756), (404, 167, -1, 24642734)]),
     (355, -1, [(458, 166, -1, 64059285), (404, 167, -1, 65679450)])),
    ((478, 112, 377, -1, 71003000, 479, 378, -1),
     (375, -1, [(427, 114, -1, -13455522), (579, 118, -1, 66715547)]),
     (376, 1, [(427, 114, -1, -12671935), (480, 113, -1, -92492619)]))]


def extend(w, h, blocks, existing=()):
    p, f = w.copy(), h.copy()
    changed = set()
    targets = set(existing)
    for step, *fans in blocks:
        i, o, l, d, x, j, r, s = step
        assert {i, j}.isdisjoint(changed)
        assert {t for t in f if {i, j}.intersection(t)} == {
            tuple(sorted(t)) for t in [(i, o, l), (i, o, j), (j, o, r)]}
        p[i] = point(p, o, l, i, d, x)
        p[j] = roots(p, o, r, i)[s]
        changed.update((i, j))
        for row in fans:
            targets.add(row[0])
            fan(p, f, *row)
    assert len(changed) == 2*len(blocks)
    assert all(norm2(sub(p[k], w[k])).lo > 0 for k in changed)
    assert all(p[k] is w[k] for k in range(617) if k not in changed)
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | targets
    check_pairs(p, f, changed | set(range(len(w), len(p))))
    print('added edits', sorted(changed), 'full singles', sorted(targets))
    return p, f


def construct(base, patch, f):
    old = base[0][:617]
    for w in (old, patch):
        for blocks in (BLOCKS[:1], BLOCKS[1:], BLOCKS):
            extend(w, f, blocks)
    w, h = build(*base, 8)
    # Keep only 235/236 and their two old edits, then add both blocks.
    u = old.copy()
    u[552:554] = w[552:554]
    u.extend(w[617:623])
    g = h[:855]
    assert {r[0] for r in g[847:]} == {235, 236}
    assert all({552, 553}.isdisjoint(t) or max(t) < 617 for t in g)
    check_pairs(u, g, {552, 553} | set(range(617, len(u))))
    extend(u, g, BLOCKS, (235, 236))
    p, faces = extend(w, h, BLOCKS, (235, 236, 291, 311, 344, 345))
    edits = {i for i in range(617) if p[i] is not old[i]}
    assert len(edits) == 12 and all(norm2(sub(p[i], old[i])).lo > 0 for i in edits)
    stalled(p, faces)
    blocked_band(old, p, f)
    return p, faces


def blocked_band(old, p, f):
    # All witnesses apart from moving edge 112--478 are fixed old data.
    # The circle of the proposed bridge on 378--387 is completely free.
    from long_straight_gates import blocked
    from long_straight_paths import add, ray, Q
    from long_straight_force305 import tests
    rows = [[70, 111, 378, 387, 617], [110, 553, 378, 387, 617],
            [112, 478, 378, 387, 617], [232, 552, 378, 387, 617],
            [387, 617, 109, 110, 233], [387, 617, 110, 111, 232],
            [387, 617, 110, 233, 553]]
    assert (112, 377, 478) in f and (111, 378, 387) in f
    tests(f + [(378, 387, 617)], rows)
    assert Q % 1000 == 0
    assert all(p[j] is old[j] for j in (112, 377))
    assert BLOCKS[1][0] == (478, 112, 377, -1, 71003000, 479, 378, -1)
    for d, cuts in [
            (-1, [698, 699, 700, 701, 702, 704, 707, 711, 716, 720, 725, 735,
                  744, 754, 773, 792, 811, 830, 849, 886, 924, 962, 1000]),
            (1, [-1000, -965, -930, -860, -790, -755, -738, -729, -720])]:
        counts = []
        for a, b in zip(cuts, cuts[1:]):
            assert -1000 <= a < b <= 1000
            w = p[:617]
            arc = (d, 1, a*(Q//1000), b*(Q//1000))
            w[478] = add(old[112], ray(old, (112, 377, 478), arc))
            counts.append(blocked(w, (378, 387, 111), rows, tip=617))
        print('478 band, leaves, paired', d, cuts[0], cuts[-1], *map(sum, zip(*counts)))


def stalled(p, f):
    # The two bridge obstructions are independent. No other bridges needed.
    from long_straight_gates import blocked
    from long_straight_force305 import tests
    assert (len(p), len(f)) == (647, 887)
    for edge, rows in [
            ((377, 481, 113),
             [[70, 113, 377, 481, 647], [113, 480, 377, 481, 647],
              [377, 647, 112, 478, 479], [377, 647, 113, 376, 480],
              [377, 647, 376, 427, 644], [377, 647, 376, 644, 646],
              [478, 479, 377, 481, 647], [480, 645, 377, 481, 647],
              [481, 647, 112, 113, 377]]),
            ((378, 387, 111),
             [[70, 111, 378, 387, 647], [232, 552, 378, 387, 647],
              [376, 645, 378, 387, 647], [378, 647, 112, 478, 479],
              [378, 647, 235, 588, 617], [387, 647, 110, 111, 232]])]:
        a, b, c = edge
        assert [t for t in f if a in t and b in t] == [(c, a, b)]
        tests(f+[(a, b, len(p))], rows)
        print('blocked bridge', edge, blocked(p, edge, rows, tip=len(p)))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    construct(*controls())
