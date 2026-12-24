"""Floating search for a bad face at each F2 target. Never a certificate."""
import numpy as np

GRID = (.2612, .2720, .2834, .2952, .3075, .3201)


def terms(batch):
    t, q = batch[:, :3], np.abs(batch[:, 3:])
    prev = np.roll(t, 1, axis=1)
    r2 = t*t + prev*(prev+t) + q*q
    r = np.sqrt(r2)
    far = np.roll(r, -1, axis=1)
    m = np.minimum(r, far)
    x = np.sqrt(.75)*np.abs(t)/m
    rho = m/np.maximum(r, far)
    F = (.91*x*rho + .732*x**3 - x**3*rho + .594*x**4 - .352*x**6)
    a = np.arctan2(np.sqrt(3)*q*r, r2 + 1.5*t*prev) - 2*np.pi/7
    start = np.arctan2(-prev-t/2, q)
    end = np.arctan2(np.roll(t, -1, axis=1)+t/2, np.roll(q, -1, axis=1))
    return r, m, a, np.sign(t)*F*(end-start)


def score(data, s):
    r, m, a, k = data
    weight = r**s
    return (a*weight + k*m**s).sum(axis=1)/weight.sum(axis=1)


def descend(batch, s):
    def normalize(x):
        return x / np.linalg.norm(x, axis=1)[:, None]

    def cost(x):
        return score(terms(normalize(x)), s)

    x = normalize(batch)
    x[:, 3:] = np.maximum(abs(x[:, 3:]), 1.e-10)
    values = cost(x)
    step = np.full(len(x), .08)
    eps = 1.e-7
    basis = np.eye(6)*eps
    for _ in range(160):
        grad = np.column_stack([(cost(x+e)-cost(x-e))/(2*eps) for e in basis])
        right = np.column_stack([(cost(x+e)-values)/eps for e in basis[3:]])
        grad[:, 3:] = np.where(x[:, 3:] < eps, np.minimum(right, 0), grad[:, 3:])
        grad /= np.maximum(np.linalg.norm(grad, axis=1)[:, None], 1.e-14)
        for _ in range(2):
            y = x - grad * step[:, None]
            y[:, 3:] = np.maximum(y[:, 3:], 1.e-10)
            y = normalize(y)
            other = cost(y)
            take = other < values
            values[take], x[take] = other[take], y[take]
            step = np.clip(step * np.where(take, 1.4, .56), 1.e-12, .12)
    k = values.argmin()
    return values[k], x[k]/np.max(abs(x[k, :3]))


def main():
    rng = np.random.default_rng(90419)
    seeds = {s: [[1, -.122, .086, 9.1, 1.e-8, .0122]] for s in GRID}
    for _ in range(50):
        x = rng.standard_normal((40000, 6))
        scales = rng.uniform(-8, 1, x.shape)
        scales[rng.random(x.shape) < .6] = 0
        x *= 10**scales
        data = terms(x)
        for s in GRID:
            ids = np.argpartition(score(data, s), 9)[:10]
            seeds[s].extend(x[ids])
    print("F2 exploratory search. Samples and descents only.")
    for s in GRID:
        value, face = descend(np.array(seeds[s]), s)
        print(f"{s:.4f}   {value:.7f}   " + " ".join(f"{v:.7g}" for v in face))


if __name__ == "__main__":
    main()
