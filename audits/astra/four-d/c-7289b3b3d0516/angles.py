"""Symbolic ray solves and endpoint checks in the AB frame."""

from sympy import Matrix as V, Rational as Q, sqrt, symbols
from frame import g, h, half, i, j, k, eq, norm, det, hit, P, apex, cosine, sine

B, C = i, i / 2 + h * j
t, b, rho = symbols("t b rho", positive=True)
s = 2 / t
X, Z = P(t), apex(s)
ct, st = cosine(t), sine(t)
cs, ss = cosine(s), sine(s)
cb, sb = cosine(b), sine(b)


def common():
    for ray in (C, X, Z):
        eq(norm(ray), 1)
    eq(norm(X - B), 1)
    eq(norm(Z - C), 1)
    eq(norm(X - Z), 1)
    U, V0, e = symbols("U V0 e", real=True)
    d = (U * B + V0 * C) / h + e * k
    eq(det(B, X, d) / h, e * ct - V0 * st)
    eq(det(Z, C, d) / h, e * cs - U * ss)
    eq(det(P(b), B, d) / h, V0 * sb - e * cb)
    eq(det(X, Z, d) / h, e + e * (ct + cs) - V0 * st - U * ss)
    eq((1 + ct) / st, 1 / t)
    # Slack in the bound that forces U positive when the axial product is nonnegative.
    eq(1 + ct + cs - Q(1, 3), 2 * (t * t - 2) ** 2 / (3 * (t * t + 1) * (t * t + 4)))
    eq(1 - ss / st, (2 - t * t) / (t * t + 4))
    print("two regularity signs and strict U bound, incl. t=sqrt(2)")


def back():
    z = apex(b)
    n = C.cross(z) / h
    eq(norm(n), 1)
    eq(B.dot(n), h * sb)
    eq(B - B.dot(n) * n, (1 - cb) * C / 2 + cb * z)
    eq(Z.dot(n), h * (sb * cs - cb * ss))
    cp = cs * cb + ss * sb
    eq(Z - Z.dot(n) * n, (1 - cp) * C / 2 + cp * z)
    eq(1 - cp, 2 * (s - b) ** 2 / ((1 + b * b) * (1 + s * s)))
    # Solve yC vs AXB without using a guessed triple of ray lengths.
    r, u, v = hit(n, C, B, X)
    F, L = -cb / sb, -cs / ss
    eq(r * h / sb, half + F * ct / st)
    eq(u * h / sb, 1 - t * F / 2)
    eq(v * h * st, -cb)
    eq(L * ct / st + Q(1, 8), (s - t) ** 2 / 8)
    eq(1 - t * L / 2, half + t * t / 8)
    # beta=pi/2, both choices have the same two interior distances.
    # The determinant of the third direction has opposite signs.
    for spoke in (X, P(-rho)):
        eq(hit(n.subs(b, 1), C, B, spoke), V([half, 1, 0]) / h)
    eq(det(C, B, X), -h * h * st)
    eq(det(C, B, P(-rho)), h * h * sine(rho))
    # pi < alpha <= 2pi-delta: rho=tan((2pi-alpha)/2) >= 1/sqrt(2)
    # and the numerator is nonpositive. The neighbor condition forces zero.
    tip = Z.subs(t, sqrt(2))
    eq((1 + rho * rho) * (P(-rho).dot(tip) + half), 1 - sqrt(2) * rho)
    eq(P(-g) + tip, C)
    print(
        "back: opposite third-ray determinants, common edge hit at beta=pi/2, unique terminal chord"
    )


def side():
    n = B.cross(X) / h
    eq(norm(n), 1)
    eq(C - C.dot(n) * n, (1 - ct) * B / 2 + ct * X)
    eq(C.dot(n), -h * st)
    r, u, v = hit(-h * n, B, Z, C)
    eq(4 * t * (1 + t * t) * r, (t * t - half) ** 2 + Q(15, 4))
    eq(u, (t * t - 1) * (t * t + 4) / (4 * t * (1 + t * t)))
    eq(v, 1 / t)
    eq(det(B, Z, C), -h * h * ss)
    # At T=pi/2, the preceding u vanishes. Switch to YX.
    args = [p.subs(t, 1) for p in (-h * n, X, Z, C)]
    eq(hit(*args), V([Q(2, 5), half, Q(3, 5)]))
    a = -B
    y = B + (C - B) / 2 + h * (cb * (-h * i - j / 2) + sb * k)
    eq(det(C - B, a, X - B), h * h * st)
    eq(det(a, P(b) - B, X - B), -h * h * (st * cb - ct * sb))
    eq(st * cb - ct * sb, 2 * (t - b) * (1 + t * b) / ((1 + t * t) * (1 + b * b)))
    eq(det(y - B, C - B, a), h * h * sb)
    eq(det(-C, B - C, y - C), h * h * sb)
    eq((B - C).dot(Z - C), (t * t - 2) / (t * t + 4))
    # The back turn equals T once z=Z. The next azimuth has tangent 2/t.
    yb = (y - B).subs(b, t)
    eq(a.dot(yb), (2 - t * t) / (2 * (1 + t * t)))
    eq(yb.dot(j), h * t * t / (1 + t * t))
    eq(yb.dot(k), 2 * yb.dot(j) / t)
    # If T=S and alpha=T/2, solve the two dot equations on their
    # common meridian. Coordinates are axial and transverse respectively.
    # N's transverse component would be 1/2 from the y constraint.
    axial = 1 - h
    eq(axial / 2 + h / 2, half)
    assert axial**2 + half**2 < 1
    eq(Z - Z.dot(n) * n, cs * B + (1 - cs) * X / 2)
    eq(cs, (t * t - 4) / (t * t + 4))
    eq(Z.dot(n), -h * ss)
    # N at the two positions when x=X and y=A.
    mid = (B + X) / 3
    for sign in [-1, 1]:
        N = mid + sign * sqrt(Q(2, 3)) * n
        eq(norm(N), 1)
        eq(norm(N - B), 1)
        eq(norm(N - X), 1)
        eq((N - B / 2).dot(X - B / 2), h * h / 3)
        eq((N - X).dot(n), sign * sqrt(Q(2, 3)))
    print("side: strict YB/YX hits, alpha=0 covered, equal meridian fails, t=2 projection boundary")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    common()
    back()
    side()
