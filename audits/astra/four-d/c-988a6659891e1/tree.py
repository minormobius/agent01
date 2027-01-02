"""Construct the 128 words twice. Cache only exact, identical path prefixes."""
import sys
from pathlib import Path
from fractions import Fraction as F
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-764652208a8ef'))
import steps as model
from stacks import *

correction={'L':'1.089458742 -.017727504 .01 -4.198575965 0 .210150507 -1.329606832 -.01 -3.096304701 0 .246142465 1.012000668',
            'T':'.262248506 -.040144549 .01 -2.203193728 0 .049143954 -.824279848 -.01 -1.717582047 0 .146914641 .465485688'}


def exact(x,places):
    # A unique nearest grid point across the entire Arb enclosure.
    z=x*10**places
    i=int((z.mid()+one/2).floor().unique_fmpz())
    assert abs(z-i)<one/2
    return F(i,10**places)


def toarb(x):
    return arb(str(x))


def coeff(word,paired):
    early=word[:3].replace('0','E').replace('1','S')
    if paired:
        early=early.replace('ES','PQ')
    letters=early+word[3:].replace('0','L').replace('1','T')
    t=F(5)
    for i,k in enumerate(letters):
        if i<3:
            x,y=seedsteps[k]
        else:
            a,b=systems[k]
            x=[round(r+s*t,14) for r,s in zip(a,b,strict=True)]
            y=add(x,delta[k])
            t=round((t+x[11])/x[10],14)
            assert F('4.8')<t<F('5.35')
        low,high,dy=falls[k]
        e=eps[i]
        yield k,add(mul(1-e,x),mul(e,y)),(1-e)*F(low)+e*high,dy


def node(data,lam,bv,yv,i):
    x=disk(tuple(map(toarb,data)),sine,toarb(bv),toarb(yv),toarb(lift),toarb(eta),
           toarb(eps[i]),toarb(lam),rot,False)
    assert all(norm2(sub(x[k],target[k]))<toarb(eta)**2 for k in names)
    z={k:tuple(map(old.rounded,p)) for k,p in x.items()}
    old.within(x,z)
    return x,[[z[v] for v in f] for f in faces],centroid(x)


def exhaustive(paired):
    cache={}
    hits=misses=checks=visits=0
    minimum=old.grid
    rootdata=mul(start/(seedsteps['E'][1][10]-1),seedsteps['E'][1])
    initial=(*rootdata[:11],eps[0]*start/10000)
    for bits in product('01',repeat=7):
        word=''.join(bits)
        paths=[('',initial,start,F(0),eta*lift)]
        for letter,step,db,dy in coeff(word,paired):
            stem,w,lam,b,y=paths[-1]
            assert w[10]-w[9]==lam
            paths.append((stem+letter,add(w,mul(lam,step)),lam*step[10],b-db*lam*eta,y-dy*lam*eta))
        ancestors=[]
        for level,(stem,*params) in enumerate(paths):
            # For tree mode the key contains exactly the bits known so far.
            key=stem if paired else word[:level]
            if key not in cache:
                this=node(*params,level)
                x,coords,height=this
                got=0
                if level:
                    assert ancestors[-1][2]>height
                for i,(a,previous,_) in enumerate(ancestors):
                    for p,q in product(previous,coords):
                        minimum=min(minimum,old.away(p,q,old.grid//10**57))
                    assert pierces(x,a) is None
                    hit=pierces(a,x)
                    assert bool(hit)==(i==level-1 and bits[i]=='0')
                    got+=int(bool(hit))
                cache[key]=(params,this,got)
            else:
                before,this,got=cache[key]
                assert before==params
                if not paired:
                    ancestors.append(this)
                    continue
            hits+=got
            misses+=2*level-got
            checks+=289*level
            visits+=1
            ancestors.append(this)
    assert minimum>old.grid//10**57
    assert (visits,hits,misses,checks)==((1024,448,6720,1035776) if paired else (255,127,2949,444482))
    print('paired' if paired else 'tree','128 words, disks',visits,'distinct prefixes',len(cache),
          'hits',hits,'plane misses',misses,'internal',136*visits,'cross',checks,'gap >=',minimum,'* 1e-96')


if __name__=='__main__':
    systems={k:[[exact(x,16) for x in column] for column in model.basis[k]] for k in 'LT'}
    delta={k:tuple(map(F,v.split())) for k,v in correction.items()}
    seedsteps={k:[[exact(z,16) for z in table[k]] for table in (rounded,end)] for k in 'ESPQ'}
    eps=[F(1,25)*max(F(1,8),F(3,2)**(i-7)) for i in range(8)]
    eta=F(1,10**20)
    start=eta*F('2e-11')
    sine=toarb(eta*F('85.802726195994')+start)
    lift=F('.8544339987731782')*(1-eps[0])+F('.83')*eps[0]
    target=template(sine)
    rot=mul(toarb(eta),seed(Path(sys.argv[1])/'unit334.py',False))
    exhaustive(False)
    exhaustive(True)
