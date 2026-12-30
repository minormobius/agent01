"""Follow both stationary branches. Verify slack and cost without subtracting interval radii."""

from sys import argv
from vec import R, h, cell, frame, sub, cross, dot, norm2
from station import original, psi, certify, newton, deriv, template, interval, pos, mu, stress, col
from contact import actual, global_test, shape

r = cell("-.37235901", "-.37235899")
w = cell(".86332768", ".86332771")
o = frame(w, r)[0]


def root(s, free, rad=R(".00007")):
    Y, dr, ds, *_ = template(r, s)
    y0 = template(r.mid(), s.mid())[0]
    z = newton(y0, free)
    x = certify(Y, z, free, rad, linear=(y0, [(dr, r - r.mid()), (ds, s - s.mid())]))
    d = deriv(Y, x, ds, free)
    return x, d, z


def within(x, z, rad=R(".00007")):
    assert all(abs(u - v) < rad for u, v in zip(x, z, strict=True))


def curvature(s, x, d):
    ds, dds = template(r, s)[2][-1], template(r, s)[-1]
    v = x[12:15]
    return -(
        d[26] * dot(v, ds) + x[26] * (dot(d[12:15], ds) + dot(v, dds)) + sum(d[22:27]) * d[27]
    ) / sum(x[22:27])


def sweep(free):
    prev = None
    allcells = {}
    start = 392 if free else 0
    for i in range(start, 418):
        s = cell(0, ".01045", i, 418)
        Y = template(r, s)[0] + [o]
        x, d, z = root(s, free)
        if prev:
            within(prev, z)
        prev = x
        assert sum(x[22:27]) > 0 and all(x[k] > 0 for k in (22, 23, 25, 26))
        assert R(".285") < d[27] < R(".300") and x[27] < R(".0031")
        assert R(".07") < curvature(s, x, d) < R(".12")
        if free:
            assert -R(".5") < dot(x[6:9], d[6:9]) < -R(".3")
        else:
            assert -R(".9") < d[24] < -R(".7")
        global_test(Y, x)
        actual(Y, x, False)
        allcells[i] = (x, d, z)
    print("Free" if free else "Touching", len(allcells), "cells verified", flush=True)
    return allcells


def cost(tight, free):
    # D(t) is (v_T-v_F)/(s-s_B). Enclose by integrating the difference
    # of velocities over every box from the switch to this one.
    diff = None
    low = 1
    high = 0
    for i in range(394, 418):
        s = cell(0, ".01045", i, 418)
        y = template(r, s)[0]
        x, xt, _ = tight[i]
        z, zt, _ = free[i]
        rate = sub(xt[:15], zt[:15])
        diff = rate if diff is None else tuple(v.union(u) for v, u in zip(diff, rate))
        u = col(x[:15])
        v = col(z[:15])
        j = col(diff)
        W = [tuple(a.union(b) for a, b in zip(q, p)) for q, p in zip(pos(y, x), pos(y, z))]
        Q = mu(z) + (stress(z) - psi(W)[2]) * z[27]
        den = (
            sum(z[22:27]) * (x[27] + z[27])
            - ((u - v).transpose() * Q * u)[0, 0] * (2 * z[27])
            - (x[27] - z[27]) * (u.transpose() * Q * u)[0, 0]
        )
        assert den > 0
        coeff = z[27] ** 2 * (j.transpose() * Q * j)[0, 0] / den
        assert R(".000150") < coeff < R(".000184"), (i, coeff)
        low = min(low, coeff.lower())
        high = max(high, coeff.upper())
    print("Cost divided by square of s excess (1e-9)", interval(low.union(high), 9))
    return coeff


def special(s, free, tab, i):
    out = root(s, free, R("5e-7"))
    within(out[0], tab[i][2])
    return out


def verify(path):
    t, f = sweep(False), sweep(True)
    z = special(R(0), False, t, 0)[0]
    z[27] *= cell(0, 1)
    assert dot(psi(pos(template(r)[0], z))[1].entries(), z[:15]) > 0
    for s, sign in [(R(".009853520"), 1), (R(".009853560"), -1)]:
        assert sign * special(s, False, t, 394)[0][24] > 0
    s = cell(".009853520", ".009853560")
    x, d, _ = special(s, False, t, 394)
    v, p, b = special(s, True, f, 394)
    within(x, b, R("5e-7"))
    assert R(".002872094") < x[27] < R(".002872107")
    Y, yr = template(r, s)[:2]
    dr = deriv(Y, x, yr)
    slope = -dr[24] / d[24]
    assert R("-1.344") < slope < R("-1.343")
    assert R("-.392") < dr[27] + slope * d[27] < R("-.391")
    assert R(".09477") < curvature(s, x, d) < R(".09484")
    assert R(".09445") < curvature(s, v, p) < R(".09450")
    jump = x[27] * d[24] * dot(v[6:9], p[6:9]) / sum(x[22:27])
    assert R(".0003231") < jump < R(".0003234")
    angle = s.asin() * 180 / R.pi()
    assert R(".564574") < angle < R(".564577")
    print("Switch degrees, R, R'' drop (1e-12)", *[interval(a, 12) for a in (angle, x[27], jump)])
    coeff = cost(t, f)
    points = original(path)
    r0, w0 = shape(points)
    assert r.contains(r0) and w.contains(w0)
    U, A, B, C, D, _ = points
    height = dot(cross(sub(A, U), sub(B, U)), sub(C, U)) / h
    s0 = -psi(points[:5])[0] / (1 - height * height).sqrt()
    assert R(".01043175") < s0 < R(".01043179")
    distance = s0.asin() * 180 / R.pi() - angle
    assert R(".033129") < distance < R(".033134")
    z = special(s0, True, f, 417)[0]
    slack = z[27] * (1 - norm2(z[6:9]).sqrt())
    assert R("739e-9") < slack < R("740e-9")
    loss = coeff * (s0 - s) ** 2
    assert R("52e-12") < loss < R("63e-12")
    print(
        "Original excess degrees, B slack, R loss (1e-12)",
        *[interval(v, 12) for v in (distance, slack, loss)],
    )


if __name__ == "__main__":
    verify(argv[1])
