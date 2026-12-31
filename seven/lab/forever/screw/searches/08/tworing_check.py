"""Replays the numbers in tworing.md with numpy alone. Floating point: evidence, not a proof.

tworing.npz holds the rule, the hardest patches met and the balanced mixtures. A patch is a corner 0, its neighbours
1..7 and the 21 corners two steps away: 29 positions, then 29 velocities. The payments of one star come from rule_check.py.
The search code (tworing_search/) uses jax and its own formulas; nothing is imported from it."""
import json, os
from itertools import combinations
import numpy as np
from rule_check import L, S, POLE, edge, leans
H = os.path.dirname(os.path.abspath(__file__))
C0 = np.array(json.load(open(os.path.join(H, 'rule.json')))['rules'][0]['c'])      # the published-here rule at 0.10

def disc():
    """neighbours of 0..7 in cyclic order, the 35 faces and the 63 edges"""
    nb = [list(range(1, 8))]
    for i in range(7):
        c = 8+3*i
        nb.append([0, 1+(i-1) % 7, c, c+1, c+2, 8+3*((i+1) % 7), 1+(i+1) % 7])
    F = {min((f[k:]+f[:k] for k in range(3))) for v, n in enumerate(nb) for f in [(v, n[i], n[(i+1) % 7]) for i in range(7)]}
    E = {tuple(sorted(e)) for f in F for e in combinations(f, 2)}
    assert len(F) == 35 and len(E) == 63
    return nb, sorted(F), sorted(E)
NB, FA, ED = disc()
unit = lambda v: v/np.linalg.norm(v)

def star(P, V, v):
    """for the seven edges at v: 112 payments, speed ratio, height, fold"""
    n = NB[v]; b = P[n]-P[v]; E = []; g = []; t = []; th = []
    for i in range(7):
        E.append(edge(b[i], b[(i+1) % 7], b[i-1], V[v], V[n[i]], True)[0])
        g.append(np.linalg.norm(V[n[i]])/np.linalg.norm(V[v])); q = leans(b[i], b[(i+1) % 7], b[i-1], unit(V[v]))
        t.append(q[0]); th.append(q[1]+q[2])
    return np.array(E), np.array(g), np.array(t), np.array(th)

def whole(P, V, v, sp):
    """twelve bounded numbers that describe a whole star"""
    E, g, t, th = star(P, V, v); m = np.minimum(g, 1); M = np.minimum(1/g, 1); a = np.minimum(abs(t)/m, 1); h = th/np.pi
    c = np.array([unit(V[j])@unit(V[v]) for j in NB[v]]); av = lambda x: x.mean()
    return np.array([av(m**.25), av(M**.25), av(m**.05), av(M**.05), av(t*t), av(t), av(t*h), av((t*h)**2), av(a*h*h), av(c), av(c*c), np.tanh((m**sp)@E@C0/3)])

def near(P, V, v, j, sp):
    """what v pays its neighbour j, all terms but the 112: 180 with whole stars, 4 with the angle of the two velocities, 12"""
    E, g, t, th = star(P, V, v); i = NB[v].index(j); g, t, th = g[i], t[i], th[i]; x, y = whole(P, V, v, sp), whole(P, V, j, sp)
    sl = 1. if g > 1 else -1.; a = min(abs(t)/min(g, 1), 1); r = min(g, 1/g); D = -np.sign(t)*th*sl; c = unit(V[j])@unit(V[v])
    odd = [sl*L(r**.05), sl*L(r**.25), sl*L(r), sl*a*L(r**.25), sl*a*L(r), sl*c*L(r**.25), sl*a*D, sl*S(r)*a*D, sl*L(r)*a*D*D/4, sl*a*a*D]
    even = [1, r**.25, r, a, c]
    return np.concatenate([np.outer(odd, x+y).ravel(), np.outer(even, x-y).ravel(), [sl*c*L(r**.25), sl*c*L(r), sl*c*c*L(r**.25), sl*L(r**.05)], x*x-y*y])

def far(P, V, v, k):
    """what v pays a corner k two steps away: 20 terms"""
    b = P[k]-P[v]; p, q = unit(V[v]), unit(V[k]); G = np.linalg.norm(V[k])/np.linalg.norm(V[v]); r = min(G, 1/G); sl = 1. if G > 1 else -1.
    x, y, c, d = b@p, -b@q, p@q, b@b
    return np.array([sl*L(r**e)*w for e in (.05, .25, 1) for w in (1, d/2, c, x*y/2)]+[(x-y)/2, (x-y)*c/2, (x*x-y*y)/2, (abs(x)-abs(y))/2,
                    (x-y)*S(r)/2, (x*x-y*y)*S(r)/2, sl*S(r)*(x*x+y*y)/2, (x-y)*d/4])

def score(X, s, sp):
    """the 328 sums of min(1, speed ratio)^s times payment that corner 0 makes"""
    P, V = X.reshape(2, 29, 3); sp0 = np.linalg.norm(V[0]); z = lambda j: min(1, np.linalg.norm(V[j])/sp0)**s
    E = star(P, V, 0)[0]; w = np.array([z(j) for j in range(1, 8)])
    return np.concatenate([w@E, sum(z(j)*near(P, V, 0, j, sp) for j in range(1, 8)), sum(z(k)*far(P, V, 0, k) for k in range(8, 29))])

def faults(X):
    """worst violation of: unit edges, edges kept to first order, every face on its own side, one turn round each of the 8 stars"""
    P, V = X.reshape(2, 29, 3); a, b = np.array(ED).T; e = P[a]-P[b]; F = np.array(FA); T = P[F]; n = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0])
    sp = np.linalg.norm(V, axis=1)          # each speed is measured against the corner itself, since they range over many powers of ten
    w = max(abs((e*e).sum(1)-1).max(), (abs((e*(V[a]-V[b])).sum(1))/np.maximum(sp[a], sp[b])).max(), -(np.einsum('fk,fik->fi', n, V[F])/sp[F]).min())
    for v in range(8):
        d = unit(V[v]); q = P[NB[v]]-P[v]; t = q@d; pole = 1-abs(t) < POLE; turn = 0
        for i in range(7):
            k = (i+1) % 7; r = q[i-1]; u = q[k]
            if pole[i]: turn += np.arctan2(np.cross(r, u)@d, r@u-(r@d)*(u@d)) % (2*np.pi)       # both faces at a polar ray together
            elif not pole[k]: A = np.arctan2(np.cross(q[i], u)@d, .5-t[i]*t[k]); turn += A; w = max(w, -A/np.pi)    # no face may turn backwards; near half a turn its product alone is almost 0
        w = max(w, abs(turn/(2*np.pi)-1))
        for i in range(7):          # both ends must see the same fold: at a shut hinge +pi and -pi pass every test above, but cannot meet
            r, u, e = q[i-1], q[(i+1) % 7], unit(V[NB[v][i]])
            if not pole[i] and 1-abs(q[i]@e) >= POLE: w = max(w, 1e-3*abs(sum(leans(q[i], u, r, d)[1:])-sum(leans(-q[i], r-q[i], u-q[i], e)[1:])))
    return w

def crossings(P):
    """edges that pass through the inside of a face they do not touch"""
    k = 0
    for f, g in combinations(FA, 2):
        sh = set(f) & set(g)
        if len(sh) == 2: continue
        for s, t in ((f, g), (g, f)):
            for u, v in combinations(s, 2):
                if u in sh or v in sh: continue
                A = np.c_[P[v]-P[u], P[t[0]]-P[t[1]], P[t[0]]-P[t[2]]]
                if abs(np.linalg.det(A)) < 1e-12: continue
                q = np.linalg.solve(A, P[t[0]]-P[u]); k += 1e-7 < q[0] < 1-1e-7 and q[1] > 1e-7 and q[2] > 1e-7 and q[1]+q[2] < 1-1e-7
    return k

def cancel(X, sp):
    """each payment must change sign when read from the other end"""
    P, V = X.reshape(2, 29, 3); w = 0
    for i in range(1, 8):
        w = max(w, abs(near(P, V, 0, i, sp)+near(P, V, i, 0, sp)).max(), abs(star(P, V, 0)[0][i-1]+star(P, V, i)[0][NB[i].index(0)]).max())
    return max([w]+[abs(far(P, V, 0, k)+far(P, V, k, 0)).max() for k in range(8, 29)])

if __name__ == '__main__':
    d = np.load(os.path.join(H, 'tworing.npz')); X = d['hard']; sp = .05          # sp: the power used inside one of the twelve numbers of a star
    cr = np.array([crossings(x[:87].reshape(29, 3)) > 0 for x in X]); w = max(faults(x) for x in X); assert w < 1e-6
    print('%d hard patches, %d of them cross themselves; worst fault %.0e; payments cancel across edges and across two steps to %.0e' % (len(X), cr.sum(), w, max(cancel(x, sp) for x in X)))
    R = {float(k[5:]): d[k] for k in d.files if k.startswith('rule_')}; assert max(abs(c).max() for c in R.values()) <= 20+1e-9
    print('lowest score of the rules fitted at ' + ' and '.join('%g' % r for r in R))
    for e in (.03, .04, .05, .06, .075, .1, .15, .2, .25):
        Y = np.array([score(x, e, sp) for x in X]); lo = {r: (Y@c).min() for r, c in R.items()}
        assert all(v > 0 for r, v in lo.items() if e >= r); print('   at exponent %-6g' % e + ''.join('%9.2f' % v for v in lo.values()))
    for nm in sorted(k for k in d.files if k.startswith('bal_one')):
        w, X = d[nm][:, 0], d[nm][:, 1:]; s = float(nm[8:]); Y = np.array([score(x, s, s)[:112] for x in X])
        assert w.min() > 0 and abs(w.sum()-1) < 1e-9 and max(faults(x) for x in X) < 1e-6 and not any(crossings(x[:87].reshape(29, 3)) for x in X)
        res = abs(w@Y).max(); assert res < 1e-5
        print('%g: %d patches without crossing balance in the 112 one-star terms, residual %.0e against %.1f' % (s, len(X), res, (w@abs(Y)).max()))
