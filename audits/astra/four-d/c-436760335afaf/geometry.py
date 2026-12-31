"""Independent price and bar solves from earlier audits, expanded at R=2."""

from branches import val, probe, c


def evaluate(step):
    def solve(r):
        _, t, p = probe(format(r, ".17g"), c(format(step, ".14f")))
        return val((2 - t.q * t.gamma) * p.C + t.q * t.c[4] * p.G), t, p

    left, right = -0.3950856856465, -0.395085
    fl = solve(left)[0]
    for _ in range(6):
        fr, t, p = solve(right)
        if abs(fr) < 1e-14:
            break
        left, right, fl = right, right - fr * (right - left) / (fr - fl), fr
    assert abs(fr) < 1e-14
    a1 = val(p.a)
    H = val(t.q * t.c[4] * (1 - t.q * p.a).inv())
    b = (val(p.b.F) - H * val(p.K)) / (val(p.D) + H * val(p.M))
    P = (
        -val(p.G)
        * (val(p.b.J) - val(p.L) * b)
        / (val(p.j) * val(p.M))
        * 2
        * (1 - step**2 * a1)
        / (2 - step**2 * val(t.gamma))
    )
    ratio = val(p.M * t.c[4]) / (val(p.D) * a1)
    return b, P, a1, ratio


if __name__ == "__main__":
    step = 1e-6
    a, b, d = [evaluate(j * step) for j in range(3)]
    print("bar solves R=2, Q=0: b, P, a1, c*", " ".join(f"{x:.12f}" for x in a))
    derivatives = [(4 * (b[i] - a[i]) - (d[i] - a[i])) / (2 * step) for i in (0, 1)]
    print("forward derivatives b and P", " ".join(f"{x:.7f}" for x in derivatives))
    assert -0.520468 < derivatives[0] < -0.520464 and 0.096941 < derivatives[1] < 0.096943
    r = a[2] * a[1]
    print("D1/q, D2/(q f) limits", f"{r:.12f}", f"{r * a[3]:.12f}")
    assert int(1e10 * r) == 2128223995 and int(1e10 * r * a[3]) == 1138980559
