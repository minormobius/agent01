"""W2 independent calculations. Run with the path to the pinned source tree as argument."""
from pathlib import Path
import sys
import json
import numpy as np
from numpy import pi
from scipy.special import (gamma, gammaln, eval_legendre, ellipe, ellipk, j0, jn_zeros,
                           spherical_jn, i0, i1, k1, roots_legendre)
from scipy.optimize import brentq


def gauss(n):
    x, w = roots_legendre(n)
    return (x+1)/2, w/2


def exact():
    p = np.array([.25, .45, .5, .55, .75, 1, 2])
    energy = (2*pi * gamma(p+1)**2 * gamma(2*p) * gamma(1.5)
              / (gamma(p+.5)**2 * gamma(2*p+1.5)))
    drag = energy / (4*(pi/(1+p))**2)
    refs = [.2133, .1882, .18755, .1880, .1968, .2162, .3294]
    assert np.max(abs(drag/refs-1)) < .01 and abs(drag[2]*16/3-1) < 1.e-12
    m = np.arange(1, 5)
    K = np.sqrt(pi)*gamma((m+1)/2)/gamma(m/2)
    added = pi**((m+1)/2)/gamma((m+3)/2)/K
    x, w = gauss(96)
    ratio = w @ np.sqrt(.5*np.cos(pi*x/2)**2+2*np.sin(pi*x/2)**2)
    assert abs(ratio-2*np.sqrt(2)*ellipe(.75)/pi) < 1.e-12
    return dict(p=p, k=drag, K=K, mass=added, drag=.5/added, ellipse_ratio=ratio,
                ellipse_mass=(8/3)/ratio, elliptic_slopes=2*pi/(1+pi**2*np.array([.5,.25,.125])/8))


def basis(t, n):
    return eval_legendre(2*np.arange(n)+1, np.asarray(t)[:, None])


def diagonal(n):
    j = np.arange(n)
    return 2*np.exp(2*(gammaln(j+1.5)-gammaln(j+1)))/(4*j+3)


def forces(b, a):
    lift = 4*b[0]/3
    drag = diagonal(len(b)) @ b**2 / a
    return lift, drag/lift**2, (3*pi/32/a)*lift**2/drag


def line(a, n, polar=None):
    # In units U=c=1, weakly impose inverse_polar(2*jump) + A jump/(4a) = incidence.
    t, w = gauss(4*n+40)
    P = basis(t, n)
    test = P.T*(w*t)
    D = np.diag(diagonal(n)/(4*a))
    b = np.zeros(n)
    if polar is None:
        return forces(np.linalg.solve(D + test @ P / pi, test @ np.ones_like(t)), a)
    angle, cl = polar
    angles = np.deg2rad(angle)
    slopes = np.diff(angles)/np.diff(cl)
    for _ in range(20):
        idx = np.clip(np.searchsorted(cl, 2*(P @ b))-1, 0, len(cl)-2)
        s = slopes[idx]
        intercept = angles[idx]-s*cl[idx]
        nxt = np.linalg.solve(D + (test*(2*s)) @ P, test @ (pi/30-intercept))
        if np.linalg.norm(b-nxt) < 1.e-12:
            assert (2*(P @ nxt)).max() < cl[-1]
            return forces(nxt, a)
        b = nxt
    raise ArithmeticError('active set failed to settle')


def polar_test(owner):
    polars = json.loads((owner/'data/section-tau0.1.json').read_text())['rows']
    # Read table entries only. Neither the flight model nor its interpolator is imported.
    law = (owner/'js/law.js').read_text()
    grid, _, tab = np.array(json.loads(law.split('export const DISC = ')[1].split(';')[0])).T
    for a, re, h in [(2,100,.05), (4,100,.05), (4,100,.03), (8,100,.05), (4,200,.05),
                     (4,400,.03), (4,800,.02), (4,1600,.02), (4,1600,.014)]:
        flow = json.loads((owner/f'data/disc-disc-a{a}-al6-Re{re}-t0.1-h{h}.json').read_text())
        angles, cl = np.array(sorted((x['alpha'], x['CL']) for x in polars
                                    if x['Re']==re and x['alpha']<=6)).T
        assert np.all(angles == [0,2,4,6])
        scale = 2*pi/(cl[2]*45/pi)
        k = scale*np.interp(np.log(a*scale), np.log(grid), tab)
        uniform = brentq(lambda y: np.interp(6-np.rad2deg(y*k),angles,cl)-y, 0., .5)
        local = line(a, 48, (angles,cl))[0]
        coarse = line(a, 24, (angles,cl))[0]
        symmetric = line(a, 48, (angles,np.r_[0,cl[1:]]))[0]
        ratio = flow['CL']/local
        result = dict(a=a, Re=re, h=h, uniform=uniform, local=local, local24=coarse,
                      zero_intercept=symmetric, relative=local/uniform-1, wing=flow['CL'],
                      ratio_uniform=flow['CL']/uniform, ratio_local=ratio)
        if re == 100 and h == .05:
            assert abs(uniform/{2:.226,4:.267,8:.294}[a]-1)<.01
            wake = json.loads((owner/f'data/trail-disc-a{a}-al6-Re100-t0.1-h0.05.json').read_text())
            c = next(x['C_rot'] for x in wake['planes'] if x['x']==.75)
            assert (flow['H'],flow['Hy']) == (a+8,8)
            result['recorded_near_wake'] = c/(3*pi/(32*a)*flow['CL']**2)
        yield result


def surface(a, n, m):
    # Unit jump from a circular front to infinity. Back is the upstream influence.
    edges = a*np.sin(np.arange(1,m+1)*pi/(2*m))
    r = a*np.sin((np.arange(m)+.5)*pi/(2*m))[:,None]
    z = 4*edges*r/(edges+r)**2
    full = (ellipk(z)/(edges+r)+ellipe(z)/(edges-r))/(2*pi)
    d = (np.arange(n)[:,None,None]+.5)/n
    back = np.zeros((n,m,m))
    for u, w in zip(*gauss(48)):
        den = np.sqrt((d*d+(edges+r)**2*u**6)*(d*d+(edges-r)**2*u**6))
        back -= 3*u*u*w*(1+((edges**2-r*r)*u**6-d*d)/den)/(4*pi*d)
    down = np.diff(full-back,axis=2,prepend=0)
    up = np.diff(back,axis=2,prepend=0)
    blocks = [[down[i-j] if i>=j else up[j-i-1] for j in range(n)] for i in range(n)]
    jump = np.linalg.solve(np.block(blocks),np.ones(n*m)).reshape(n,m).sum(axis=0)
    t = np.sqrt(1-(r[:,0]/a)**2)
    b = np.linalg.solve(basis(t,m),jump)
    return b, 2*np.diff((edges/a)**2,prepend=0) @ jump


def box(b, R, H):
    # Normalised Fourier transform at real and imaginary arguments.
    t, w = gauss(max(128,2*len(b)+8))
    radial = np.sqrt(1-t*t)
    weights = 3*w*t*(basis(t,len(b)) @ b)/b[0]
    u, w = gauss(96)
    u *= 22/H
    F = j0(u[:,None]*radial) @ weights
    slab = (2/(3*pi))*(22/H)*(w @ (u*u*2/(np.exp(2*H*u)+1)*F**2))
    v = (np.arange(12)+.5)*pi/H
    Fi = i0(v[:,None]*radial) @ weights
    side = 4/(3*pi*H)*np.sum(v*v*Fi**2*k1(v*R)/i1(v*R))
    full = 1/forces(b,1)[2]
    return dict(full=full, slab_loss=slab, radial_loss=side, projected=full-slab-side)


def cylinder(b, R, H):
    # Separate radial Neumann modes directly, no subtraction or side-wall solution.
    roots = jn_zeros(1,16384)
    k = roots/R
    # t P_l(t) recurrence, then the spherical plane wave expansion for its transform.
    j = np.arange(len(b))
    weights = np.zeros(len(b)+1)
    weights[:-1] = (2*j+1)*b/(4*j+3)
    weights[1:] += (2*j+2)*b/(4*j+3)
    q = np.arange(len(weights))
    weights *= (-1.)**q*eval_legendre(2*q,0)*3/b[0]
    f = sum(w*spherical_jn(2*i,k) for i,w in enumerate(weights))
    terms = 4/(3*pi*R**2)*k*np.tanh(k*H)*(f/j0(roots))**2
    l, h = terms[:8192].sum(), terms.sum()
    return [l,h,2*h-l]


def run(root):
    widths = [1,2,4,8,16]
    lines = {n:[line(a,n) for a in widths] for n in [8,24,48]}
    assert np.max(abs(np.array(lines[48])[:,0]/[2.12,3.11,4.07,4.85,5.41]-1)) < .01
    assert np.max(abs(np.array(lines[48])[:,2]-[.992,.978,.948,.898,.831])) < .01
    surfaces = []
    for n in [6,8,12,16]:
        for a,ref,excess in zip(widths,[1.565,2.591,3.694,4.624,5.283],[0,.3,1.9,6.2,13.9]):
            b,area = surface(a,n,5*n)
            lift, _, eff = forces(b,a)
            delta = 100*(1/eff-1)
            assert abs(lift/ref-1) < (.02 if a==1 else .01) and abs(delta-excess)<1
            result = dict(n=n,m=5*n,a=a,lift=lift,area_sum=area,excess_percent=delta)
            if a in (2,4,8):
                H = 8/a
                result.update(box(b,1+H,H))
                result['twice_clearance'] = box(b,1+2*H,2*H)['projected']
                if n==12:
                    result['direct_projection'] = cylinder(b,1+H,H)
                    result['elliptic'] = box(np.ones(1),1+H,H)
                    assert abs(result['direct_projection'][-1]-result['projected']) < 2.e-7
            surfaces.append(result)
    return dict(theory=exact(), widths=widths, line=lines, surface=surfaces,
                polar=list(polar_test(root/'kata/wing4')))


if __name__ == '__main__':
    print(json.dumps(run(Path(sys.argv[1])),indent=2,allow_nan=False,default=lambda v:v.tolist()))
