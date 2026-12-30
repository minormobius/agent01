"""Following one side of a bridge after the five-face closures in joins.py."""
from math import isqrt
import json

from joins import (HERE, H, Q, check, links, dot, sub, cross, branches, grid,
                   clash, box, geometry, location, velocity, edges, faces, block, orientation_margin)

# Center, first tip direction seed / H, branch, first normal speed / H
STEPS = {
    'C': [(1769, (492030644696, -37424835076, 869773089029), 1, 22454110746990)],
    'D': [(1698, (-793724280155, 600946176953, -94156569059), -1, 2149367054669),
          (1700, (-873408250242, -264131700737, -409136252459), -1, 1566575444672),
          (1702, (140009216135, -576583580999, -804952665391), -1, 11178299089814)]
}


def cramer(rows, rhs):
    a, b, c = rows
    u, v, w = cross(b, c), cross(c, a), cross(a, b)
    det = dot(a, u)
    assert 100*abs(det) > 18*Q**3
    return tuple((x*rhs[0]+y*rhs[1]+z*rhs[2])//det for x, y, z in zip(u, v, w))


def extend(x, v, t, i, h, s, speed):
    f = links(t)[i]
    assert len(f) == 5
    a, b, n = f[-1], f[0], len(x)
    e = sub(x[a], x[i])
    u = tuple(d*Q**2-c*dot(h, e) for d, c in zip(h, e))
    scale = isqrt(3*Q**8//(4*dot(u, u)))
    first = tuple(c+d//2+w*scale//Q**3 for c, d, w in zip(x[i], e, u))
    rows = [sub(first, x[j]) for j in (i, a)]
    r = tuple(d//Q for d in cross(e, rows[0]))
    rhs = [dot(w, v[j]) for w, j in zip(rows, (i, a))]
    x.append(first)
    v.append(cramer(rows+[r], rhs+[speed*Q**2//H]))
    last = dict(branches(x, i, n, b))[s]
    rows = [sub(last, x[j]) for j in (i, n, b)]
    x.append(last)
    v.append(cramer(rows, [dot(w, v[j]) for w, j in zip(rows, (i, n, b))]))
    new = [(i, a, n), (i, n, n+1), (i, n+1, b)]
    p = grid(x)
    assert clash(p, [(g, box(p, g)) for g in t], new) is None
    geometry(p, new)
    t.extend(new)


def stop(x, t):
    # The terminal fan on D has one piercing and one local motion obstruction.
    i, n = 888, len(x)
    f = links(t)[i]
    assert f == [2165, 1702, 1442, 335, 546, 1441] and n == 2167
    p = grid(x)
    boxes = [(g, box(p, g)) for g in t]
    new = faces(i, f, n)
    tips = dict(branches(x, i, f[-1], f[0]))
    assert set(tips) == {-1, 1}
    hit = clash(p+grid([tips[1]]), boxes, new)
    assert hit == ('piercing', (888, 1441, 2167), (546, 887, 1440))
    pt = p+grid([tips[-1]])
    assert clash(pt, boxes, new) is None
    geometry(pt, new)
    orientation_margin(pt, t+new)
    block(pt, t+new, ([888, 1441, 2165, 2167],
                      [776236013, 116245537, -309711873, 766574453, -147150707,
                       335992643, 1852171652, 1010830186, 100000000, 100000000,
                       100000000, 100000000, 100000000, 100000000, 100000000,
                       100000000, 414262542, 816010464, 858834393, 111205437]))
    print('  D 888, positive branch pierces, negative branch blocked on four sites')


def run(name, data):
    x, v, t, remap, dst, ball = check(name, data)
    for step in STEPS[name]:
        i = step[0]
        f = links(t)[i]
        a, b = f[-1], f[0]
        extend(x, v, t, *step)
        remap.extend([dst[remap[i], remap[a]], dst[remap[b], remap[i]]])
        assert remap[-1] == dst[remap[i], remap[-2]]
        assert len(set(remap)) == len(x)
        low, complete = velocity(x, v, t, {}, name)
        occupied = [j for j in location(ball, t, remap) if j >= 2240]
        assert len(occupied) == len(set(occupied))
        print('  along bridge', i, 'V E F', len(x), len(edges(t)), len(t),
              'full stars', complete, 'seventh', len(occupied), 'margin floor ppm', low)
    if name == 'D':
        stop(x, t)
    return x, v, t, remap, dst, ball


if __name__ == '__main__':
    data = json.loads((HERE/'joins.json').read_text())
    for name in 'CD':
        run(name, data[name])
