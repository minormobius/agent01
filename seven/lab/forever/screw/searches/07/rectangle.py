"""Extend the shifted-threshold checks to the full rectangle."""
from fourstars import WBOX
from fringe import (EDGES, JOBS, SEED, backward, critical, inverse, norm, system)
from neighbor import (I, R, SCALE, a, b, cross, dot, h, half, k, minus, mul, plus, point, q, span, split, zero)


def solve(r):
    # Newton merely suggests the center. Round all components after each step.
    x = [i/10**10 for i in SEED]
    mid = I((r.lo+r.hi)//2, (r.lo+r.hi)//2)
    for _ in range(4):
        y = [q(round(t*SCALE), SCALE) for t in x]
        f, J = system(mid, y)
        rows = [[(v.lo+v.hi)/(2*SCALE) for v in row+[s]]
                for row, s in zip(J, f, strict=True)]
        for j in range(27):
            pivot = max(range(j, 27), key=lambda i: abs(rows[i][j]))
            rows[j], rows[pivot] = rows[pivot], rows[j]
            p = rows[j]
            for i in range(j+1, 27):
                row = rows[i]
                aij = row[j]/p[j]
                for k in range(j+1, 28):
                    row[k] -= aij*p[k]
        for i in reversed(range(27)):
            row = rows[i]
            row[27] = (row[27]-sum(row[j]*rows[j][27] for j in range(i+1, 27)))/row[i]
            x[i] -= row[27]
    return [q(round(t*10**10), 10**10) for t in x]


def kkt(r, radius, C):
    x = solve(r)
    box = [v+span(-radius, radius) for v in x]
    f, _ = system(r, x)
    _, J = system(r, box)
    cols = [[(i, t) for i, t in enumerate(col) if norm(t)] for col in zip(*J, strict=True)]
    image = []
    for i, row in enumerate(C):
        value = x[i]-dot(row, f)
        lip = sum(norm(sum(row[k]*t for k, t in col)-int(i == j))
                  for j, col in enumerate(cols))
        err = (radius.hi*lip+SCALE-1)//SCALE
        image.append(I(value.lo-err, value.hi+err))
    loss = max(max(t.hi-v.lo, v.hi-t.lo) for v, t in zip(x, image, strict=True))
    assert loss < radius.lo and all(t.lo > 0 for t in image[22:])
    c, n, j, L, D, _ = critical(r, WBOX)
    assert image[8].lo > 0 and dot(n, image[9:12]).lo > 0
    assert dot(cross(minus(D, b), j), image[12:15]).hi < 0
    lam = sum(image[22:])*L.reciprocal()
    assert q(34, 10).hi < lam.lo and lam.hi < q(35, 10).lo, (lam.lo, lam.hi)
    decreasing(r, image, lam)
    return image


def decreasing(r, image, lam):
    # Differentiate the optimal value along the critical templates.
    c, n, _, L, D, _ = critical(r, WBOX)
    f = c[2]
    vy = -(2*h).reciprocal()
    fp = -(r+c[1]*vy)*f.reciprocal()
    cp = (point(1), vy, fp)
    np = cross(b, cp)
    Lp = -f*fp*L.reciprocal()
    ep = plus(mul(plus(b, c), fp*q(1, 4)), mul(cp, f*q(1, 4)))
    top = plus(ep, plus(mul(np, n[2]), mul(n, np[2])))
    Dp = minus(plus(mul(cp, half), mul(top, (h*L).reciprocal())),
               mul(minus(D, mul(plus(b, c), half)), Lp*L.reciprocal()))
    p, t = (half*D[2]-f)*q(4, 3), (D[2]-half*f)*q(4, 3)
    pp, tp = (half*Dp[2]-fp)*q(4, 3), (Dp[2]-half*fp)*q(4, 3)
    F = plus(a, mul(b, 2*r-1))
    inv = dot(F, F).sqrt().reciprocal()
    ip = -2*dot(F, b)*inv*inv*inv
    m, mp = mul(F, inv), plus(mul(b, 2*inv), mul(F, ip))
    v = [image[i:i+3] for i in range(0, 15, 3)]
    yp = [zero, zero, zero, cp, Dp]
    # Particle blocks of G use coefficients u for k/|F| and s for m.
    val = point(0)
    for i, (u, up, s, sp) in enumerate([(2*r, 2, 0, 0), (-1, 0, 0, 0),
                                        (1-2*r, -2, t-p, tp-pp),
                                        (0, 0, p, pp), (0, 0, -t, -tp)]):
        gp = plus(mul(k, up*inv+u*ip), plus(mul(mp, s), mul(m, sp)))
        val += dot(v[i], gp)
    for row, (i, j) in enumerate(EDGES, 15):
        val -= image[row]*dot(minus(yp[i], yp[j]), minus(v[i], v[j]))
    assert (val-lam*Lp).hi < 0


def endpoints():
    for y, lo, hi in [(R.lo, 345878, 345880), (R.hi, 342971, 342973)]:
        r = I(y, y)
        C = inverse(system(r, solve(r))[1])
        image = kkt(r, q(1, 10**6), C)
        L = critical(r, WBOX)[3]
        lam = sum(image[22:])*L.reciprocal()
        assert q(lo, 100000).hi < lam.lo and lam.hi < q(hi, 100000).lo
        print('endpoint', y, 'lambda bounds', lam.lo, lam.hi, 'in grid units')


def motion(r, w, image, jobs=JOBS, depth=0):
    try:
        _, _, _, _, _, o = critical(r, w)
        alpha, beta = dot(o, image[:3]), dot(minus(o, a), image[3:6])
        assert ((alpha*alpha-alpha*beta+beta*beta)*q(4, 3)).hi < SCALE
        jobs = backward(r, w, image, jobs)
        if not jobs:
            return 1
    except AssertionError:
        if depth >= 22:
            print('motion failure', r.lo, r.hi, w.lo, w.hi)
            raise
    if depth >= 22:
        raise AssertionError((r.lo, w.lo, jobs[:2]))
    if w.hi-w.lo > max(10*(r.hi-r.lo), SCALE//500):
        return sum(motion(r, v, image, jobs, depth+1) for v in split(w))
    return sum(motion(v, w, image, jobs, depth+1) for v in split(r))


def verify(r, C, depth=0):
    try:
        radius = I(30*(r.hi-r.lo), 30*(r.hi-r.lo))
        image = kkt(r, radius, C)
    except AssertionError:
        if depth >= 10:
            print('KKT failure', r.lo, r.hi)
            raise
        results = [verify(v, C, depth+1) for v in split(r)]
        return tuple(sum(a) for a in zip(*results, strict=True))
    return 1, motion(r, WBOX, image)


def cells(r, n):
    if n == 0:
        yield r
    else:
        for child in split(r):
            yield from cells(child, n-1)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    endpoints()
    total = [0, 0]
    for group in cells(R, 4):
        C = inverse(system(group, solve(group))[1])
        for cell in cells(group, 4):
            counts = verify(cell, C)
            total = [x+y for x, y in zip(total, counts, strict=True)]
        print(group.hi, total, flush=True)
    print('KKT cells and motion cells passed', total)
