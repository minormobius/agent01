# Try saved rules of still_fit.py on a real disk with a real one-sided motion: every full corner, every cap (Codex's exact list: k = 1 and k = 1/a_j, at most eight).
#   python3 still_test.py <disk.json> <rule.npz>...      disk: integer X, V, W over Q and triangles T (Codex's Paper 14, disk5.json); motions U = V + q W
import sys,json,numpy as np
D=sys.argv[1]; R=sys.argv[2:]; sys.argv=['still_fit.py','0.1','0','1','1','grow','cap']
from still_fit import basis,LAST,ZW,h
def ring(T,o):
    nx={}
    for t in T:
        if o in t: i=t.index(o); nx[t[(i+1)%3]]=t[(i+2)%3]
    a=min(nx); r=[a]
    while nx.get(r[-1]) not in (None,a): r.append(nx[r[-1]])
    return r if len(r)==7 and nx.get(r[-1])==a else None
def columns(X,U,o,r,s,free=None,c=None):
    """the rule's columns at corner o, one row per cap; U in units of |U_o|"""
    import still_fit; still_fit.s=s if c is None else 0.
    b=X[r]-X[o]; k=np.linalg.norm(U[o]); u=U[o]/k; V=U[r]/k; N=np.cross(b,np.roll(b,-1,0))/h; Np=np.roll(N,1,0); th=np.arctan2((np.cross(Np,N)*b).sum(1),(Np*N).sum(1)); g=np.linalg.norm(V,axis=1)
    t=np.where(g<1,(b*V).sum(1),(b*u).sum(1)); LAST[:]=[b[None],u[None],V[None]]; w=np.minimum(1,g)**s if free is None else np.minimum(1,g)**free; out=[]
    if c is not None:                                                   # a rule for all powers up to s: the worst weight for each neighbour
        B=lambda x:np.repeat(x[None],7,0); LAST[:]=[B(b),B(u),B(V)]; ZW[0]=np.eye(7); F=np.column_stack([basis(B(th),B(t),B(np.maximum(g,1e-300))),np.ones(7)]); f=np.where(F@c>0,w,1.)@F; f[-1]+=np.sqrt(5)-7; out=[f]
    else:
     for c in sorted({1.}|{1/x for x in w if 0<x<1}): z=np.minimum(1,c*w); ZW[0]=z[None]; out.append(np.r_[basis(th[None],t[None],np.maximum(g,1e-300)[None])[0],np.sqrt(5)-(1-z).sum()])
    return np.array(out),((N*u).sum(1).min()>0 and (N*V).sum(1).min()>0 and (Np*V).sum(1).min()>0),g
if __name__=='__main__':
    d=json.load(open(D)); Q=d['Q']; f=lambda A:np.array([[x/Q for x in p] for p in A]); X,V,W,T=f(d['X']),f(d['V']),f(d['W']),d['T']; V[d['slow']]=0; rr={o:ring(T,o) for o in range(len(X))}; full=[o for o in rr if rr[o]]; print(len(full),'full corners; edge error %.1e'%max(abs(np.linalg.norm(X[a]-X[b])-1) for t in T for a,b in zip(t,t[1:]+t[:1])))
    for fn in R:
        k=np.load(fn); c=k['c']; s=float(fn.split('still_')[-1].split('_')[0]); allp=int(fn.split('_')[-2])>=4
        for free in ([None] if s or allp else [.02,.1,.3]):
            res=[]; bad=0
            for q in (1e-6,1e-7,1e-8,1e-9,1e-10):
                U=V+q*W
                for o in full:
                    F,ok,g=columns(X,U,o,rr[o],s,free,c if allp else None); bad+=not ok; v=F[:,:len(c)]@c; res.append((v.min(),q,o,int(v.argmin()),np.round(np.log10(g),1).tolist()))
            res.sort(key=lambda r:r[0]); v=np.array([r[0] for r in res]); print(fn.split('/')[-1],'weights' if free else '',free or '','signs failing',bad,'| least %.4f'%v[0],'negative %d of %d'%((v<0).sum(),len(v)),'worst: q=%g corner %d cap row %d log10 speeds %s'%res[0][1:])
