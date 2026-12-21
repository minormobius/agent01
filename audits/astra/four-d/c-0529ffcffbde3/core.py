"""Independent A10 solver. No program code or fitted profiles from the paper."""

import ctypes as ct
import os
from functools import lru_cache
import numpy as np
from scipy.special import hyp2f1, roots_legendre
from scipy.interpolate import CubicSpline

C = 299792458.0
HB = 1.054571817e-34
ME = 9.1093837015e-31
MU = 1.66053906660e-27
KB = 1.380649e-23
E = ME * C * C
TG = E / KB / 1.0e9
AREA = {3: 4 * np.pi, 4: 2 * np.pi**2}
G = {3: 6.674e-11, 4: 1.0e-17}
BURNING = {3: 1.924143412456201e30, 4: 1.9955282482889458e33}  # only for converting final numbers
ptr = np.ctypeslib.ndpointer(dtype=np.float64, flags="C_CONTIGUOUS")
along = ct.CDLL(os.environ["A10_EOS"]).along
along.restype = ct.c_int
along.argtypes = [
    ct.c_int,
    ct.c_double,
    ct.c_double,
    ct.c_int,
    ptr,
    ptr,
    ct.c_double,
    ct.c_double,
    ct.c_int,
    ct.c_double,
    ptr,
]


@lru_cache(None)
def gl(k):
    a, w = roots_legendre(k)
    return 0.5 * (a + 1), 0.5 * w


def number_scale(d):
    return 2 * AREA[d] * (ME * C / (2 * np.pi * HB)) ** d


def adiabat(d, Z, x, Tg, steps, decades, order):
    # x = Fermi momentum corresponding to the central net electron density,
    # in m_e c units. Temperature in GK, b in m_e c^2.
    u, w = gl(order)
    light = 0.94557 * E**5 / (HB * C) ** 4 if d == 4 else 7.5657e-16 * (E / KB) ** 4
    rows = np.empty((steps + 1, 8))
    ret = along(
        d,
        Z,
        light / (number_scale(d) * E),
        order,
        u,
        w,
        x,
        Tg / TG,
        steps,
        decades * np.log(10.0),
        rows,
    )
    if ret != 0 or not np.all(np.diff(rows[:, 4]) < 0):
        raise ArithmeticError((ret, d, Z, x, Tg))
    return rows


def kernel(d, r, s):
    # Spherical angular integral of 1/|r-s|. In 3D it is simply 1/max.
    high = np.maximum(r, s)
    if d == 3:
        return 1 / high
    return hyp2f1(0.5, -0.5, 2.0, (np.minimum(r, s) / high) ** 2) / high


@lru_cache(None)
def geometry(d, n):
    # Chebyshev-Lobatto collocation. Integrate the cardinal polynomials
    # separately inside and outside each evaluation point, including
    # the CENTER and surface. No extrapolation to r=0.
    r = 0.5 * (1 - np.cos(np.pi * np.arange(n + 1) / n))
    bary = (-1.0) ** np.arange(n + 1)
    bary[[0, -1]] *= 0.5

    def interp(x):
        dists = x[:, None] - r
        mask = dists == 0
        t = bary / np.where(mask, 1.0, dists)
        t[mask.any(axis=1)] = mask[mask.any(axis=1)]
        return t / t.sum(axis=1)[:, None]

    A = np.zeros((n + 1, n + 1))
    u, w = gl(n + 5)
    for i, a in enumerate(r):
        for low, h in ((0.0, a), (a, 1.0)):
            if low == h:
                continue
            y = low + (h - low) * u
            A[i] += (kernel(d, a, y) * w * AREA[d] * (h - low) * y ** (d - 1)) @ interp(y)
    W = (w * AREA[d] * u ** (d - 1)) @ interp(u)
    assert abs(W.sum() - AREA[d] / d) < 1.0e-12
    return r, A - A[-1], A[-1], W


class Core:
    def __init__(self, d=4, n=52, steps=164, decades=12, order=16):
        self.d = d
        self.config = (steps, decades, order)
        self.r, self.D, self.surf, self.w = geometry(d, n)
        self.expo = d / (d - 1)
        self.gas = self.poly(d / 2)
        self.cold = self.poly(d)
        self.production = self.cold["kg"] / BURNING[d]
        self.ratio = self.cold["kg"] / self.gas["kg"]

    def shape(self, F, guess=None):
        r, D, w = self.r, self.D, self.w
        if guess is None:
            guess = (1 - r * r) / (1 + 3 * r * r)
        u = guess.copy()
        # Newton step on u=(Phi-Phi_s)/(Phi_c-Phi_s). Center and edge
        # are Dirichlet data. Differentiate the normalization as well.
        for iteration in range(38):
            y, dy = F(u)
            v = D @ y
            b = v[0]
            v /= b
            err = np.max(abs(u - v))
            if err < 4.0e-13:
                break
            if iteration < 3:
                u = 0.3 * u + 0.7 * v
                continue
            j = np.eye(len(r)) - (D - np.outer(v, D[0])) * dy[None, :] / b
            step = np.linalg.solve(j, v - u)
            u += step * min(1.0, 0.14 / max(abs(step)))
            u = np.clip(u, 0, 1)
        if not (err < 4.0e-13 and b > 0 and np.diff(u).max() < 0):
            raise ArithmeticError(("profile", iteration, err, b, u.min(), u.max()))
        return dict(
            mass=w @ y,
            drop=b,
            u=u,
            rho=y,
            residual=err,
            it=iteration,
            W2=w @ (y * (b * u + self.surf @ y)),
        )

    def poly(self, k):
        d = self.d
        a = self.shape(lambda u: (u**k, k * u ** (k - 1)))
        # Match central P/rho to ultra-relativistic degeneracy at x=1.
        # The d/2 profile gives the book's estimate, d gives the cold limit.
        H = (k + 1) / (d + 1)
        a["kg"] = self.kilograms(a, 1.0, H, 0.5)
        a["virial"] = 2 * d * a["drop"] * (self.w @ (a["rho"] * a["u"])) / ((k + 1) * a["W2"]) - 1
        return a

    def kilograms(self, a, x, H, ye):
        rho = number_scale(self.d) * x**self.d / self.d * MU / ye
        Rpow = (H * E * ye / MU) / (G[self.d] * rho * a["drop"])
        return a["mass"] * rho * Rpow**self.expo

    def fraction(self, a, x, H):
        return (
            a["mass"] / self.cold["mass"] * ((H / x) * self.cold["drop"] / a["drop"]) ** self.expo
        )

    def cold_at(self, x):
        # Invert sqrt(1+p^2)-1=h on the zero-temperature sequence.
        d = self.d
        H = x * x / (1 + np.hypot(1, x))

        def F(u):
            v = u * (2 + H * u) / (2 + H)
            return v ** (d / 2), d * (1 + H * u) / (2 + H) * v ** (d / 2 - 1)

        return self.fraction(self.shape(F), x, H)

    def model(self, Z, x, T, details=False, mode="exact"):
        rows = adiabat(self.d, Z, x, T, *self.config)
        num, temp, mu, ent, h, p, charge, ds = rows.T
        if mode == "dp":
            # Diagnostic only. Reintroduce the owner's trapezoid for dh=dP/rho.
            h = np.r_[
                np.cumsum(((p[:-1] - p[1:]) * (1 / num[1:] + 1 / num[:-1]) * 0.5)[::-1])[::-1], 0.0
            ]
        hc = h[0]
        q = 1 if mode == "dp" else 0
        hgrid = np.r_[0.0, (h / hc)[::-1][q:]]
        f = CubicSpline(hgrid, np.r_[0.0, (num / num[0])[::-1][q:]])
        a = self.shape(lambda u: (f(u), f(u, 1)))
        m = self.fraction(a, x, hc)
        if not details:
            return m
        pgrid = CubicSpline(hgrid, np.r_[0.0, (p / (num[0] * hc))[::-1][q:]])
        vir = 2 * self.d * a["drop"] * (self.w @ pgrid(a["u"])) / a["W2"] - 1
        return dict(
            fraction=m,
            estimate=m * self.production,
            T_GK=T,
            x=x,
            lr=np.log10(self.rho(x, 0.5)),
            psi=mu[0] / temp[0],
            H=hc,
            charge=max(abs(charge)),
            entropy=max(abs(ds)) / max(1, abs(ent[0])),
            virial=vir,
            residual=a["residual"],
        )

    def rho(self, x, Ye):
        return number_scale(self.d) * x**self.d / self.d * MU / Ye

    def x_at(self, lr, Ye=0.5):
        return (10.0**lr / self.rho(1.0, Ye)) ** (1.0 / self.d)
