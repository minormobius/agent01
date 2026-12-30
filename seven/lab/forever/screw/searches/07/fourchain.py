"""Exact unit realization, projection and cut tests for fourchain.md.

Python 3.10+, standard library. The integers below are a starting box,
not exact unit coordinates. The proof uses the verified inverse bounds.
"""
from collections import Counter
from fractions import Fraction as Q
from itertools import combinations

SCALE = 10**15
RADIUS = Q(1, 10**9)
# 0..15 on an annulus, then 16..18 in the following strip.
POINTS = (
    (-420350252896735, 441638029724417, 204417662250290),
    (421922614017066, 140420460706222, 651457250850197),
    (371435693800979, 178011621921225, -346559770791018),
    (-108114653272090, 860986974991384, 204417662250290),
    (-501134447162698, 551461223043019, -661451410122077),
    (-913654169355390, 268444919076125, 204417662250290),
    (-404468240451525, -392730971353584, -346559770791020),
    (-383616902066234, -452121595209038, 651457250850196),
    (860131217512600, 333425403003229, 1529365168613457),
    (469998963648502, 1079985405352570, 990435685854284),
    (-246913158932421, 1715794429265205, 704456851658850),
    (-753674194670098, 894779885352455, 967379599518016),
    (-1688493566239572, 662894747533934, 698414870608557),
    (-1012193855121752, 111740302055794, 1187135115709614),
    (-712251066033399, -774940904763269, 1539031067302964),
    (222767481418081, -432657293810618, 1446390657141200),
    (592350922978894, 2063669069459582, 1122331277202208),
    (76590607254925, 2636223968257886, 485014884359238),
    (889504221105208, 3000770963483771, 939192101630922),
)
SHIFT = (827384062287500, 4376864935139816, -797232471867168)
CUT = {4, 5, 12}
INNER = {0, 2, 4, 6}
FULL = {1, 3, 5, 7}


def plus(a, b):
    return tuple(x+y for x, y in zip(a, b, strict=True))


def minus(a, b):
    return tuple(x-y for x, y in zip(a, b, strict=True))


def pt(i):
    k, v = divmod(i, 19)
    return plus(POINTS[v], tuple(k*x for x in SHIFT))


def band():
    # The eight alternating triangles, then the four outside fans.
    faces = [tuple((i+j) % 8 for j in range(3))[::(-1)**i] for i in range(8)]
    for i in range(4):
        a, b = 2*i+1, (2*i+3) % 8
        u, w, z = 2*i+9, 2*i+8, (2*i-1) % 8+8
        faces.extend([(a, u, b), (a, z, w), (a, w, u)])
    return faces


def strip():
    v = [9, 10, 16, 17, 18, 19+14, 19+15]
    return [tuple(v[i:i+3])[::(-1)**(i+1)] for i in range(5)]


def patch(n):
    return [tuple(i+19*k for i in f) for k in range(n)
            for f in band() + (strip() if k < n-1 else [])]


def edges(faces):
    return sorted({e for f in faces for e in combinations(sorted(f), 2)})


def topology(n):
    faces = patch(n)
    vertices = set().union(*map(set, faces))
    assert vertices == set(range(19*n-3))
    directed = Counter((a, b) for i, j, k in faces for a, b in ((i, j), (j, k), (k, i)))
    assert set(directed.values()) == {1}
    rim = [(i, j) for i, j in directed if (j, i) not in directed]
    successor = dict(rim)
    assert len(rim) == len(successor) == len(set(successor.values()))
    assert set(successor) == set(successor.values())
    loops = []
    while successor:
        first = x = min(successor)
        component = set()
        while x in successor:
            component.add(x)
            x = successor.pop(x)
        assert x == first
        loops.append(component)
    assert len(loops) == n+1
    assert sum(len(loop) for loop in loops) == 4*n+8*n+3*(n-1)
    hits = set()
    for v in vertices:
        arcs = [(f[(j+1) % 3], f[(j+2) % 3]) for f in faces
                for j in range(3) if f[j] == v]
        link = dict(arcs)
        assert len(arcs) == len(link) == len(set(link.values()))
        start = set(link)-set(link.values())
        assert len(start) <= 1
        x = next(iter(start)) if start else min(link)
        for _ in arcs:
            x = link.pop(x)
        assert not link
        if start:
            assert 1 <= len(arcs) <= 4
        else:
            assert len(arcs) == 7 and x == min(i for i, _ in arcs)
            hits.add(v)
    assert hits == {19*k+i for i in FULL for k in range(n)}
    ed = edges(faces)
    assert len(vertices)-len(ed)+len(faces) == 1-n
    reached = {0}
    for _ in vertices:
        for a, b in ed:
            if a in reached or b in reached:
                reached.update([a, b])
    assert reached == vertices
    outer = max(loops, key=len)
    for k in range(n):
        assert {19*k+i for i in INNER} in loops
        assert 19*k+12 in outer
        pairs = [e for e in ed if set(e) <= {19*k+i for i in CUT}]
        assert pairs == [(19*k+4, 19*k+5), (19*k+5, 19*k+12)]
    print('patch', n, 'annuli, V/E/F', len(vertices), len(ed), len(faces),
          'full', len(hits), 'rim lengths', sorted(map(len, loops)))


def determinant(i, j, k):
    a, b, _ = minus(pt(j), pt(i))
    c, d, _ = minus(pt(k), pt(i))
    return a*d-b*c


def projection():
    # This includes one pair of adjacent periods and a terminal annulus.
    faces = patch(3)
    floor = SCALE**2//64
    assert min(determinant(*f) for f in faces) > floor
    pairs = 0
    for f, g in combinations(faces, 2):
        common = set(f) & set(g)
        # A supporting oriented edge must contain every shared vertex.
        # All other vertices in the opposite face must be strictly outside.
        assert any(common <= {i, j} and
                   all(determinant(i, j, v) < -floor for v in b if v not in common)
                   for a, b in ((f, g), (g, f))
                   for i, j in zip(a, a[1:]+a[:1], strict=True)), (f, g)
        pairs += 1
    # Coordinate differences in a determinant above, and the y range
    # including the end edge in the next period.
    for axis in range(2):
        coords = [pt(i)[axis] for i in range(54)]
        assert max(coords)-min(coords) < 12*SCALE
    assert 4*SCALE < SHIFT[1]
    assert all(-SCALE < pt(i)[1] < 4*SCALE for f in band()+strip() for i in f)
    assert 100*RADIUS < Q(1, 64)
    print('projection', pairs, 'face pairs, all signed margins > 1/64')


def inverse_bound(matrix):
    """Infinity norm of a right inverse from rational row reduction."""
    m, n = len(matrix), len(matrix[0])
    assert m <= n
    rows = [list(r)+[Q(i == j) for j in range(m)] for i, r in enumerate(matrix)]
    pivots = []
    for i in range(m):
        # Complete pivoting on the remaining coefficient block.
        value, row, col = max((abs(rows[j][k]), j, k) for j in range(i, m)
                              for k in range(n) if k not in pivots)
        assert value > 0
        rows[row], rows[i] = rows[i], rows[row]
        pivots.append(col)
        p = rows[i][col]
        rows[i] = [x/p for x in rows[i]]
        for j in range(m):
            c = rows[j][col]
            if j != i and c:
                rows[j] = [x-c*y for x, y in zip(rows[j], rows[i], strict=True)]
    inv = [r[n:] for r in rows]
    for i, r in enumerate(matrix):
        active = [(r[p], inv[k]) for k, p in enumerate(pivots) if r[p]]
        assert all(sum(x*y[j] for x, y in active) == (i == j) for j in range(m))
    return max(sum(map(abs, row)) for row in inv)


def bound(label, constraints, free):
    # Derivative of half squared lengths. Repeated vertices one period
    # away have identical variables. The period vector stays fixed.
    columns = {(v, k): i for i, (v, k) in enumerate(
        (v, k) for v in sorted(free) for k in range(3))}
    mat = []
    for a, b in constraints:
        row = [Q(0)]*len(columns)
        for k, x in enumerate(minus(pt(a), pt(b))):
            for i, sign in ((a, 1), (b, -1)):
                if i % 19 in free:
                    row[columns[i % 19, k]] += Q(sign*x, SCALE)
        mat.append(row)
    L = inverse_bound(mat)
    assert 12*RADIUS*L < Q(1, 2)
    print(label, 'full row rank', len(mat), 'right inverse norm <=', -(-L//1))
    return L


def equations():
    ann = edges(band())
    bridge = [e for e in edges(strip()) if set(e) & {16, 17, 18}]
    assert len(ann) == 36 and len(bridge) == 9
    assert set(edges(strip()))-set(bridge) == {(9, 10), (33, 34)}
    period = ann+bridge
    residual = max(abs(Q(sum(x*x for x in minus(pt(a), pt(b)))-SCALE**2,
                         2*SCALE**2)) for a, b in period)
    assert residual < Q(1, 10**13)
    L = bound('period', period, set(range(19)))
    assert L*(residual+6*RADIUS**2) < RADIUS
    bound('cut held', [e for e in ann if not set(e) <= CUT], set(range(16))-CUT)
    bound('ends held', bridge, {16, 17, 18})
    print('exact periodic unit realization within 1e-9 per coordinate')


def dot(a, b):
    return sum(x*y for x, y in zip(a, b, strict=True))


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y*w-z*v, z*u-x*w, x*v-y*u


def obstruction():
    # Listed, uncorrected coordinates and double-area normals.
    p = [tuple(Q(x, SCALE) for x in row) for row in POINTS]
    normals = [cross(minus(p[j], p[i]), minus(p[k], p[i]))
               for i, j, k in band()[:8]]
    signs = [dot(n, minus(p[(i+3) % 8], p[i])) for i, n in enumerate(normals)]
    assert min(signs[:6]) > Q('.4') and max(signs[6:]) < Q('-.7')
    ids = [6, 1, 3, 5, 0]
    hull = [normals[i][:2] for i in ids]
    assert all(Q('.016') < normals[i][2] < Q('.0165') for i in ids)
    for a, b in zip(hull, hull[1:]+hull[:1], strict=True):
        x, y = minus(b, a)
        inward = (-y, x)
        assert all(dot(inward, minus(c, a)) > 0 for c in hull if c not in (a, b))
        offset = -dot(inward, a)
        assert offset > 0 and offset**2 > Q('.47')**2*dot(inward, inward)

    u, v, w = [minus(p[i], p[0]) for i in (2, 6, 4)]
    # These tests have slack for the correction within RADIUS.
    slack = 100*RADIUS
    for a in (u, v):
        assert Q('.5509')+slack < -a[2] < Q('.551')-slack
        assert dot(a[:2], a[:2]) < Q('.835')**2-slack
    assert dot(w[:2], w[:2]) < Q('.137')**2-slack
    assert dot(w, w) < Q('.877')**2-slack
    assert Q('.53')+slack < dot(u, v) < Q('.54')-slack
    z1 = cross(u, v)
    z2 = plus(cross(u, w), cross(w, v))
    assert z1[2] < Q('-.65') and z2[2] > Q('.13')
    assert dot(z1[:2], z1[:2]) < 1 and dot(z2[:2], z2[:2]) < 1

    # Implications for every allowed direction, with decimal constants exact.
    assert Q('.0165') + slack < Q('.036')*Q('.47')
    assert Q('.9993')**2 + Q('.036')**2 < 1
    assert Q('.5509')*Q('.9993')-Q('.835')*Q('.036') > Q('.52')
    assert Q('.551')+Q('.835')*Q('.036') < Q('.582')
    assert 1-Q('.582')**2 > Q('.80')**2 and 1-Q('.52')**2 < Q('.855')**2
    assert Q('.137')+Q('.877')*Q('.036') < Q('.17')
    assert Q('.53')-Q('.582')**2 > Q('.19')
    assert Q('.54')-Q('.52')**2 < Q('.27')
    assert Q('.52')**2*(Q('.75')-Q('.17')**2) > (Q('.855')/2)**2
    assert Q('.17')*2*Q('.855') < Q('.30')
    assert Q('.80')**2+Q('.19') >= Q('.83')
    assert Q('.17')+Q('.685')*Q('.30')/Q('1.13') < Q('.4')
    assert 1-2*Q('.4')**2 > Q('.5')
    print('mixed folds and all-direction projection obstruction at vertex 0 pass')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    for size in (1, 2, 3):
        topology(size)
    projection()
    equations()
    obstruction()
