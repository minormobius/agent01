"""Independent quadratures, level-curve checks and error decomposition."""

import json
from pathlib import Path
import numpy as np
from scipy.integrate import quad_vec, quad
from scipy.special import expit
from core import Core, adiabat, kernel, number_scale, E, KB, HB, C
from peaks import inputs, configs


def check_eos(d, z, x, T):
    # Integrate momentum directly, without any zero-temperature split.
    row = adiabat(d, z, x, T, 320, 12, 18)[0]
    n, t, b, s, h, p, *_ = row

    def integrand(q):
        v = np.hypot(1, q)
        fm = expit((b - q * q / (v + 1)) / t)
        fp = expit((-b - 2 - q * q / (v + 1)) / t)
        return q ** (d - 1) * np.array(
            [fm - fp, fp, (fm + fp) * q * q / v / d, (fm + fp) * v - (fm - fp)]
        )

    # Scale the finite interval with both the degenerate edge and temperature.
    upper = max(0, b) + 70 * t
    pts = [
        np.sqrt(v * (2 + v))
        for v in b + t * np.array([-25.0, -6.0, 0.0, 6.0, 25.0])
        if 0 < v < upper
    ]
    (net, pairs, pe, u), _ = quad_vec(
        integrand, 0.0, np.sqrt(upper * (upper + 2)), points=pts, epsabs=1e-13, epsrel=2.0e-12
    )
    rad = (0.94557 * (t * E) ** 5 / (HB * C) ** 4 if d == 4 else 7.5657e-16 * (t * E / KB) ** 4) / (
        E * number_scale(d)
    )
    pressure = pe + rad / d + n * t / z
    # Positrons contribute their rest mass twice to u, since net rest mass is removed.
    enthalpy = (u + rad + t * n * d / (2 * z) + pressure) / n
    errors = [net / n - 1, pressure / p - 1, enthalpy / h - 1]
    assert max(map(abs, errors)) < 1.0e-8, errors
    return dict(
        d=d,
        Z=z,
        x=x,
        T_GK=T,
        pair_over_net=pairs / n,
        net_error=errors[0],
        pressure_error=errors[1],
        enthalpy_error=errors[2],
    )


def angular():
    def compare(q):
        def fun(u):
            # Write the denominator without cancellation at q close to 1.
            return 2 / np.pi * np.sin(u) ** 2 / np.sqrt((1 - q) ** 2 + 4 * q * np.sin(u / 2) ** 2)

        return float(kernel(4, q, 1.0) - quad(fun, 0.0, np.pi, epsabs=1e-13, epsrel=1e-13)[0])

    return {str(q): compare(q) for q in [0.0, 0.37, 0.61, 0.95, 0.999, 1.0]}


def decomposition():
    # Only change the enthalpy rule. Same EOS, radial geometry, spline, etc.
    rows = []
    for A, lr, lt, original in inputs["probes"]:
        samples = []
        for n in (90, 180, 360, 720):
            c = Core(4, 72, n, 9, 18)
            z = A // 2
            x = c.x_at(lr)
            T = 10 ** (lt - 9)
            exact = c.model(z, x, T) * c.production
            trap = c.model(z, x, T, mode="dp") * c.production
            samples.append([9 / n, exact, trap])
        rows.append(
            dict(
                A=A,
                lr=lr,
                lt=lt,
                archived=original,
                dex_H_dp=samples,
                fractional_bias_at_005=samples[1][2] / samples[1][1] - 1,
                residual_vs_archive=samples[1][2] / original - 1,
            )
        )
    return rows


def challenge(z, r):
    # Independent coarse scan of mass at and above the proposed peak.
    # In particular check for disconnected, higher-temperature branches.
    c = Core(4, *configs[0])
    grid = np.unique(
        np.r_[np.geomspace(0.55, 2048.0, 91), r["x"] * np.exp(0.03 * np.arange(-4, 5))]
    )
    T0 = r["T_GK"] + 0.001
    T = np.unique(np.r_[np.geomspace(T0, 11.0, 7), r["ignition"]])
    T = T[T >= T0]
    M = np.array([[c.model(z, x, t) for x in grid] for t in T])
    assert M.min() > 1 and np.diff(M, axis=0).min() > 0
    i, j = np.unravel_index(M.argmin(), M.shape)
    return dict(
        Z=z,
        samples=int(M.size),
        minimum=M[i, j],
        x=grid[j],
        T=T[i],
        min_temperature_step_in_mass=np.diff(M, axis=0).min(),
    )


def main():
    peaks = json.loads(Path("peaks.json").read_text())
    return dict(
        angular_absolute_errors=angular(),
        momentum=[
            check_eos(*p)
            for p in [
                (3, 7, 1.31, 0.867),
                (4, 8, 5.887, 2.174),
                (4, 12, 7.05, 2.4147),
                (4, 10, 57.0, 0.316),
                (4, 8, 1.5, 4.0),
                (4, 14, 4.0, 10.558),
            ]
        ],
        enthalpy=decomposition(),
        scan=[challenge(r["Z"], r) for r in peaks["edge"]],
    )


if __name__ == "__main__":
    print(json.dumps(main(), indent=2, allow_nan=False))
