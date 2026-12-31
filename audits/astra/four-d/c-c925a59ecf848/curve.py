"""Stationary branches and their joins. Coordinate order u,t,w,r,z,ratio."""

from tube import scalar as c, zero, one, scale
from secant import geometry, operator, Series
import secant
from paths07 import normal
from boxes import dot, sub, add, mul, cross
from itertools import combinations_with_replacement
from types import SimpleNamespace as Data

U, T, W, R, Z, Q = range(6)


def jet(domain, derivs):
    secant.columns = list(combinations_with_replacement(range(len(derivs)), 2))
    return tuple(
        Series(q, tuple(one if i == j else zero for j in derivs), (zero,) * len(secant.columns))
        for i, q in enumerate(domain)
    )


def unpack(p, idx):
    h = [[zero] * 6 for _ in range(6)]
    for (i, j), v in zip(secant.columns, p.dd, strict=True):
        h[idx[i]][idx[j]] = h[idx[j]][idx[i]] = v * 2 if i == j else v
    grad = [zero] * 6
    for i, v in zip(idx, p.d, strict=True):
        grad[i] = v
    return Data(v=p.v, d=grad, h=h)


def outputs(X, Y):
    return [dot(normal(X, f), Y[i]) for f, i in [("ART", "T"), ("UZP", "U"), ("AJG", "A")]]


def tested(X, barred, ratio=None, sigma=0):
    # The velocity at A is on the intersection of the UOA and AJG planes.
    k = X["A"][0] * 0
    inv = operator(X)
    m = k
    if barred:
        v = cross(normal(X, "UOA"), normal(X, "AJG"))
        m = -dot(v, normal(X, "AOR")) * v[0].inv()
        inp = [k] * 14
        inp[0], inp[11] = k + 1, m
        Y = inv(inp)
    else:
        Y = inv()
    s, h, j = outputs(X, Y)
    if ratio is not None:
        e = [k] * 14
        e[4] = k + 1
        dy = inv(e)
        ds, dh, _ = outputs(X, dy)
        h1 = normal(X, "UZP")
        p = dot(h1, Y["C"])
        b = dot(h1, normal(X, "UBC"))
        gamma = dot(h1, dy["C"])
        cost = ratio * p * (1 - ratio * gamma).inv()
        s = s + cost * ds
        h = h + cost * dh - sigma * b * ratio * (1 - ratio).inv()
    return s, h, m


def surfaces(domain, barred=False, sigma=None, idx=range(5)):
    a = jet(domain, idx)
    X = geometry(a[:5])
    p, h, m = tested(X, barred, a[5] if sigma is not None else None, sigma)
    return unpack(p, idx), unpack(h, idx), m.v


def assemble(domain, mode, sigma=None, idx=range(5)):
    p, h, m = surfaces(domain, mode in ("T", "inside"), sigma, idx)
    free = mode in ("free", "U")
    nu = zero if free else -p.d[U] * h.d[U].inv()
    a = add(p.d, mul(h.d, nu))
    L = [add(s, mul(d, nu)) for s, d in zip(p.h, h.h, strict=True)]
    # Eliminate nu before Newton, so the corner system has four unknowns.
    dnu = mul(L[U], -h.d[U].inv()) if not free else (zero,) * 6
    f = [p.v, p.d[U] if free else h.v]
    J = [p.d, p.h[U] if free else h.d]
    f.append(a[T])
    J.append(add(L[T], mul(dnu, h.d[T])))
    variables = [U, T, W]
    if mode == "U":
        f.append(h.v)
        J.append(h.d)
        variables.append(R)
    if mode in ("inside", "T"):
        f.append(a[Z])
        J.append(add(L[Z], mul(dnu, h.d[Z])))
        variables.append(Z if mode == "inside" else R)
    return Data(
        p=p,
        h=h,
        m=m,
        nu=nu,
        a=a,
        L=L,
        dnu=dnu,
        f=f,
        D=J,
        ix=variables,
        J=[[row[i] for i in variables] for row in J],
    )


def inverse(A):
    n = len(A)
    mat = [list(row) + [one if i == j else zero for j in range(n)] for i, row in enumerate(A)]
    for i in range(n):
        j = max(range(i, n), key=lambda j: abs(mat[j][i].c[0]))
        mat[i], mat[j] = mat[j], mat[i]
        piv = mat[i][i].inv()
        mat[i] = mul(mat[i], piv)
        for j in range(n):
            if i != j:
                mat[j] = sub(mat[j], mul(mat[i], mat[j][i]))
    return [row[n:] for row in mat]


def guess(domain, mode, n=6):
    d = list(domain)
    for _ in range(n):
        g = assemble(d, mode, idx=([U, T, W] if mode in ["free", "active"] else range(5)))
        for j, row in zip(g.ix, inverse(g.J), strict=True):
            d[j] = (d[j] - dot(row, g.f)).guess()
    return d


def certify(d, mode, rad):
    g = assemble(d, mode)
    A = [[x.guess() for x in row] for row in inverse(g.J)]
    e = c(rad).high
    y = [x.widen(e) if i in g.ix else x for i, x in enumerate(d)]
    a = assemble(y, mode)
    for i, row in enumerate(A):
        err = dot(row, g.f).size
        lip = sum(
            (dot(row, col) - int(i == j)).size for j, col in enumerate(zip(*a.J, strict=True))
        )
        assert 2 * (err * scale + lip * e) < e * scale, (i, err / scale, lip / scale, e / scale)
    return y, a


def seed(r, mode):
    if mode in ("inside", "T"):
        vals = [".37229069", ".39537189", ".84921650"]
        t = [c(v) + c(k, 1000) * (r + c(".4")) for v, k in zip(vals, (-1420, 2264, 550))]
        return t + [r, c(".00009505") - c(".73") * (r + c(".4")) if mode == "inside" else zero]
    slope = (-932, 3296, 303) if mode == "active" else (-1285, 1554, 303)
    return [
        c(v) + c(k, 1000) * (r + c(".385334915"))
        for v, k in zip([".357748533", ".447177413", ".855308754"], slope)
    ] + [r, zero]


def solve(r, mode, rad="1e-29", n=6):
    y = guess(seed(r, mode), mode, n)
    return certify(y, mode, rad)


if __name__ == "__main__":
    for name, r in [
        ("T", "-.3998693752"),
        ("U", "-.385334915"),
        ("inside", "-.4"),
        ("active", "-.4"),
        ("free", "-.365"),
    ]:
        q, g = solve(c(r), name)
        print(name, [x.endpoints(19) for x in q], g.nu, flush=True)
