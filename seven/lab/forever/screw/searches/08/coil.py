"""Checks for section 2 of winding.md. Standard library, floating point: python3 -BS coil.py"""
from math import acos, cos, degrees, pi, sin, sqrt

dot = lambda a, b: sum(x*y for x, y in zip(a, b))
add = lambda a, b, k=1: [x + k*y for x, y in zip(a, b)]


def cross(a, b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]


def coil(t, count):
    """Unit triangles (i, i+1, i+2), each folded inward by t from the one before; and their outward unit normals."""
    v, n = [[0., 0., 0.], [1., 0., 0.], [.5, sqrt(3)/2, 0.]], [[0., 0., 1.]]
    while len(v) < count:
        a, b, c = v[-3:]
        flat = [(y+z)/2-x for x, y, z in zip(a, b, c)]                    # length sqrt(3)/2, across the shared edge
        out = n[-1]
        mid = [(y+z)/2 for y, z in zip(b, c)]
        v.append([m + cos(t)*f - sin(t)*sqrt(3)/2*o for m, f, o in zip(mid, flat, out)])
        n.append([cos(t)*o + sin(t)*f*2/sqrt(3) for f, o in zip(flat, out)])
    return v, n


worst = 0
for k in range(1, 180):
    t = k*pi/180
    C, S = cos(t), sin(t)
    v, n = coil(t, 10)
    for i in range(8):
        assert all(abs(dot(n[i], add(v[i+a], v[i], -1))) < 1e-9 for a in (1, 2))
        assert all(abs(dot(e, e)-1) < 1e-9 for e in (add(v[i+1], v[i], -1), add(v[i+2], v[i], -1)))
    j = 4
    u, back = add(v[j+1], v[j], -1), add(v[j], v[j-1], -1)
    w = cross(n[j-2], n[j])
    w = w if dot(w, n[j-1]) > 0 else [-x for x in w]
    rays = (back, [-x for x in u], w)
    # Each ray lies in two of the three planes at v[j] and on the outer side of the third.
    assert all(min(dot(m, r) for m in n[j-2:j+1]) > -1e-9 < max(dot(m, r) for m in n[j-2:j+1]) for r in rays)
    table = ([-u[i] for i in range(3)], add(v[j], v[j+2], -1), back, add(v[j], v[j-2], -1))
    want = ((.5, (1-3*C)/4, 1, .5), (1, .5, .5, (1-3*C)/4), (-1.5*S*C, .75*S*(1-C), -1.5*S*C, .75*S*(1-C)))
    worst = max(worst, max(abs(dot(r, g)-x) for r, row in zip(rays, want) for g, x in zip(table, row)))
    # Six faces: tensions x on 23, 45 and z on 24, 35.  Endless: x on every step, z on every second step.
    dots = lambda g: [dot(r, g) for r in rays]
    if C < 1/sqrt(3)-1e-9:
        x, z = (1, 1) if C <= 0 else (1, (2*C/(1-C) + (2/(3*C-1) if 3*C > 1 else 9))/2)
        end = add([x*c for c in table[0]], table[1], z)
        inner = add([x*c for c in table[2]], table[1], z)
        assert min(dots(end)) > 0 and min(dots(inner)) > 0
    z = 1 if C <= 0 else 1+2*C/(1-C)
    assert min(dots([a+c+z*(b+d) for a, b, c, d in zip(*table)])) > 0
    if C < -1e-9:
        assert min(dots(table[0])) > 0 and min(dots(table[2])) > 0
print('179 folds from 1 to 179 degrees: twelve products agree, largest mismatch', '%.0e' % worst)
print('six faces pin the middle above', round(degrees(acos(1/sqrt(3))), 4), 'degrees, four faces above 90, an endless coil always')
