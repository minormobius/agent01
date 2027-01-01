"""Carry all bridges across the 375/376 repair, including on the 142 disk."""

import json
from pathlib import Path

from long_straight_ten import BLOCKS
from long_straight_ninetransfer import (SOLUTIONS, together, complete, repair, start,
                                        attach, rim, point, roots, check_pairs,
                                        identify6, fans, build)
from long_straight_threegains import gains, norm2, sub


def refit(reference, turn, rows, key):
    w, h = reference
    tips, before = fans(w, h)
    last = {a: j for a, b, j in h[847:] if b >= 617}
    assert len(set(tips.values()) | set(last.values())) == 385 + len(before)
    assert set(tips.values()) | set(last.values()) == set(range(617, len(w)))
    p, f = w.copy(), h.copy()
    old = set()
    if key in ('sparse', 'dense'):
        old = {375, 427, 579}
        assert {u for u in h[:847] if old.intersection(u)} == {
            (114, 375, 427), (114, 376, 427), (114, 118, 375),
            (118, 375, 579), (118, 578, 579)}
        # Start at the wing. Using the center first leaves two nearly
        # coincident sphere constraints in the recovery of 427.
        p[427] = point(p, 114, 376, 427, -1, turn)
        p[375] = roots(p, 114, 118, 427)[-1]
        p[579] = roots(p, 118, 375, 578)[-1]
    if key in ('sparse', 'pair'):
        assert {u for u in h[:847] if {518, 519}.intersection(u)} == {
            (215, 321, 518), (215, 518, 519), (215, 322, 519)}
        old.update((518, 519))
        p[518] = point(p, 215, 321, 518, 1, -17457000 if key == 'sparse' else turn)
        p[519] = roots(p, 215, 322, 518)[-1]
    if key == 'sparse':
        rows = rows + [(s, [[t, *r] for r in arms]) for t, s, arms in BLOCKS[0][1:]]

    used, done = set(), set()
    for sign, arms in rows:
        assert sign in (-1, 0, 1) and len(arms) == 1 + abs(sign)
        pair = []
        for a, b, c, d, x in arms:
            assert tuple(sorted((a, b, c))) in f[:847]
            k = tips[a, b]
            assert k not in used
            p[k] = point(p, a, b, c, d, x)
            used.add(k)
            pair.append(k)
        if sign:
            t = arms[0][0]
            assert t not in done and 232 <= t < 379
            assert {k for e, k in tips.items() if t in e} == set(pair)
            final = roots(p, t, *pair)[sign]
            if t in last:
                p[last[t]] = final
            else:
                last[t] = len(p)
                f.extend((t, k, len(p)) for k in pair)
                p.append(final)
            done.add(t)
    # Every unit edge that could have been lost has been rebuilt.
    assert {k for e, k in tips.items() if old.intersection(e)} <= used
    assert all(t in done for t, k, _ in h[847:] if k >= 617 and (t in old or k in used))
    assert all(norm2(sub(p[i], w[i])).lo > 0 for i in old)
    counts = identify6(p, f)
    centers = set(before) | done
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | centers
    assert fans(p, f)[0] == tips
    check_pairs(p, f, old | used | {last[t] for t in done})
    print('tips rebuilt', len(used), 'centers refit', sorted(done & before.keys()),
          'new', sorted(done - before.keys()))
    return p, f


def verify(q, reference, key, cost):
    recipe = json.loads(Path(__file__).with_suffix('.json').read_text())[key]
    p, f = refit(reference, **recipe, key=key)
    changes = {i for i in range(617) if p[i] is not q[i]}
    assert len(changes) == cost and all(norm2(sub(p[i], q[i])).lo > 0 for i in changes)
    _, centers = fans(p, f)
    if key in ('dense', 'pair'):
        missing = {233, 234, 334}
        if cost != 20:
            assert (key, cost) in (('dense', 18), ('pair', 17))
            missing.add(354 if key == 'dense' else 375)
        assert set(range(232, 379))-centers.keys() == missing
    else:
        assert set(centers) == {235, 236, 291, 311, 344, 345, 354, 355, 375, 376} | (
            {292} if cost == 14 else set())
    print('old changes', sorted(changes), 'complete singles', len(centers))
    return p, f


def both(q, reference):
    a = verify(q, reference, 'dense', 18)
    b = verify(q, reference, 'pair', 17)
    left = verify(q, a, 'pair', 20)
    right = verify(q, b, 'dense', 20)
    # Only the numbering of the two appended points differs.
    def boxes(patch):
        p, f = patch
        tips, last = fans(p, f)
        data = p[:617] + [p[k] for _, k in sorted(tips.items())]
        data += [x for _, x in sorted(last.items())]
        return [[(x.lo, x.hi) for x in v] for v in data]

    assert boxes(left) == boxes(right)
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    q, g = together(*complete(*repair(*start())))
    verify(q, rim(q, g, 8), 'sparse', 13)
    w, h = rim(q, g, 6, alternate=True)
    for solution in SOLUTIONS:
        verify(q, attach(q, w, h, 6, solution), 'sparse', 14)
    both(q, gains(*build(q, g))[-1])
