"""Find polynomial force certificates. Numerical optimization is only for discovery."""
import json

import numpy as np
from scipy.optimize import linprog
from scipy.sparse import csr_matrix

from phase import ORDER, G, W, HERE, setup
from port import Port, tasks
from shut import Hinge
from stack import Across


def solve(matrix, entries):
    """Cancel the midpoint approximation of orders 0..3, bounding the corner weights below."""
    n, m, bars, k = matrix.width, matrix.size, len(matrix.bars), ORDER
    a = np.zeros((k*m, 2*k*n))
    for (i, j), vals in entries.items():
        for h in range(k):
            for b in range(k-h):
                a[(b+h)*m+i, b*n+j] = (vals[h].lo+vals[h].hi)/(2*G)
    # Positive and negative parts of each coefficient.
    a[:, n*k:] = -a[:, :n*k]
    b = np.zeros((n-bars, 2*n*k))
    for h in range(2*k):
        b[:, n*h+bars:n*(h+1)] = np.eye(n-bars)*(-1 if h == 0 else 1)
    result = linprog(np.ones(2*n*k), A_eq=csr_matrix(a), b_eq=np.zeros(k*m),
                     A_ub=csr_matrix(b), b_ub=-np.ones(n-bars), bounds=(0, None),
                     options={'primal_feasibility_tolerance': 1e-8})
    if not result.success:
        return None
    z = result.x[:k*n]-result.x[k*n:]
    return np.rint(z.reshape(k, n)*W*1.001).astype(np.int64).tolist()


def cover(sign, lo, hi, modes, depth=0):
    mid = (lo+hi)//2
    for name, matrix in modes(mid, hi-lo):
        try:
            entries = matrix.coefficients(lo, hi, sign)
        except ZeroDivisionError:
            break
        z = solve(matrix, entries)
        if z and matrix.error(entries, z)*50 < G*W:
            yield [sign, lo, hi, name, z] if name else [lo, hi, z]
            return
    assert depth < 16, (sign, lo/G, hi/G)
    yield from cover(sign, lo, mid, modes, depth+1)
    yield from cover(sign, mid, hi, modes, depth+1)


def save(name, proofs):
    rows = [json.dumps(w, separators=(',', ':')) for w in proofs]
    (HERE/name).write_text('[\n'+',\n'.join(rows)+'\n]\n')


def search():
    p, t, ms = setup()

    def choices(mid, width):
        if width > G//14:
            return
        names = ['both', 'outer', 'old']
        if sign > 0 and mid < 40*G//100:
            names = ['outer', 'both']
        if sign < 0 and mid > 62*G//100:
            names = ['old', 'both']
        for name in names:
            yield name, ms[name]

    proofs = []
    for sign, lo, hi in [(1, -180, 800), (-1, -180, 490), (-1, 625, 800)]:
        proofs.extend(cover(sign, lo*G//1000, hi*G//1000, choices))
        print(sign, lo, hi, len(proofs), flush=True)
    save('phase.json', proofs)

    proofs = []
    for lo, hi, cot in tasks():
        matrix = Port(p, t, cot)
        proofs.extend(cover(-1, lo*G//1000, hi*G//1000,
                            lambda mid, width: [(None, matrix)]))
        print(cot, len(proofs), flush=True)
    save('port.json', proofs)
    for cls, name in [(Hinge, 'shut.json'), (Across, 'stack.json')]:
        matrix = cls(p, t)
        proofs = list(cover(-1, 490*G//1000, 625*G//1000, lambda mid, width: [(None, matrix)]))
        save(name, proofs)


if __name__ == '__main__':
    search()
