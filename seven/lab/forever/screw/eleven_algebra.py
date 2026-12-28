"""Optional symbolic replay of the closed coordinates in eleven §2. Requires SymPy."""
from sympy import Matrix, Rational, cancel, rem, symbols

z, H, a, l = symbols('z H a l')
half = Rational(1, 2)
radicals = [(H, 1-z*z), (a, (half-z)/(1-z)), (l, (half+z)/(1+z))]


def check(expr):
    # All denominators here are nonzero on [-.190,.251]. The three
    # radicals in the proof are positive, so 1+2*a*l is positive too.
    p = cancel(expr).as_numer_denom()[0]
    for x, value in radicals:
        p = cancel(rem(p, x*x-value, x)).as_numer_denom()[0]
    if p.expand() != 0:
        raise AssertionError(p)


def verify():
    u = Matrix([z, H, 0])
    x = Matrix([1, 0, 0])
    d = a*l
    edge0 = Matrix([half, -(1+z)/(2*H), a])
    edge1 = Matrix([-half-d, (d-half+z*(d+half))/H, z*l/(1-z)])
    edge2 = -edge0-2*d*edge1
    start = u
    for j, edge in enumerate((edge0, edge1, edge2)):
        t = (-1)**j*z
        # Positive square root of (1/2-t)/(1+t).
        f = (l if j == 1 else a)*(1-t)/H
        check(f*f-(half-t)/(1+t))
        for expr in edge*(1-t)-(x-u)/2-x.cross(u)*f:
            check(expr)
        if j == 2:
            for expr in u+x-start-Matrix([1, 0, 0])-2*edge1:
                check(expr)
        u, x = u+edge, edge-x
        check(u.dot(u)-1)
        check(x.dot(x)-1)
        check(x.dot(u)+t)
    check(1-2*d-3*z*z/((1-z*z)*(1+2*d)))
    print('Three signed steps, unit rays, W and the endpoint formula verified.')


if __name__ == '__main__':
    verify()
