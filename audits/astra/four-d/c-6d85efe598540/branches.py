"""Check the two prices from the independent bar solver and test a nonzero Q."""

from types import SimpleNamespace as Obj
import sys
from concurrent.futures import ProcessPoolExecutor
from price07 import system, positive, solve, read, ids, c, zero, rates
from cycles import full, cycles, val
import numpy as np


def prices(t):
    b = t.base(0)
    D = 1 + sum(t.c[i] for i in ids) + t.c[4]
    E = t.gamma - 1 + sum(t.alpha[i] for i in ids)
    R = 1 + sum(t.d[i] for i in ids) + t.d[4]
    j = t.j[11]
    L = 1 + j + t.j[3]
    C = t.c[11]
    G = t.alpha[11]
    m = t.alpha[1] * t.c[1].inv()
    k = (m * C - G) * j.inv()
    a = t.gamma - m * t.c[4]
    K = b.B + m * b.F - k * b.J
    M = E - m * D + k * L
    tail = t.q * (1 - t.q).inv()
    shift = b.F - C * b.J * j.inv()
    changed = D - C * L * j.inv()
    sign = shift - t.c[4] * t.q * K * (1 - t.q * a).inv()
    assert (
        min(
            x.low
            for x in (
                j,
                t.j[3],
                -m,
                k,
                a - 1,
                M,
                D,
                changed,
                -G,
                b.F,
                b.J - c(".30") * L,
                t.gamma * D - t.c[4] * E,
            )
        )
        > 0
    )
    for i in [2, 3, 5, 6, 8]:
        assert (t.alpha[i] - m * t.c[i] + k * t.j[i]).low > 0
    for i in [1, 2, 4, 5, 6]:
        assert t.c[i].low > 0
    if C.high >= 0:
        assert (
            min(
                x.low
                for x in (t.c[3], C * t.alpha[3] - G * t.c[3], C * E - G * D, c(".30") * D - b.F)
            )
            > 0
        )
    if C.low <= 0:
        assert (
            min(x.low for x in (t.c[3] - C * t.j[3] * j.inv(), shift, c(".30") * changed - shift))
            > 0
        )
    ds = t.base(0, s=c(1))
    assert (ds.B - b.B + m * (ds.F - b.F)).low > 0
    for p in (zero, c(".30")):
        for u in (zero, (b.J - L * p) * j.inv()):
            slack = b.A - R * p - t.d[11] * u - t.d[1] * t.c[1].inv() * (b.F - D * p - C * u)
            assert slack.low > 0
    return Obj(
        b=b,
        D=D,
        E=E,
        C=C,
        G=G,
        L=L,
        j=j,
        a=a,
        M=M,
        K=K,
        sign=sign,
        shift=shift,
        changed=changed,
        tail=tail,
    )


def check(row):
    _, left, right, y = row
    p = prices(system(y[:5]))
    return [int(x.low <= 0 <= x.high) for x in (p.C, p.sign)]


def show():
    for index, lo, hi in [
        (1, "-.395085685646504", "-.395085685646503"),
        (2, "-.389831143897646", "-.389831143897645"),
    ]:
        pair = []
        for s in [lo, hi]:
            p = prices(system(solve(c(s), "active")[0]))
            pair.append(p.C if index == 1 else p.sign)
        assert pair[0].high < 0 < pair[1].low if index == 1 else pair[1].high < 0 < pair[0].low
        print("Switch", index, lo, hi, "residuals scaled by 1e16", *(x.endpoints(16) for x in pair))
    y = solve(c("-.392"), "active")[0]
    t = system(y)
    p = prices(t)
    b = p.b
    a2 = t.gamma - t.c[4] * p.G * p.C.inv()
    M2 = p.E - p.G * p.C.inv() * p.D
    rate = rates(y, "active", 0).a
    mean = b.F * p.D.inv() * t.h.inv()
    sw = p.shift * p.changed.inv() * t.h.inv()
    gain = rate * rate * t.c[4] * (b.B + p.E * b.F * p.D.inv() - p.K) * (t.h * p.D).inv()
    first = rate * rate * p.a
    second = rate * rate * a2
    print("At -.392 a1,a2,M1,M2,mean,switch,gain,relative in 1e-11")
    print(*(x.endpoints(11) for x in (p.a, a2, p.M, M2, mean, sw, gain, gain * mean.inv())))
    print(
        "Two in five loss and width in 1e-7",
        *(x.endpoints(7) for x in (gain * first, gain * first * first * second)),
    )
    # Evaluate dR/a without dividing by the column that changes sign.
    for s in ["-.395085685646504", "-.395085685646503"]:
        t = system(solve(c(s), "active")[0])
        p = prices(t)
        z = p.M * (p.C * t.gamma - p.G * t.c[4]) * (p.a * (p.C * p.E - p.G * p.D)).inv()
        print("dR/a at bracket endpoint", s, z.endpoints(11))


def model(t, p):
    q = t.q
    lines = [(p.a, p.K, p.M)]
    if p.C.low > 0:
        m = p.G * p.C.inv()
        lines.append((t.gamma - m * t.c[4], p.b.B + m * p.b.F, p.E - m * p.D))
    z = p.C.high < 0
    assert z or p.C.low > 0
    return (
        [(val(q * a), val((1 - q) * k), val((1 - q) * m)) for a, k, m in lines],
        val(p.shift if z else p.b.F),
        val(p.changed if z else p.D),
        val(t.c[4] * p.tail),
    )


def reduced(t, params, word):
    # Convert rounded coefficient midpoints to rationals. No LP tolerance
    # in the reduced calculation, including for large M2.
    from exact import F, height

    lines, f, mu, fee = params
    maps = [[(F(a), F(k), bit * F(m)) for a, k, m in lines] for bit in (0, 1)]
    caps = [(F(f) / F(fee), -bit * F(mu) / F(fee)) for bit in (0, 1)]
    return float(height(maps, caps, word)) * val((1 - t.q) * t.h.inv())


def probe(r, Q):
    t = system(positive(str(r), "active", Q, 0), Q)
    p = prices(t)
    # target half of the shift of the mean switch at this fixed Q
    x = p.C * (1 - t.q * t.gamma) + c(1, 2) * t.q * t.c[4] * p.G
    return val(x), t, p


def nonzero():
    Q = c(".003")
    x0, x1 = -0.39508568565, -0.39499
    v = probe(x0, Q)[0]
    for _ in range(5):
        w, t, p = probe(x1, Q)
        if abs(w) < 1e-12:
            break
        x0, x1, v = x1, x1 - w * (x1 - x0) / (w - v), w
    assert abs(w) < 1e-10
    for name, (t, p) in [
        ("one", probe(-0.397, Q)[1:]),
        ("two", probe(-0.392, Q)[1:]),
        ("expanding", (t, p)),
    ]:
        params = model(t, p)
        if name == "expanding":
            assert 1.99 < params[0][1][0] < 2.01
            print("Expanding sample at Q=.003, r", format(x1, ".13f"))
        count = 0
        for word in cycles(6):
            a = full(t, p.b, word, True)
            b = reduced(t, params, word)
            assert abs(a - b) < 2e-8, (name, word, a, b)
            count += 1
        print(name, count, "period LPs, full vs reduced within 2e-8")


if __name__ == "__main__":
    show()
    if len(sys.argv) > 1:
        with ProcessPoolExecutor(max_workers=3) as pool:
            checked = list(pool.map(check, [x for x in read(sys.argv[1]) if x[0] == "active"]))
        print(
            "Active cells", len(checked), "possible zero counts", np.sum(checked, axis=0).tolist()
        )
    nonzero()
