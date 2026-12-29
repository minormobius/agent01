"""Optional SymPy checks of cycle.md, separate from the interval proof."""

from sympy import Matrix, Rational, cancel, expand, rem, symbols

from strip import build, topology


def check_fans():
    # Three first-rim parents W[-2], E[0], W[0]. Recover the actual
    # fan paths from the strip faces, including both shared junctions.
    faces, parents = build(3)
    depth = topology(3, faces, parents)

    def fan(parent):
        edges = set()
        for face in faces:
            for a, k in face:
                if a != parent[0]:
                    continue
                pair = frozenset((b, j - k + parent[1]) for b, j in face if b != a)
                if all(depth[b] == depth[a] + 1 for b, _ in pair):
                    edges.add(pair)
        vertices = set().union(*edges)
        ends = {v for v in vertices if sum(v in e for e in edges) == 1}
        assert len(ends) == 2 and len(edges) + 1 == len(vertices)
        return vertices, ends

    sites, ends = fan((2, 0))
    assert len(sites) == 4
    for k in (-2, 0):
        short, tips = fan((1, k))
        assert len(short) == 3 and len(short & sites) == 1
        assert short & sites == tips & ends
        for v in short | sites:
            assert len(fan(v)[0]) == (3 if v in ends | tips else 4)


def check_signs():
    t, H, f, p, b = symbols("t H f p b")
    x, u = Matrix([1, 0, 0]), Matrix([t, H, 0])
    half = Rational(1, 2)
    e = Matrix([half, -(1 + t) / (2 * H), f / H])
    v = Matrix([0, p / H, b / H])

    def reduced(expr):
        return cancel(rem(cancel(expr).as_numer_denom()[0], H**2 - 1 + t**2, H))

    assert reduced(H**2 * v.dot(e) - (f*b - (1+t)*p/2)) == 0
    for n, k in [(x.cross(e), 1), (e.cross(-u), t)]:
        assert reduced(H**2 * v.dot(n) + k*f*p + (1+t)*b/2) == 0
    # Read the same edge from the far end using the coherent link order.
    u1, x1 = u + e, e - x
    w1 = x1.cross(u1)
    v1 = ((u1 + t*x1)*p + b*w1) / H**2
    for expr in [H**2 * v1.dot(-e) - f*b + (1+t)*p/2,
                 H**2 * v1.dot((-u1).cross(-e)) + t*f*p + (1+t)*b/2,
                 H**2 * v1.dot((-e).cross(-x1)) + f*p + (1+t)*b/2]:
        num = reduced(expr)
        assert cancel(rem(num, f**2 - (half-t)*(1+t), f)) == 0
    assert expand((1+t)/2 + 2*t*(half-t) - (half+2*t)*(1-t)) == 0


def check_crossing():
    def vector(name):
        return Matrix(symbols(name + "0:3"))

    def tri(a, b, c):
        return a.dot(b.cross(c))

    def hit(d, e, u, v, w):
        n = (v-u).cross(w-u)
        return [(d-u).dot(n), (e-u).dot(n), tri(e-d, u-d, v-d),
                tri(e-d, v-d, w-d), tri(e-d, w-d, u-d)]

    def same(left, right):
        assert len(left) == len(right) and all(expand(a-b) == 0 for a, b in zip(left, right))

    B, e, W, R, D = map(vector, "BeWRD")
    P, k = Matrix.zeros(3, 1), symbols("k")
    C = k*e
    wb = hit(W, B, R, P, D)
    rd = hit(R, D, B, C, W)
    bc = hit(B, C, R, P, D)
    same(wb, [-tri(W, R, D), -tri(B, R, D), tri(B, W, R), -tri(B, W, D), -rd[4]])
    same(bc, [-tri(B, R, D), -k*tri(e, R, D), -k*tri(B, e, R), k*tri(B, e, D), -rd[2]])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check_fans()
    check_signs()
    check_crossing()
    print("Fan incidences, both edge orientations and crossing determinants verified.")
