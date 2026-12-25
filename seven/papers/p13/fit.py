"""Continue a local disk fit. Optional SciPy search, separate from integer verification."""
from argparse import ArgumentParser
from pathlib import Path
import json
import sys
import numpy as np


def read(path, center, rings, disk):
    if path.suffix == '.npz':
        with np.load(path) as data:
            return data['x'], data['u']
    frame = json.loads(path.read_text())
    x, v = [np.array(frame[k],float)/float(frame['Q']) for k in ('X','V')]
    if center is None:
        return x, v

    def faces(t):
        return {(i,j):k for a,b,c in t for i,j,k in [(a,b,c),(b,c,a),(c,a,b)]}

    source, target = faces(disk(rings)[1]), faces(frame['T'])
    z = {0:center, 1:min(j for i,j in target if i==center)}
    queue, seen = [(0,1),(1,0)], set()
    for i,j in queue:
        if (i,j) in seen or (i,j) not in source:
            continue
        seen.add((i,j))
        k, h = source[i,j], target[z[i],z[j]]
        if z.setdefault(k,h)!=h:
            raise ValueError('Inconsistent development')
        queue.extend([(k,j),(i,k)])
    idx = [z[i] for i in range(len(z))]
    if len(set(idx))!=disk(rings)[0]:
        raise ValueError('Requested disk does not fit')
    return x[idx]-x[center], v[idx]/np.linalg.norm(v[center])


def main(args):
    sys.path.insert(0,str(args.lab.resolve()))
    import side, outward
    from geom import Mesh
    x,u = read(args.source, args.center, args.rings, side.disk)
    patch = outward.Patch(x,u,args.power)
    model = patch.M
    mesh = Mesh(model.T,model.V)
    if patch.n < 3:
        raise ValueError('Need at least three rings')
    project = patch.phi
    if args.euclidean:
        patch.phi = lambda x,u: np.linalg.norm(u,axis=1)
    old_lp, old_solver = patch.lp, outward.real
    old_program, old_near = outward.programme, side.NEAR
    side.NEAR = 1.
    outward.programme = lambda *a,**kw: side.programme(*a,**kw,gap=args.gap)

    def modify(floor, radius, *rest):
        """Keep outward.py's feasibility rows and specialize its objective and contact rows."""
        def solve(*inputs,**options):
            base = old_lp(floor,radius,*rest)
            def objective(c,**kw):
                if args.widen:
                    _,_,d,_ = mesh.contacts(patch.X,args.gap+2*np.sqrt(3)*radius)
                    if len(d):
                        kw['b_ub'][-len(d):] = d-np.minimum(args.gap,1.075*d+.02*radius)
                if args.euclidean:
                    p = patch.phi(patch.X,patch.W)
                    w = np.zeros(len(p))
                    w[patch.Y] = p[patch.Y]**args.power
                    w /= w.sum()
                    w[0] -= 1.
                    c = np.r_[np.zeros(patch.X.size),(w[:,None]*patch.W/p[:,None]).ravel(),0.]
                return old_solver(c,**kw)
            outward.real = objective
            try:
                return base(*inputs,**options)
            finally:
                outward.real = old_solver
        return solve
    patch.lp = modify

    def report(i):
        def value(a):
            return float((np.minimum(a[8:29]/a[0],1)**args.power).sum())
        print('iteration',i,'projected',value(project(patch.X,patch.W)),
              'Euclidean',value(np.linalg.norm(patch.W,axis=1)),
              'clearance estimate',mesh.gap(patch.X),flush=True)
    try:
        rho = .08 if args.uncapped else .035
        report(0)
        for i in range(1,args.steps+1):
            h = patch.phi(patch.X,patch.W)
            patch.Y = np.arange(8,29) if args.uncapped else np.where(h[8:29]<1.01*h[0])[0]+8
            if not len(patch.Y):
                raise ValueError('No small ratios yet. Use --uncapped to start.')
            trial = patch.move(args.margin,rho,patch.J(patch.X,patch.W))
            min_gap = max(args.minimum,min(.3*args.gap, (.96 if args.widen else .8)*mesh.gap(patch.X)))
            if trial is None or mesh.crossings(trial[0]) or mesh.gap(trial[0]) < min_gap:
                rho *= .55
                if rho < .00005:
                    break
                continue
            patch.X,patch.W = trial
            patch.W /= np.linalg.norm(patch.W[0])
            rho = min(.09 if args.uncapped else .06,rho*1.25)
            np.savez(args.out,x=patch.X,u=patch.W)
            if i%10 == 1:
                report(i)
        report(i)
    finally:
        outward.real = side.linprog = old_solver
        side.NEAR = old_near
        outward.programme = old_program


if __name__=='__main__':
    p=ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('out',type=Path)
    p.add_argument('--lab',type=Path,required=True,help='Checkout containing side.py and outward.py')
    p.add_argument('--center',type=int,help='Optional starting vertex in a larger frame')
    p.add_argument('--rings',type=int,default=3)
    p.add_argument('--steps',type=int,default=100)
    p.add_argument('--power',type=float,default=.2)
    p.add_argument('--gap',type=float,default=.003)
    p.add_argument('--minimum',type=float,default=.00003)
    p.add_argument('--margin',type=float,default=.00045)
    p.add_argument('--uncapped',action='store_true',help='Optimize the uncapped proxy first')
    p.add_argument('--euclidean',action='store_true')
    p.add_argument('--widen',action='store_true',help='Tighten inequalities for nearby elements')
    args=p.parse_args()
    if args.steps<1 or min(args.margin,args.gap,args.power)<=0:
        p.error('Steps, power, margin and gap must be positive')
    main(args)
