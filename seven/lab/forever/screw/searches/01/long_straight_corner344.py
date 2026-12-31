"""Resolve the two simultaneous coincidences in the 344 angle rectangle."""

from long_straight_paths import circle, joint
from long_straight_19 import collision
from check import I, Q, add, cross, dot, rat, scale, sub


def section(p, h, r, side, sign, first_sign=-1):
    # The origin for all ray arithmetic is center 344.
    u, a, b, v = [sub(p[i], p[344]) for i in (568, 176, 177, 407)]
    one, half = rat(1), rat(1, 2)
    c = half.root()
    x = h*r
    y = c + rat(side)*h*(one-r)
    # E = (A-a)/x and F = (B-B(c))/h with removable factors cancelled.
    assert first_sign in (-1, 1)
    numer = add(scale(sub(a, scale(u, half)), -x), scale(cross(u, a), rat(first_sign)))
    E = scale(numer, rat(2)*(one+x*x).inv())
    numer = add(scale(sub(b, scale(v, half)), -(y+c)), scale(cross(v, b), one-y*c))
    F = scale(numer, rat(2*side)*(one-r)*((one+y*y)*(one+c*c)).inv())
    A = add(a, scale(E, x))
    B = circle(v, b, 1, y, 1)
    q = dot(A, B)
    if 2*q.lo <= -Q or q.hi >= Q:
        return None
    k = ((rat(2)+rat(4)*q)*(one-q).inv()).root()
    X = scale(add(add(A, B), scale(cross(A, B), rat(sign)*k)),
              (rat(2)*(one+q)).inv())
    w = p + [add(p[176], scale(E, x)), add(p[344], B), add(p[344], X)]
    changes = {617: (176, E)}
    C = add(X, b)
    d = dot(cross(A, B), C)
    # Only rescale the positive branch with certified positive denominator.
    # On the other branch use the direct enclosure even if d excludes zero.
    if sign == 1 and d.lo > 0:
        # Solve the three scalar-product equations for (X-b)/h.
        H = scale(add(scale(cross(B, C), -r*dot(E, b)),
                      scale(cross(C, A), -dot(F, b))), d.inv())
        changes[619] = (177, H)
        w[619] = add(p[177], scale(H, h))
    return w, changes


def blocked(section_data, rows):
    if section_data is None:
        return False
    w, changes = section_data
    signs = {}
    for row in rows:
        for key, _ in row:
            if key in signs:
                continue
            # Sorted indices put the old point before its replacement.
            # Subtract its column before dividing by the positive factor.
            columns = []
            for i in key[1:]:
                if i in changes and changes[i][0] in key:
                    columns.append(changes[i][1])
                else:
                    columns.append(sub(w[i], w[key[0]]))
            u, v, z = columns
            d = dot(u, cross(v, z))
            signs[key] = 1 if d.lo > 0 else -1 if d.hi < 0 else 0
    return bool(collision(rows, signs))


def cover(p, left, right, rows, *, test, depth_limit):
    assert left[0] == [344, 568, 176] and left[2] == [[1, -1, 0, 32]]
    assert right[0] == [344, 407, 177]
    assert right[2] == [[-1, -1, 249, 1000], [1, 1, 685, 1000]]
    rest = right[:2] + [[[-1, -1, 249, 1000], [1, 1, 745, 1000]]]
    ordinary, empty = joint(p, left, rest, rows, test=test, depth_limit=depth_limit)
    counts = rescaled(p, rows, 32, 685, 745, 70)
    print("344 ordinary, empty, rescaled on each side", ordinary, empty, counts)
    return ordinary + sum(counts), empty


def rescaled(p, rows, xmax, ymin, ymax, limit, *, first_sign=-1):
    c = rat(1, 2).root()
    unit = Q//1000
    H = limit*unit
    assert xmax*unit + max(c.hi-ymin*unit, ymax*unit-c.lo) <= H

    def visit(side, h, r, depth):
        if all(blocked(section(p, h, r, side, s, first_sign), rows) for s in (1, -1)):
            return 1
        assert depth < 20
        if (h.hi-h.lo)*Q > H*(r.hi-r.lo):
            m = (h.lo+h.hi)//2
            return (visit(side, I(h.lo, m), r, depth+1)
                    + visit(side, I(m, h.hi), r, depth+1))
        m = (r.lo+r.hi)//2
        return (visit(side, h, I(r.lo, m), depth+1)
                + visit(side, h, I(m, r.hi), depth+1))

    return [visit(side, I(0, H), I(0, Q), 0) for side in (-1, 1)]
