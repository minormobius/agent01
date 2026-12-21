# Check a sheet from scratch, every pair against every pair, no spatial shortcuts:
#   is it the {3,7} disk of n layers, are all edges unit, does any edge pass through a triangle, how close do parts come.
import numpy as np, sys, json, collections
from disk import disk
from geom import pt_tri, seg_seg

def verify(path):
    m=json.load(open(path)); x=np.array(m['P'],float); T=np.array(m['T'])
    V=len(x); n=next(k for k in range(1,12) if disk(k)[0]==V)
    same={tuple(sorted(t)) for t in disk(n)[1]}=={tuple(sorted(map(int,t))) for t in T}
    E=np.array(sorted({tuple(sorted((int(t[i]),int(t[(i+1)%3])))) for t in T for i in range(3)}))
    deg=collections.Counter(T.ravel().tolist()); full=sum(1 for v in range(V) if deg[v]==7)
    lens=np.linalg.norm(x[E[:,0]]-x[E[:,1]],axis=1)
    a,b,c=x[T[:,0]],x[T[:,1]],x[T[:,2]]; nrm=np.cross(b-a,c-a); nn=(nrm*nrm).sum(1)
    cross=0; dmin=np.inf
    for ei in range(len(E)):                                   # one edge against every triangle
        p,q=x[E[ei,0]],x[E[ei,1]]
        ok=(T!=E[ei,0]).all(1)&(T!=E[ei,1]).all(1)
        sp=((p-a)*nrm).sum(1); sq=((q-a)*nrm).sum(1)
        cand=ok&(sp*sq<=0)&(sp!=sq)
        if cand.any():
            i=np.where(cand)[0]; u=sp[i]/(sp[i]-sq[i]); h=p+u[:,None]*(q-p)
            w0=(np.cross(c[i]-b[i],h-b[i])*nrm[i]).sum(1)/nn[i]; w1=(np.cross(a[i]-c[i],h-c[i])*nrm[i]).sum(1)/nn[i]; w2=(np.cross(b[i]-a[i],h-a[i])*nrm[i]).sum(1)/nn[i]
            cross+=int(((w0>=-1e-12)&(w1>=-1e-12)&(w2>=-1e-12)).sum())
        k=np.where((E[:,0]>E[ei,0])&(E[:,0]!=E[ei,1])&(E[:,1]!=E[ei,0])&(E[:,1]!=E[ei,1]))[0]   # one edge against every later edge
        if len(k):
            P1=np.broadcast_to(p,(len(k),3)); Q1=np.broadcast_to(q,(len(k),3)); s,t=seg_seg(P1,Q1,x[E[k,0]],x[E[k,1]])
            d=np.linalg.norm(P1+s[:,None]*(Q1-P1)-(x[E[k,0]]+t[:,None]*(x[E[k,1]]-x[E[k,0]])),axis=1); dmin=min(dmin,d.min())
    for v in range(V):                                         # one corner against every triangle
        k=np.where((T!=v).all(1))[0]; P=np.broadcast_to(x[v],(len(k),3)); w=pt_tri(P,a[k],b[k],c[k])
        d=np.linalg.norm(P-(w[:,[0]]*a[k]+w[:,[1]]*b[k]+w[:,[2]]*c[k]),axis=1); dmin=min(dmin,d.min())
    r=np.linalg.norm(x-x.mean(0),axis=1).max()
    print(f'{path}: {n} layers, the abstract sheet matches: {same}; {len(T)} triangles, {V} corners ({full} full), {len(E)} edges, euler {V-len(E)+len(T)}; worst edge error {np.abs(lens-1).max():.1e}; edges through triangles: {cross}; closest approach of parts that share no corner: {dmin:.5f}; fits in a ball of radius {r:.2f}',flush=True)

if __name__=='__main__':
    for p in sys.argv[1:]: verify(p)
