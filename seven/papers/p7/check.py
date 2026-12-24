"""Integer interval certificate for Seven Paper 7. No dependencies."""
from functools import lru_cache
from math import isqrt

assert __debug__
H = 2**36


def ceil(n, d=H):
    return -((-n) // d)


def root(x):
    return isqrt(x * H)


def small(y, x):
    """Enclose H atan(y/x) on [0, 1/2]."""
    assert x > 0 and 0 <= 2*y <= x
    z = y * H // x
    t = total = z
    for j in range(1, 19):
        t = t * z * z // (H * H)
        total += (-1)**j * (t // (2*j + 1))
    return total - 64, total + 64


a0, a1 = small(1, 5)
b0, b1 = small(1, 239)
# Machin's identity for pi/4
LO, HI = 4*a0 - b1, 4*a1 - b0


def angle(y, x):
    assert x >= 0 and y >= 0 and x + y > 0
    if y > x:
        lo, hi = angle(x, y)
        return 2*LO - hi, 2*HI - lo
    if 2*y > x:
        lo, hi = small(x-y, x+y)
        return LO - hi, HI - lo
    return small(y, x)


@lru_cache(maxsize=100000)
def power(x):
    """Floor of H (x/H)^(4/5). Verify by fifth powers."""
    assert 0 <= x <= H
    t = x**4 * H
    if t == 0:
        return 0
    z = 1 << ceil(t.bit_length(), 5)
    while True:
        b = (4*z + t // z**4) // 5
        if b >= z:
            break
        z = b
    assert z**5 <= t < (z+1)**5
    return z


def bound(u, U, v, V):
    # Rectangle in (q, v). Lower and upper bounds on x^2 and y^2.
    x = u*u*v // H**2
    y = (H-U)**2*v // H**2
    if x > H//4 or y > 3*H//4:
        return None
    X = min(H//4, ceil(U*U*V, H**2))
    Y = min(3*H//4, ceil((H-u)**2*V, H**2))
    r, R = root(3*H//4-Y), root(3*H//4-y)+1
    s, S = root(H//4-X), root(H//4-x)+1
    c, C = root(H//4+y), root(H//4+Y)+1
    e, E = root(3*H//4+x), root(3*H//4+X)+1
    a, A = (r*e+s*c)//H, min(H, ceil(R*E+S*C))
    b, B = max(-H, (r*e-S*C)//H), min(H, ceil(R*E-s*c))
    assert 0 <= a <= A and b <= B
    # Lower t and beta, upper alpha. True multipliers A+B and A-B
    # in the angle formula of the paper are nonnegative.
    t = angle(u, H-u)[0]
    alpha = angle(U*R, (H-U)*e)[1]
    beta = angle((H-U)*s, U*C)[0]
    # Enclose both signed powers for every d in [4/5, 1].
    A = power(A)+1
    b = -power(-b)-1 if b < 0 else b
    B = power(B)+1 if B > 0 else B
    assert a <= A and b <= B

    def lower(P, Q):
        p = P*H + 938*(beta-alpha)
        q = Q*H - 938*(alpha+beta)
        return min(a*p, A*p) + min(b*q, B*q)

    # The b <= 0 test is stronger on any box straddling zero.
    subtotal = lower(-403, 543) if b <= 0 else min(lower(40, 403), lower(-40, 543))
    return 2*t - 8*ceil(HI, 7) + subtotal // (1000*H)


def verify():
    accepted = outside = depth = 0
    lowest = H
    todo = [(0, H, 0, 2*H, 0)]
    while todo:
        u, U, v, V, k = todo.pop()
        w = bound(u, U, v, V)
        if w is None:
            outside += 1
        elif w * 100000 > H:
            accepted += 1
            lowest = min(lowest, w)
            depth = max(depth, k)
        else:
            i, j = (u+U)//2, (v+V)//2
            assert u < i < U and v < j < V and k < 32, (u,U,v,V,k,w)
            todo.extend(((u,i,v,j,k+1), (i,U,v,j,k+1),
                         (u,i,j,V,k+1), (i,U,j,V,k+1)))
    assert accepted > 0 and lowest * 100000 > H
    print('Accepted', accepted, 'outside', outside, 'depth', depth,
          'lower bound', lowest, '/', H)


if __name__ == '__main__':
    verify()
