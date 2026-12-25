"""Optional SciPy search for the signed edge and nonnegative corner coefficients.

This proposes certificates only. Run check.py on any regenerated data.
"""
from pathlib import Path
from argparse import ArgumentParser
import json
import numpy as np
from scipy.optimize import linprog

here = Path(__file__).resolve().parent
D = 10**15


def search(outer):
    z = json.loads((here / ('family.json' if outer else 'disk4.json')).read_text())
    x = np.array(z['X'], float) / float(z['Q'])
    t = np.array(z['T'])
    a,b,c = x[t].transpose(1,0,2)
    normals = np.cross(b-a,c-a)
    incident = [[] for _ in x]
    link = [set() for _ in x]
    for h,(a,b,c) in enumerate(t.tolist()):
        for i,j,k in ((a,b,c),(b,c,a),(c,a,b)):
            link[i].update((j,k))
            incident[i].append(h)
    edges = [(a,b) for a in range(85) for b in sorted(link[a]) if a<b<85]
    eq = np.zeros((len(edges),255))
    signs = np.zeros((595,255))
    for r,(a,b) in enumerate(edges):
        for i,d in ((a,-1),(b,1)):
            eq[r,3*i:3*i+3] = d*(x[b]-x[a])
    for i in range(85):
        signs[7*i:7*i+7,3*i:3*i+3] = normals[incident[i]]
    h = signs.reshape(85,7,-1).sum(axis=1)

    def build(i,j,sign):
        objective = h[i].copy()
        if outer:
            objective.fill(0)
            objective[3*i:3*i+3] = sign*(x[j]-x[i])
        active = list(range(85))
        # Remove motions with a zero target before reserving positive slack
        # on every retained star. Missing columns are identically zero.
        while True:
            E = eq[[k for k,(a,b) in enumerate(edges) if a in active and b in active]]
            N = signs[[k for a in active for k in range(7*a,7*a+7)]]
            H = N.sum(0)
            bad = linprog(objective, -N, np.zeros(len(N)), np.vstack([E,H]),
                          np.r_[np.zeros(len(E)),1], bounds=(None,None))
            if not bad.success or bad.fun > 1e-5:
                break
            if bad.fun < -1e-7:
                return None
            keep = [k for k in active if h[k]@bad.x < 1e-6 or k in (i,0)]
            if keep == active:
                break
            active = keep
        target = 2 if outer else 9
        for eps in (1e-6,1e-7):
            z = linprog(objective-eps*H, -N, np.zeros(len(N)), np.vstack([E,h[0]]),
                        np.r_[np.zeros(len(E)),1], method='highs-ds', bounds=(None,None),
                        options={'dual_feasibility_tolerance':1e-9,
                                 'primal_feasibility_tolerance':1e-9})
            if not z.success or z.fun < target:
                continue
            beta = -z.ineqlin.marginals
            beta[:7] += z.fun-target
            coeff = [round(y*D) for y in np.r_[z.eqlin.marginals[:-1],beta]]
            if max(map(abs,coeff)) <= D*10**6 and beta.min() >= -1e-16:
                return ([i,sign] if outer else [9000000])+[active,round(eps*D),coeff]
        return None

    rows = {}
    for i in range(29,85):
        if i in z['slow']:
            continue
        if not outer:
            rows[i] = build(i,i,1)
            continue
        for j in sorted(link[i]):
            if j < 85 or j in rows:
                continue
            for sign in (1,-1):
                row = build(i,j,sign)
                if row:
                    rows[j] = row
                    break
    return rows


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path)
    folder = parser.parse_args().folder
    folder.mkdir(exist_ok=True,parents=True)
    for outer,name in enumerate(('duals.json','rays.json')):
        rows = search(outer)
        print(name,len(rows),'targets')
        (folder/name).write_text(json.dumps(rows,separators=(',',':')))
