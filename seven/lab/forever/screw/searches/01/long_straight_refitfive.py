"""A complete sixth disk costs at least five old moves from the second 144."""

from pathlib import Path
import tempfile
import long_straight_pair600 as pair
import long_straight_last334 as last
from long_straight_last334 import (tri, joint240, crossing, five, enumerate_sets,
                                   minimum, triples, edges, implies, compile_cover)


def verify(patch, bits, chain=False):
    if chain:
        last.verify(patch, bits, True)
        pair.verify(patch, bits)
    p, f = five.refit(patch)
    es = edges(f)
    rows = [[i-883 if i >= 1500 else i for i in r] for r in joint240.DATA['240']]
    fan = [(240, 593, 617), (240, 600, 618), (240, 617, 619), (240, 618, 619)]
    assert {r for r in f if 240 in r} == {(125, 126, 240), (125, 240, 593), (126, 240, 600)}
    fixed = {125, 126, 240, 593, 600} | {i for r in rows for i in r if i < 617}
    assert len(fixed) == 28
    # A fixed edge can have an unfixed opposite. Only its endpoints enter the test.
    groups = [[r for r in rows if set(r)-fixed == {k}] for k in (617, 618)] + [rows]
    for g, h in zip(groups, [fan[:1], fan[1:2], fan]):
        tri.tests(f+h, g)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'single'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        w = [v if i in fixed else p[125] for i, v in enumerate(p)]
        circle = tri.complement([])
        tri.run([exe], [[bits, 0, 240, 593, 125, 600, 126]]+crossing.coordinates(w, bits),
                groups+[tri.rectangles(circle, circle)])

    frozen = {i for i, _ in joint240.PINS} | {479}
    need = frozen-pair.LOOSE
    assert len(need) == 72 and frozen.isdisjoint(five.MOVED)
    rules = minimum.requirements(p, f, {'reflections': []})
    mask = frozen | fixed | {3, 7, 32, 55, 79, 177, 592}
    for i, v in joint240.PINS:
        dep = implies(p, f, es, i, v)
        mask |= dep
        rules[i].append(dep)
    # The mirror of 479 already excludes 233 using the other 73
    # positions of frozen. All those positions survived the refit.
    rules[479].append(frozen-{479})
    assert len(mask) == 105
    out = enumerate_sets(mask, 2, rules, [need, fixed], [])
    assert out == {(240, 600), (241, 601)}
    for i, j, contact in [(240, 600, [348, 467, 125, 240, 593]),
                          (241, 601, [127, 241, 125, 239, 592])]:
        anchors = {u for e in es if i in e for u in e}-{i, j}
        assert len(anchors) == 3 and anchors | set(contact) <= mask
        triples.eliminate(p, f, es, {i, j}, {i, j}, ['mirror', i, ['dead', contact]])
        print('mirror', i, 'anchors', sorted(anchors), 'contact', contact)

    other = tri.labels(set(tri.AXES))
    for i, v in tri.DATA['pins']:
        other |= implies(p, f, es, i, v)
    assert len(other) == 64 and other.isdisjoint(mask | five.MOVED)
    print('second 144 requires at least three plus two old changes')
    # At equality the larger mask for the last three pairs also stays disjoint.
    base, old = tri.retained(*patch, [])
    wide = last.candidates(base, old, edges(old))
    original = joint240.five.MASK | set(joint240.five.DATA['extra'])
    other240 = frozen.copy()
    for i, row in joint240.PINS:
        other240 |= implies(base, old, edges(old), i, row)
    assert other <= wide and wide.isdisjoint(mask | original | other240)
    small = [q for q in joint240.five.DATA['remaining'] if len(other240.intersection(q)) >= 2]
    assert len(small) == 66 and len(last.LAST) == 3
    print('original 144 at seven changes, at most', len(small)*len(last.LAST), 'supports')
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
