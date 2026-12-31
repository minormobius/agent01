"""Replays the numbers in rule.md with numpy alone. Floating point: evidence, not a proof.

rule.json holds the coefficients found by rule_search.py, the hardest stars it met, and a balanced mix of stars.
This file recomputes every payment from raw vectors, independently of the search code (which uses jax)."""
import json, os
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
L = lambda x: (x-1)/(x+1)
S = lambda x: 2*x/(1+x*x)

POLE = 1e-9          # a ray this close to the velocity counts as polar

def leans(p, q, n, d):
    """inclinations at a corner along unit ray p, toward the next ray q and the previous ray n, for unit velocity d.
    At a pole each side gets half of the advance c of longitude: c/2-pi/2 at north, the negative at south (ordinary_angles.md
    section 4, pointed out by Astra). A polar shut hinge (c = 0 or 2 pi) would also need its side; it is not handled."""
    t = p@d
    if 1-abs(t) < POLE:
        c = np.arctan2(np.cross(n, q)@d, n@q-(n@d)*(q@d)) % (2*np.pi)
        return t, np.sign(t)*(c/2-np.pi/2), np.sign(t)*(c/2-np.pi/2)
    return t, np.arctan2(q@d-t/2, np.cross(p, q)@d), np.arctan2(n@d-t/2, np.cross(n, p)@d)

def edge(b, bn, bp, U, V, rich):
    """features of the payment from the end with velocity U (at 0) to the end with velocity V (at b)"""
    u, v = np.linalg.norm(U), np.linalg.norm(V)
    t, aR, aL = leans(b, bn, bp, U/u)
    # at the far end the same right-hand face lies between the rays -b and bn-b
    _, bL, bR = leans(-b, bp-b, bn-b, V/v)
    root_slow = v > u
    a = min(abs(t)*u/min(u, v), 1.)
    r = min(u, v)/max(u, v)
    sg = 1. if root_slow else -1.
    th = aR+aL
    D = -np.sign(t)*th*sg
    f = []
    for p in (.25, .5, 1, 2, 6):
        for x in (1, a, a*a, a**4):
            f += [L(r**p)*x, L(r**p)*x*th*th/4]
    for q in (1, S(r**.25), S(r), S(r**4)):
        for x in (a, a*a, a**4):
            f += [q*x*D, q*x*D**3/6]
    w = a*np.sqrt(r)
    f += [w**1.5*D, w**3*D]
    if rich:
        e, g = (aR-aL)/2, (bR-bL)/2
        q, Q = (e, g) if root_slow else (g, e)
        for l in (L(r**.25), L(r), L(r**4)):
            for y in (1, a, a*a):
                f += [l*y*q*q, l*y*Q*Q, l*y*q*Q]
        f += [y*(q*q-Q*Q) for y in (1, a, a*a, S(r)*a, S(r))]
        f += [y*(q**4-Q**4) for y in (1, a)]
        for y in (a, a*a, S(r)*a):
            f += [D*y*(q*q+Q*Q), D*y*q*Q, D*y*L(r)*(q*q-Q*Q), D*y*L(r)*(q*q+Q*Q)]
    return sg*np.array(f), (aR+aL)-(bR+bL)

def star(x, s, rich):
    """sum over the seven edges of min(1, speed ratio)^s times the features; and the worst violation of the star's rules"""
    x = np.asarray(x, float); b, V = x[:21].reshape(7, 3), x[21:].reshape(7, 3); U = np.array([0, 0, 1.])
    tot, bad, turn = 0., 0., 0.
    for i in range(7):
        n, p = b[(i+1) % 7], b[i-1]
        N = np.cross(b[i], n)
        t, tn = b[i]@U, n@U
        A = np.arctan2(N@U, .5-t*tn); turn += A
        if 1-max(abs(t), abs(tn)) > POLE: bad = max(bad, -A/np.pi)      # near half a turn backwards the product alone is almost 0
        bad = max(bad, abs(b[i]@b[i]-1), abs(b[i]@n-.5), abs(V[i]@b[i]-t), abs((V[(i+1) % 7]-V[i])@(n-b[i])),
                  -(N@U), -(N@V[i]), -(N@V[(i+1) % 7]))
        f, m = edge(b[i], n, p, U, V[i], rich)
        if 1-max(abs(t), abs(V[i]@b[i])/np.linalg.norm(V[i])) > POLE: bad = max(bad, abs(m)/1e3)      # both ends must see the same fold: +pi and -pi at a shut hinge cannot meet
        tot = tot + min(1., np.linalg.norm(V[i]))**s*f
    return tot, max(bad, abs(turn/(2*np.pi)-1))

def uniform(x, s, c):
    """lowest value of sum z(1+k) when each slower neighbour's weight z may be anything from (speed ratio)^s to 1"""
    x = np.asarray(x, float); b, V = x[:21].reshape(7, 3), x[21:].reshape(7, 3); U = np.array([0, 0, 1.]); v = 0.
    for i in range(7):
        q = 1+edge(b[i], b[(i+1) % 7], b[i-1], U, V[i], True)[0]@np.asarray(c)
        v += min(q, min(1., np.linalg.norm(V[i]))**s*q)
    return v, star(x, s, True)[1]

def antisymmetry(rng, rich):
    """two unit triangles on a common edge, random velocities: the two ends must see opposite features"""
    b = np.array([1., 0, 0]); w = 0
    for _ in range(2000):
        al, be = rng.uniform(0, 2*np.pi, 2)
        bn, bp = (np.array([.5, np.sqrt(.75)*np.cos(q), np.sqrt(.75)*np.sin(q)]) for q in (al, be))
        U, V = rng.normal(size=(2, 3)); V[0] = U[0]; V *= 1.
        A = np.cross(b, bn), np.cross(bp, b)
        if min(n@v for n in A for v in (U, V)) <= .02: continue
        f, m1 = edge(b, bn, bp, U, V, rich); g, m2 = edge(-b, bp-b, bn-b, V, U, rich)
        w = max(w, abs(f+g).max(), abs(m1), abs(m2))
    return w

def pole_test(rich):
    """Astra's edge: the near end has the velocity along the edge, with a jump of pi/2. The payments must still cancel."""
    h = np.sqrt(.75); b, bn, bp = np.array([1., 0, 0]), np.array([.5, h, 0]), np.array([.5, 0, -h]); V = np.array([1., -1, 1])
    w = 0
    for bn, bp in ((bn, bp), (bp, bn)):
        for W in (V, -V):          # both face orders, north and south
            f, m = edge(b, bn, bp, W[0]*b, W, rich); g, _ = edge(-b, bp-b, bn-b, W, W[0]*b, rich)
            if min(np.cross(b, bn)@W, np.cross(bp, b)@W) >= 0: w = max(w, abs(f+g).max(), abs(m))
    return w

if __name__ == '__main__':
    d = json.load(open(os.path.join(H, 'rule.json'))); rng = np.random.default_rng(1)
    for rich in (False, True):
        w = max(antisymmetry(rng, rich), pole_test(rich)); assert w < 1e-9; print('payments cancel across an edge, %d terms: %.0e' % (112 if rich else 66, w))
    for e in d['rules']:
        lo = {}
        for s in e['s']:
            v = [star(x, s, e['rich']) for x in e['stars']]; assert max(b for _, b in v) < 1e-6
            lo[s] = min(f@np.array(e['c']) for f, _ in v); assert lo[s] > 0
        print('one rule, %d terms, lowest score on %d hard stars at each exponent: ' % (len(e['c']), len(e['stars'])) + ', '.join('%g: %.3f' % q for q in lo.items()))
    for e in d['balanced']:
        v = [star(x, e['s'], True) for x in e['stars']]; w = np.array(e['w'])
        if e.get('note'):          # no corner of a tight coil: neighbouring folds the same way, both past 54.7 degrees
            for x in e['stars']:
                b = np.array(x[:21]).reshape(7, 3); t = b[:, 2]
                q = [leans(b[i], b[(i+1) % 7], b[i-1], np.array([0, 0, 1.])) for i in range(7)]
                q = np.degrees([y+z for _, y, z in q]); p = np.roll(q, -1)
                assert max(np.minimum(q, p).max(), np.minimum(-q, -p).max()) < 54.7356
        res = abs(sum(a*f for a, (f, _) in zip(w, v))).max(); size = sum(a*abs(f) for a, (f, _) in zip(w, v)).max()
        assert res < 1e-5 and w.min() > 0 and abs(w.sum()-1) < 1e-9 and max(b for _, b in v) < 1e-6
        print('s = %-5g %d stars balance in all 112 terms: residual %.0e against %.1f%s' % (e['s'], len(w), res, size, e.get('note', '')))
    for e in d['uniform']:
        v = [uniform(x, e['s'], e['c']) for x in e['stars']]; lo = min(a for a, _ in v); assert max(b for _, b in v) < 1e-6 and lo > e['value']-.15
        print('all s up to %-5g mean weight at least %.3f on the hardest stars (published 4.7649; free without loops 4.7639); topology density at least %.4f' % (e['s'], lo, (lo-7+5**.5)/(6*5**.5)))
