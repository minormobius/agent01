"""One change buys 429 with any two of the three retained stars."""

import json
from pathlib import Path

import long_straight_single311 as single
from long_straight_pair523 import crossing, hinges, reflected_inputs, tri, five

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
TARGETS = [{333, 334}, {333, 337}, {334, 337}]
COUNTS = {(): [(11063, 381), (11921, 384), (11921, 388)],
          (439, 484): [(23058, 535), (23926, 538), (23926, 542)],
          (439, 452): [(23058, 654), (23926, 657), (23926, 661)]}


def local(p, g, rows, bridges):
    labels = {}
    for kind, *args in rows:
        if kind == 'B':
            t, j, c, u, d, z = args
            assert tuple(sorted((t, j, c))) in g
            assert (*sorted((t, j)), u) in bridges and u not in labels
            r = labels[u] = len(p)
            p.append(five.point(p, t, j, c, d, z))
            g.append(tuple(sorted((t, j, r))))
        elif kind == 'S':
            t, u, v, sign = args
            i, j, r = labels[u], labels[v], len(p)
            assert sign in (-1, 1)
            p.append(five.roots(p, t, i, j)[sign])
            g.extend([(t, i, r), (t, j, r)])
        else:
            assert kind == 'D'
            t, u, o, v, d, z, sign = args
            i, j, r = labels[u], labels[v], len(p)
            assert tuple(sorted((t, i, o))) in g and sign in (-1, 1)
            p.append(five.point(p, t, i, o, d, z))
            p.append(five.roots(p, t, r, j)[sign])
            g.extend([(t, i, r), (t, r, r+1), (t, j, r+1)])


def extra(p, g, i):
    t, j, k, c, d, a, e, b, f, x, sign = single.DATA['attain'][str(i)]
    assert t in (383, 484) and sign in (-1, 1)
    assert {r for r in g if t in r} == {tuple(sorted((t, u, c))) for u in (j, k)}
    r = len(p)
    p.append(five.point(p, t, j, c, d, a))
    p.append(five.point(p, t, k, c, e, b))
    p.append(five.point(p, t, r, j, f, x))
    p.append(five.roots(p, t, r+2, r+1)[sign])
    fan = [(t, j, r), (t, k, r+1), (t, r, r+2), (t, r+2, r+3), (t, r+1, r+3)]
    g.extend(tuple(sorted(face)) for face in fan)


def verify(bases, original):
    # The two-root check is common. Restore 558 separately on each old disk.
    reflected_inputs(bases, original)
    for q, h in bases:
        es = tri.edges(h[:847])
        bridges = set(h[847:1232])
        for sides, counts in COUNTS.items():
            changed = {558, *sides}
            old = q[:617]
            old[558] = original[558]
            for i in changed:
                anchors = sorted({j for e in es if i in e for j in e}-{i})
                assert len(anchors) == 3 and changed.isdisjoint(anchors)
                if i != 558:
                    old = tri.reflected(old, i, anchors, es)
                assert five.norm2(five.sub(old[i], q[i])).lo > 0
            for targets, rows, expected in zip(TARGETS, DATA, counts, strict=True):
                p, g = old.copy(), h[:847]
                local(p, g, rows, bridges)
                for i in sides:
                    extra(p, g, i)
                stars = tri.identify6(p, g)
                required = targets | {429} | ({383, 484} if sides else set())
                assert {t for t, n in stars.items() if n == 7} == set(range(232)) | required
                assert tri.check_pairs(p, g, changed | set(range(617, len(p)))) == expected
                print('stars', sorted(required), 'reflections', sorted(changed))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0])
