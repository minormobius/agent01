"""W2: the round wing as a lifting surface. A flat wing of constant chord whose span is a disc, in inviscid flow.

The lifting line (line4.py) treats each section as a plane aerofoil and is the wide wing's limit. This is the next
step: the linearised problem with the chord kept. The wing is the flat piece 0 < x < c, s < a of the hyperplane y = 0
(s the distance from the centre in the two span directions), and behind it lies a flat wake. Both carry a jump in
potential, a sheet of doublets; on the wing the flow through the surface must cancel the stream's, w = -U alpha.

A vortex lattice, one dimension up. The wing is cut into rings (s1 < s < s2) and each ring into chordwise panels. A
panel carries a "horseshoe": a doublet sheet of strength Gamma on {x' > xb, s1 < s' < s2}, from the panel's quarter
chord xb to infinity downstream. Its edge is the bound vortex and its sides are the trailing sheets. The condition
is applied at each panel's three-quarter chord, the rule that makes a single plane panel exact.

The normal velocity of a constant doublet sheet on a region D of the hyperplane is the finite part of
Gamma / (2 pi^2) int_D r^-4 dV (the 4D Laplace kernel), and since div(r r^-4) = -r^-4 in three dimensions it is a
surface integral over D's boundary, regular wherever the point is not on the boundary:

    w = -Gamma / (2 pi^2)  oint  (r . n) / r^4  dA.

For a horseshoe the boundary is a flat annulus at x' = xb (done in closed form) and two cylinders s' = s1, s2 running
downstream (one integral each, by Gauss's rule after a sinh substitution). In three dimensions the same steps give
the ordinary horseshoe vortex, and the code carries that case (span=1: a rectangular wing) as its check on the
method: classical lifting-surface values are C_L/alpha = 1.460 and 2.474 at aspect ratio 1 and 2.

Lift from Kutta-Joukowski on the ring circulations; induced drag from the far wake, D = -(rho/2) int Gamma w_far dS.
Coefficients on S = pi a^2 c. k = D rho U^2 a^3 / L^2 is section 2's constant: 3/16 is the least.

    python surface4.py check            the 3D check, and the 4D kernel against three exact results
    python surface4.py                  ->  data/surface.json  (a/c = 1 to 32)
"""
import sys, json
import numpy as np

GX, GW = np.polynomial.legendre.leggauss(64)

def tails(S, s, g, T):
    """I[l, e, j] = int from g[j] to T of (t^2 + m n) / ((t^2 + m^2)(t^2 + n^2))^(3/2) dt, m = S_e - s_l, n = S_e + s_l."""
    m = S[None, :] - s[:, None]; n = S[None, :] + s[:, None]; am = np.abs(m); lim = np.concatenate([g, [T]])
    vA = np.arcsinh(lim[None, None, :-1] / am[:, :, None]); vB = np.arcsinh(lim[None, None, 1:] / am[:, :, None])
    v = 0.5 * (vA + vB)[..., None] + 0.5 * (vB - vA)[..., None] * GX; t = am[:, :, None, None] * np.sinh(v)
    f = (t * t + (m * n)[:, :, None, None]) / (am[:, :, None, None] ** 2 * np.cosh(v) ** 2 * (t * t + n[:, :, None, None] ** 2) ** 1.5)
    seg = (f * GW).sum(-1) * 0.5 * (vB - vA)
    return np.cumsum(seg[:, :, ::-1], axis=2)[:, :, ::-1]

def lattice(a, c=1.0, Nc=8, Ns=40, span=2, d34=None):
    """Influence matrix and geometry. span = 2: the round wing in 4D. span = 1: a rectangular wing of half-span a in 3D.
    d34: distance from bound vortex to control point as a share of the panel chord (default 1/2, the 3/4 rule)."""
    dx = c / Nc; th = np.linspace(0, np.pi / 2, Ns + 1); S = a * np.sin(th); sc = a * np.sin(0.5 * (th[1:] + th[:-1])); s1, s2 = S[:-1], S[1:]
    dd = 0.5 if d34 is None else d34; j = np.arange(-(Nc - 1), Nc + 1); g = (j - dd) * dx               # t1 = xb_i - xc_k = (i - k - dd) dx
    T = 1e4 * max(a, c); W = np.zeros((Nc, Ns, Nc, Ns))
    if span == 2:
        I = tails(S[1:], sc, g, T); C = 2 * np.pi * S[1:][None, :, None] ** 2 * I; C = np.concatenate([np.zeros((Ns, 1, len(g))), C], axis=1)   # the edge s = 0 carries nothing
        far = 2 * np.pi * S[1:][None, :] ** 2 * 2 * tails(S[1:], sc, np.array([0.0]), T)[:, :, 0]; far = np.concatenate([np.zeros((Ns, 1)), far], axis=1)
        kap = 1 / (2 * np.pi ** 2)
        for k in range(Nc):
            for i in range(Nc):
                d = (k - i + dd) * dx; gi = i - k + Nc - 1; s = sc[:, None]
                h = lambda u: (u - d * d - s * s) / np.sqrt((u + d * d + s * s) ** 2 - 4 * s * s * u)
                W[k, :, i, :] = kap * (-(np.pi / (2 * d)) * (h(s2[None, :] ** 2) - h(s1[None, :] ** 2)) - C[:, 1:, gi] + C[:, :-1, gi])
        wfar = kap * (-far[:, 1:] + far[:, :-1]); area = np.pi * (s2 ** 2 - s1 ** 2); Sref = np.pi * a * a * c
    else:
        kap = 1 / (4 * np.pi); z = sc[:, None]; wfar = np.zeros((Ns, Ns))
        def shoe(d, t1, z1, z2):
            front = -(1 / d) * ((z2 - z) / np.sqrt(d * d + (z2 - z) ** 2) - (z1 - z) / np.sqrt(d * d + (z1 - z) ** 2))
            side = lambda e: (1 / e) * (1 - t1 / np.sqrt(t1 * t1 + e * e))
            return front - side(z2 - z) + side(z1 - z)
        for k in range(Nc):
            for i in range(Nc):
                d = (k - i + dd) * dx
                W[k, :, i, :] = kap * (shoe(d, -d, s1[None, :], s2[None, :]) + shoe(d, -d, -s2[None, :], -s1[None, :]))
        for z1, z2 in ((s1[None, :], s2[None, :]), (-s2[None, :], -s1[None, :])): wfar += kap * (-2 / (z2 - z) + 2 / (z1 - z))
        area = 2 * (s2 - s1); Sref = 2 * a * c
    return dict(W=W.reshape(Nc * Ns, Nc * Ns), wfar=wfar, area=area, Sref=Sref, sc=sc, S=S, Nc=Nc, Ns=Ns, a=a, c=c, span=span)

def forces(L, G):
    """G[Nc, Ns] the horseshoe strengths for U = 1. Lift and induced drag coefficients, the ring circulations, k."""
    gam = G.sum(0); lift = (gam * L["area"]).sum(); w = L["wfar"] @ gam; drag = -0.5 * (gam * w * L["area"]).sum()
    q = 0.5 * L["Sref"]; a = L["a"]; k = drag * a ** (L["span"] + 1) / lift ** 2
    return dict(CL=lift / q, CDi=drag / q, k=k, gam=gam, wfar=w)

def solve(a, c=1.0, Nc=8, Ns=40, span=2, d34=None):
    L = lattice(a, c, Nc, Ns, span, d34); G = np.linalg.solve(L["W"], -np.ones(Nc * Ns)).reshape(Nc, Ns)      # per radian of incidence
    r = forces(L, G); r.update(L=L, G=G); return r

def converged(a, span=2, d34=None, c=1.0):
    """Richardson in the lattice: the error falls about as 1 / panels, so extrapolate two lattices to none."""
    if d34 is not None: lat = [(1, 60), (1, 120)]
    else: lat = [(12, 60), (24, 120)]
    r = [solve(a, c, nc, ns, span, d34) for nc, ns in lat]
    ex = lambda key: 2 * r[1][key] - r[0][key]
    return dict(CL=ex("CL"), CDi=ex("CDi"), k=ex("k"), coarse=dict(CL=r[0]["CL"], k=r[0]["k"]), fine=dict(CL=r[1]["CL"], k=r[1]["k"]), last=r[1])

if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        print("3D, rectangular wing (classical lifting-surface values: 1.460 at aspect ratio 1, 2.474 at 2):")
        for AR in (1, 2, 4, 8): r = converged(AR / 2, span=1); print(f"  aspect ratio {AR}:  C_L/alpha {r['CL']:.4f}   (lattices {r['coarse']['CL']:.4f}, {r['fine']['CL']:.4f})   k / least {r['k'] / (1 / (2 * np.pi)):.4f}")
        print("4D kernel:")
        L = lattice(50.0, 1.0, 1, 200); row = L["W"].sum(1); l = np.searchsorted(L["sc"], 0.5)
        print(f"  a whole sheet of horseshoes is a plane vortex: w / (-Gamma / (2 pi d)) at s = {L['sc'][l]:.2f} of a = 50 chords: {row[l] / (-1 / (2 * np.pi * 0.5)):.5f}")
        L = lattice(1.0, 1.0, 1, 200); gam = np.sqrt(1 - L["sc"] ** 2); w = L["wfar"] @ gam; lift = (gam * L["area"]).sum(); drag = -0.5 * (gam * w * L["area"]).sum()
        print(f"  semi-elliptic loading: far downwash {w[:150].min():.5f} to {w[:150].max():.5f} over the inner 0.92 of the radius (exact: -pi/4 = -0.78540, uniform);  k {drag / lift ** 2:.5f} (exact 3/16 = 0.18750)")
        r = converged(64.0); from math import pi
        print(f"  a wide wing, a/c = 64: C_L/alpha {r['CL']:.4f} of the sheet's 2 pi = {2 * pi:.4f}  ({r['CL'] / (2 * pi):.4f})")
        sys.exit()
    line = {r["a_over_c"]: r for r in json.load(open("data/line.json"))["constant"]}; out = dict(rows=[], reduced=[])
    for ac in (1, 1.5, 2, 3, 4, 6, 8, 12, 16):
        r = converged(float(ac)); L = r["last"]; g = L["gam"] / L["gam"][0]; ll = line[ac]
        row = dict(aOverC=ac, CL=r["CL"], CDi=r["CDi"], k=r["k"], k_over_least=r["k"] / (3 / 16), CL_coarse=r["coarse"]["CL"], CL_fine=r["fine"]["CL"], CL_line=ll["CLalpha"], line_k_over_least=1 / ll["efficiency"],
                   s=[float(v) for v in L["L"]["sc"] / ac], load=[float(v) for v in g])
        out["rows"].append(row); print(f"a/c {ac:4g}  C_L/alpha {row['CL']:.4f}  (lattices {row['CL_coarse']:.4f}, {row['CL_fine']:.4f})  lifting line {ll['CLalpha']:.4f}  ratio {row['CL'] / ll['CLalpha']:.3f}   k/least {row['k_over_least']:.4f}  (line {row['line_k_over_least']:.4f})", flush=True)
    # one chordwise panel with the control point moved so the plane section has lift slope a0 (4 pi d / c): the lattice with a real section's slope
    for ac in (2, 4, 8):
        for a0 in (2 * np.pi, 3.6, 3.5, 3.4, 3.25, 3.0):
            r = converged(float(ac), d34=a0 / (4 * np.pi)); out["reduced"].append(dict(aOverC=ac, a0=a0, CL=r["CL"], k_over_least=r["k"] / (3 / 16)))
            print(f"one panel, a/c {ac}, a0 {a0:.3f}: C_L/alpha {r['CL']:.4f}  k/least {r['k'] / (3 / 16):.4f}", flush=True)
    L = lattice(1.0, 1.0, 1, 200); gam = np.sqrt(1 - L["sc"] ** 2); w = L["wfar"] @ gam; lift = (gam * L["area"]).sum()
    out["check"] = dict(rect_AR1=converged(0.5, span=1)["CL"], rect_AR2=converged(1.0, span=1)["CL"], rect_AR1_classical=1.460, rect_AR2_classical=2.474,
                        elliptic_k=float(-0.5 * (gam * w * L["area"]).sum() / lift ** 2), elliptic_wfar=[float(w[:150].min()), float(w[:150].max())])
    json.dump(out, open("data/surface.json", "w"))
