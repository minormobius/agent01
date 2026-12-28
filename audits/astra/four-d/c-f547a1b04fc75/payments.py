"""From seven/lab/forever/pay at the cited revision. Python 3.12 + NumPy.
Reuse the owner's geometry, admissibility filter and row values. Reassemble
each transfer from payer indices for both capped and raw masses.
"""
from pathlib import Path
import sys
from fractions import Fraction as F
sys.path.insert(0,str(Path.cwd()))
sys.argv=['local.py','1','0','2','1']
from local import np, PAY, ALL, params, local, lift, nr

def example(n):
    # Consecutive gaps of {0} union {16^-i : i>=0}.
    # u_i = 15*16^-i (i starts at 1),  T=u_n.
    # Fix a discount center at zero and eta=log(2). On [0,1] discounts
    # are >=1/2, so the saturated subtotal is at least n/2.
    # Numbers printed here are before the spatial discount.
    W=F(n)+1
    raw_norm=1-F(1,2**n)
    print('n',n,'W',W,'saturated share',float(F(n)/W),
          'raw share above cutoff',float(raw_norm),
          'largest scaled exception',2**(n-1))
    assert sum(F(1,2**i) for i in range(1,n+1))==raw_norm
for n in (4,16,64): example(n)

def compare(X):
    score,old,balance,speed=local(X)
    keep=score<1000
    b=balance[keep]
    a=speed[keep]**.25
    # Each row is [sample,turn,spine site], in units of the spine mass.
    center=a[:,:,:3]
    raw=b[:,:,:3].copy()
    safe=raw.copy()
    for v,exits in PAY.items():
        for i,dt in exits:
            for turn in (0,1):
                q=(turn-dt)%2
                B=b[:,q,v]/len(exits)
                ratio=a[:,q,v]/center[:,turn,i]
                raw[:,turn,i]+=ratio*B
                safe[:,turn,i]+=np.minimum(1,ratio)*B
    # Only a lower envelope for rows with nonnegative donor balances.
    if not keep.any():return
    assert np.max(abs(raw-old[keep]))<1e-10
    assert np.max(abs(((raw*center).sum((1,2))-(a[:,:,:9]*b).sum((1,2)))/
                      center.sum((1,2))))<1e-10
    ok=np.all(b[:,:,3:]>=0,axis=(1,2))
    return len(b),ok.sum(),raw[ok].min(initial=np.inf),safe[ok].min(initial=np.inf)

def report(label,results):
    a,b,c,d=zip(*(v for v in results if v is not None))
    print(label,'admissible',sum(a),'nonnegative ring',sum(b),
          'raw min %.8f safe min %.8f'%(min(c),min(d)))
x=np.array([lift(p) for p in map(params,ALL) if p is not None])
report('seeds',[compare(x)])
rng=np.random.default_rng(271828)
def around():
    for _ in range(60):
        z=x[rng.integers(len(x),size=512)].copy()
        z[:,:-nr]+=rng.normal(size=z[:,:-nr].shape)*np.exp(rng.uniform(-8,-1,(len(z),1)))
        yield compare(z)
report('30720 perturbations',around())
