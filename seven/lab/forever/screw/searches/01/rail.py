"""An exact simultaneous four-star extension on frame D. See rail.md."""
from math import isqrt
import json

from joins import (HERE, Q, check, links, dot, sub, cross, grid, band, index, frame,
                   clash, box, geometry, location, velocity, edges)
from chain import extend, STEPS

PARENTS = [(888, 1702), (888, 2161, 1441), (1702, 1700), (1702, 2161, 2163),
           (1700, 1698), (1700, 2163, 2165), (1698, 2165, 2159)]
NEW = [(888, 2161, 1702), (888, 1441, 2162), (888, 2162, 2161),
       (1702, 2161, 2164), (1702, 2164, 2163), (1702, 2163, 1700),
       (1700, 2163, 2166), (1700, 2166, 2165), (1700, 2165, 1698),
       (1698, 2165, 2167), (1698, 2167, 2159)]


def complete(t):
    return {i for i, f in links(t).items() if f[0] == f[-1]}


def refit(x, v, t, remap, dst, ball, data, through):
    old = complete(t)
    assert len(x) == len(remap) == 2161
    assert len(data['v']) == 86+through
    parents_by_tip = PARENTS + ([(2162, 2161)] if through else [])
    new = NEW + ([(2162, 2168, 2161)] if through else [])
    if through:
        # The extra face crosses an edge of the first collar. Add a second.
        _, _, t0 = frame('D')
        for _ in range(2):
            fans = links(t0)
            rim = {i: f[0] for i, f in fans.items() if f[0] != f[-1]}
            n, t0 = band(len(fans), t0, rim)
            assert n == len(links(t0))
        outer = index(t0)
        assert dst.items() <= outer.items()
        dst = outer
    for y, parents in zip(data['x'], parents_by_tip, strict=True):
        i = len(x)
        assert len(y) == 3 and all(type(k) is int for k in y)
        rows = [sub(y, x[j]) for j in parents]
        if len(rows) == 2:
            rows.append(tuple(k//Q for k in cross(*rows)))
            assert dot(rows[-1], rows[-1]) < Q**2
        assert 100*abs(dot(rows[0], cross(*rows[1:]))) > 18*Q**3
        a, b = next((g[j-2], g[j-1]) for g in new if max(g) == i
                    for j in range(3) if g[j] == i)
        remap.append(dst[remap[a], remap[b]])
        x.append(tuple(y))
    assert len(set(remap)) == len(x)
    assert all(dst[remap[i], remap[j]] == remap[k] for i, j, k in new)
    assert set(edges(new))-set(edges(t)) == {
        (j, i) for i, parents in enumerate(parents_by_tip, 2161) for j in parents}
    p = grid(x)
    assert clash(p, [(g, box(p, g)) for g in t], new) is None
    geometry(p, new)
    t.extend(new)
    occupied = [j for j in location(ball, t, remap) if j >= 2240]
    assert len(occupied) == len(set(occupied))
    low, count = velocity(x, v, t, data['v'], 'D')
    assert count == 625 and complete(t) == old | {1698, 1700, 1702, 888}
    assert len(occupied) == 299
    print('  through' if through else '  rail', 'D, V E F', len(x), len(edges(t)), len(t), 'full stars', count,
          'seventh', len(occupied), 'margin floor ppm', low)
    v.extend([None]*len(parents_by_tip))
    for i, u in data['v'].items():
        v[int(i)] = tuple(u)
    return x, v, t, remap, dst, ball


def run(through=False, over=False):
    through = through or over
    base = check('D', json.loads((HERE/'joins.json').read_text())['D'])
    x, v, t = [u.copy() for u in base[:3]]
    for step in STEPS['D'][:2]:
        extend(x, v, t, *step)
    data = json.loads((HERE/'rail.json').read_text())
    if through:
        alt = json.loads((HERE/('over.json' if over else 'through.json')).read_text())
        assert [i for i, (a, b) in enumerate(zip(data['x'], alt['x']), 2161)
                if a != b] == [2163, 2164, 2166]
        data = alt
    result = refit(*base, data, through)
    if over:
        u = result[0]
        c, d, f, b = (sub(u[k], u[2161]) for k in (1702, 888, 2162, 2164))
        assert dot(cross(d, f), c)*1000 > 391*Q**3
        assert dot(cross(d, f), b)*1000 > 13*Q**3
        print('  L on positive side, triple >0.013')
    for i, j in [(2163, 2163), (2161, 2165)]:
        d = sub(x[i], result[0][j])
        z = isqrt(dot(d, d)*10**12)//Q
        assert (10*z+1)**2*Q**2 < dot(d, d)*10**14 < (10*z+9)**2*Q**2
        print('  old', i, 'new', j, 'displacement floor ppm', z)
    return result


if __name__ == '__main__':
    run()
    run(through=True)
