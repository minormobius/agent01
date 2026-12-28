"""Exact algebra for oneflank.md. Run with Python 3 and SymPy."""
from sympy import Matrix, Rational, eye, simplify, sqrt, symbols, zeros


def check():
    half = Rational(1, 2)
    r = sqrt(3)/2
    A = Matrix([0, 1, 0])
    B = Matrix([half, half, sqrt(2)/2])
    C = Matrix([-half, half, sqrt(2)/2])
    u = [A, B, C, A, B]
    x = [Matrix([1, 0, 0])]
    for p, q in zip(u, u[1:]):
        assert simplify(q - p - (x[-1] - p)/2 - x[-1].cross(p)/sqrt(2)) == zeros(3, 1)
        x.append(q - p - x[-1])
    assert A.dot(B.cross(C)) == -sqrt(2)/2
    a, b = symbols("a b", real=True)
    g = -a*A - b*B
    D = [g.dot(A)*A]
    for j in range(1, 5):
        edge = u[j] - u[j-1]
        M = Matrix.vstack(x[j].T, u[j].T, edge.T)
        assert simplify(M.det()**2) == half
        D.append(simplify(M.inv()*Matrix([0, g.dot(u[j]), D[-1].dot(edge)])))
    assert simplify(D[2].dot((A-C).cross(-C))) == -a*sqrt(2)/8
    d = D[4].subs({a: 0, b: 1})
    assert d == Matrix([-1, -3, -2*sqrt(2)])/4
    assert D[0].subs({a: 0, b: 1}) == -A/2
    assert x[0].cross(B-A).dot(-A) > 0

    # The three independent edge products determine the velocity at U6
    # when s != 0. Check them before using its face inequality.
    e = (A-B/2)/r
    f = B.cross(e)
    basis = Matrix.hstack(B, e, f)
    assert basis.T*basis == eye(3) and basis.det() == 1
    c, s = symbols("c s", real=True)
    l = -B/2 + r*(c*e + s*f)
    assert simplify(l.cross(-B).dot(d)/r - (-c+sqrt(2)*s)/sqrt(24)) == 0
    T = -B - r*e + (-1/sqrt(24) + c/(sqrt(3)*s))*f
    assert simplify(T.dot(B)) == -1 and simplify(T.dot(A)) == -Rational(5, 4)
    assert simplify((T-d).dot(l)) == 0
    assert simplify(s*(-B).cross(l).dot(T)/r + r*s*s - c*s/sqrt(24) + c*c/sqrt(3)) == 0

    h = d*sqrt(8)/3
    X = -x[4]
    Z = -X/2 + r*h.cross(X)
    assert X.dot(h) == 0
    frame = Matrix.hstack(Z, h.cross(Z), h)
    assert simplify(frame.T*frame) == eye(3)
    # Each row is (constant, c coefficient, s coefficient).
    table = simplify(frame.T*Matrix.hstack(-B/2, r*e, r*f))
    lower = Matrix([[-145, -828, -55], [83, -100, 848], [471, -236, -167]])/1000
    assert all(0 < v < Rational(1, 1000) for v in table-lower)
    print("Exact velocity and face checks passed. Projection coefficients")
    for row in table.tolist():
        print(row)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
