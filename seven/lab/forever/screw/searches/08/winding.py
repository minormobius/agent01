"""Exact check of the certificates for winding.md. Standard library only: python3 -BS winding.py

Every coordinate is an integer over 10**40, within one unit of its algebraic value. A certificate for one
displacement coordinate x of one vertex writes x as
    sum lam*(-q) + sum om*(edge term) + (rest).d,     lam >= 0,
where q is a corner pressure. With -q <= 40*DELTA*s, |edge term| <= 4*DELTA*s and |d| <= s this gives x <= bound*s.
"""
import json
from fractions import Fraction as Q
from itertools import combinations, permutations, product
from math import isqrt
from pathlib import Path

ONE, DELTA, SCALE = 10 ** 40, Q(1, 1000), 10 ** 6
root = lambda n, d=1: isqrt(n * ONE * ONE // d)      # sqrt(n/d), as an integer over ONE
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
sub = lambda a, b: [x - y for x, y in zip(a, b)]


def cross(a, b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]


def octahedron():
    h = root(1, 2)
    return [[h*s*(i == k) for k in range(3)] for s in (1, -1) for i in range(3)], [(0, 1, 2), (3, 4, 5)]


def site():
    half, phi, pts = ONE // 2, (ONE + root(5)) // 4, []
    for i in range(3):
        for a, b in product((-1, 1), repeat=2):
            v = [0, a*half, b*phi]
            pts.append(v[i:] + v[:i])
    return pts, [(0, 6, 9), (1, 4, 10), (2, 5, 8), (3, 7, 11)]


def prism():
    u, half = [(root(1, 3), 0), (-root(1, 12), ONE//2), (-root(1, 12), -ONE//2)], ONE//2
    far = lambda x: -(x + x*root(6)//ONE)//2
    pts = [[*x, -half] for x in u] + [[*x, half] for x in u] + [[far(x) for x in u[(i+2) % 3]] + [0] for i in range(3)]
    return pts, [(0, 3, 6), (1, 4, 7), (2, 5, 8)]


def patch(make):
    """Points, retained faces turned outward, and twice their unit normals."""
    pts, holes = make()
    close = {(i, j) for i, j in combinations(range(len(pts)), 2)
             if abs(dot(sub(pts[i], pts[j]), sub(pts[i], pts[j])) - ONE**2) < 100*ONE}
    mid, faces, normals = [sum(c)//len(pts) for c in zip(*pts)], [], []
    every = [f for f in combinations(range(len(pts)), 3) if set(combinations(f, 2)) <= close]
    assert set(holes) <= set(every) and len(every) == 2*len(pts)-4 and len(close) == 3*len(pts)-6
    four_over_root3 = root(16, 3)
    planes = {}
    for i, j, k in every:
        n = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]))
        if dot(n, sub(pts[i], mid)) < 0:
            j, k, n = k, j, [-x for x in n]
        n = [x*four_over_root3//ONE**2 for x in n]
        assert all(dot(n, sub(pts[v], pts[i])) < -ONE**2//10 for v in range(len(pts)) if v not in (i, j, k))
        planes[frozenset((i, j, k))] = n
        if tuple(sorted((i, j, k))) not in holes:
            faces.append((i, j, k)); normals.append(n)
    # Every fold is obtuse inside the solid: outward unit normals at an edge have positive product.
    for f, g in combinations(planes, 2):
        if len(f & g) == 2:
            assert dot(planes[f], planes[g]) > 0
    return pts, faces, normals


def turn(faces):
    """Six consecutive faces of the strip round an octahedron, with eight different vertices."""
    keep = {frozenset(f): i for i, f in enumerate(faces)}
    c = next(c for c in permutations(range(6)) if all(frozenset((c[i], c[(i+1) % 6], c[(i+2) % 6])) in keep for i in range(6)))
    out = []
    for i in range(6):
        a = keep[frozenset((c[i], c[(i+1) % 6], c[(i+2) % 6]))]
        out.append((a, [next(v for v in (i, i+1, i+2) if c[v % 6] == x) for x in faces[a]]))
    return out, 8, [2, 3, 4, 5]


def ball(faces):
    """The patch cut open to a disk, with one more copy glued on at each side of each cut, in the universal cover."""
    ends = {}
    for a, f in enumerate(faces):
        for e in combinations(sorted(f), 2):
            ends.setdefault(e, []).append(a)
    inner = {e: x for e, x in ends.items() if len(x) == 2}
    seen, todo, tree = {0}, [0], set()
    while todo:
        a = todo.pop(0)
        for e, x in inner.items():
            if a in x and (b := sum(x)-a) not in seen:
                seen.add(b); todo.append(b); tree.add(e)
    assert len(seen) == len(faces)
    cuts = [e for e in inner if e not in tree]
    copies = [0] + [s*(k+1) for k in range(len(cuts)) for s in (1, -1)]
    up = {}

    def find(x):
        while up.setdefault(x, x) != x:
            x = up[x]
        return x
    glue = [(w, a, w, b, e) for w in copies for e, (a, b) in inner.items() if e in tree]
    for k, e in enumerate(cuts):
        a, b = inner[e]
        glue += [(0, a, k+1, b, e), (-(k+1), a, 0, b, e)]
    for w, a, x, b, e in glue:
        for c in e:
            up[find((w, a, c))] = find((x, b, c))
    names, out = {}, []
    for w in copies:
        for a, f in enumerate(faces):
            out.append((a, [names.setdefault(find((w, a, c)), len(names)) for c in f]))
    return out, len(names), sorted({v for _, vs in out[:len(faces)] for v in vs})


def system(name):
    make, cover = {'turn': (octahedron, turn), 'prism': (prism, ball), 'site': (site, ball)}[name]
    pts, faces, normals = patch(make)
    cells, count, targets = cover(faces)
    label, pressure, edges = {}, [], {}
    for a, vs in cells:
        assert len(set(vs)) == 3
        for c, v in zip(faces[a], vs):
            assert label.setdefault(v, c) == c
        pressure += [(v, normals[a]) for v in vs]
        for x, y in combinations(sorted(vs), 2):
            edges.setdefault((x, y), []).append(a)
    assert len(label) == count and all(len(set(x)) == len(x) <= 2 for x in edges.values())
    # The piece is a disk: connected (by gluing) with Euler characteristic one.
    assert count - len(edges) + len(cells) == 1
    return pts, label, pressure, sorted(edges), targets, len(cells)


def main():
    table = json.loads(Path(__file__).with_name('winding.json').read_text())
    for name in ('turn', 'prism', 'site'):
        pts, label, pressure, edges, targets, cells = system(name)
        want, worst = set(product(targets, range(3), (1, -1))), 0
        for v, t, s, lam, om in table[name]:
            want.remove((v, t, s))
            rest = {(v, t): s*ONE*SCALE}
            for i, c in lam:
                assert c >= 0
                w, n = pressure[i]
                for k in range(3):
                    rest[w, k] = rest.get((w, k), 0) + c*n[k]
            for i, c in om:
                x, y = edges[i]
                e = sub(pts[label[x]], pts[label[y]])
                for k in range(3):
                    rest[x, k] = rest.get((x, k), 0) - c*e[k]
                    rest[y, k] = rest.get((y, k), 0) + c*e[k]
            size = sum(c for _, c in lam) + sum(abs(c) for _, c in om)
            bound = Q(sum(map(abs, rest.values())) + 1000*size, ONE*SCALE)
            bound += DELTA*Q(40*sum(c for _, c in lam) + 4*sum(abs(c) for _, c in om), SCALE)
            worst = max(worst, bound)
        assert not want and 3*worst**2 < 1
        ratio = Q(isqrt(int(3*worst**2*10**12))+1, 10**6)
        print(f'{name}: {cells} faces, {len(label)} vertices, {len(targets)} pinned, |d| <= {float(ratio):.4f} max|d|')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    main()
