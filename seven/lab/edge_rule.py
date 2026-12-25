# A four-term rule for whole corners, written out on its own (it shares no formula code with still_fit.py), and a separate attack on it.
#   At a corner with velocity U (|U| = 1), for each of the seven edges: th signed fold, t = (unit edge).U, g the other end's speed, r = log g,
#     K = 1 - c1 th sign(t) (|t|/sqrt g)^(19/12) + tanh(r/2) (c2 + c3 |th|) - c4 tanh(3r)
#   Claim to test: sqrt5 - 7 + sum over the edges of min(K, min(1,g)^s K) > 0 for s = 0.33 and folds up to pi. That covers every power up to 0.33 and every cap at once (OUTWARD.md).
#   All but the 1 in K changes sign from end to end of the edge; the 1 and sqrt5 - 7 are the growth of the graph.
#   python3 edge_rule.py attack <seconds> <seed>  |  disk <disk5.json>
import sys,json,time,numpy as np
C=(2.627,1.421,.174,.477); S=.33;         # broken: this attack finds -0.27 and -0.08 where a fold is almost shut beside very fast neighbours
H=np.sqrt(3)/2
def value(b,u,V,still=(),c=C,s=S):
    """b (7,3) unit edges in turn, u unit velocity, V (7,3) the neighbours' velocities; `still` neighbours have weight anywhere in [0,1]"""
    tot=np.sqrt(5)-7
    for j in range(7):
        n1=np.cross(b[j-1],b[j]); n2=np.cross(b[j],b[(j+1)%7]); th=np.arctan2(np.dot(np.cross(n1,n2),b[j]),np.dot(n1,n2)); g=np.linalg.norm(V[j]); t=np.dot(b[j],V[j]) if g<1 else np.dot(b[j],u); r=np.log(max(g,1e-290))
        K=1-c[0]*th*np.sign(t)*(abs(t)*np.exp(-r/2))**(19/12)+np.tanh(r/2)*(c[1]+c[2]*abs(th))-c[3]*np.tanh(3*r); a=0. if j in still else min(1,g)**s; tot+=min(K,a*K)
    return tot
def turns(b,u):
    p=b-np.outer(b@u,u); q=np.roll(p,-1,0); return np.arctan2(np.cross(p,q)@u,(p*q).sum(1)).sum()/(2*np.pi)
def attack(sec,seed):
    from scipy.optimize import minimize
    sys.argv=['still_fit.py',str(S),'0','1','1','grow','all']; import still_fit as f; f.rng=np.random.default_rng(seed); gen=f.rand(); best=[]; t0=time.time(); n=0; c0=np.zeros(127); ND=np.roll(np.arange(7),-1)
    def un(x): return x[:21].reshape(7,3),x[21:24],x[24:].reshape(7,3)
    while time.time()-t0<sec:
        q,V,St,zs,_=f.start(gen,c0)[0]                                   # only the starting corner comes from there
        b=f.rays(q[None,:4],q[4:5])[1][0]; w=np.maximum(np.linalg.norm(V,axis=1),1e-3); fr=[j for j in range(7) if j not in St]; X0=np.r_[b.ravel(),q[5:],np.where(np.isin(np.arange(7),St)[:,None],0,V/w[:,None]).ravel()]
        def eq(x):
            b,u,Y=un(x); V=Y*w[:,None]; e=b[ND]-b; m=np.maximum(np.maximum(w,w[ND]),1); return np.r_[(b*b).sum(1)-1,(b*b[ND]).sum(1)-.5,u@u-1,((b*V).sum(1)-b@u)/np.maximum(w,1),(e*(V[ND]-V)).sum(1)/m,Y[St].ravel()]
        def iq(x): b,u,Y=un(x); N=np.cross(b,b[ND]); Np=np.roll(N,1,0); return np.r_[N@u,(N*Y).sum(1)[fr],(Np*Y).sum(1)[fr],[f.FOLD**2-np.arctan2(np.cross(Np[j],N[j])@b[j],Np[j]@N[j])**2 for j in range(7)]]
        z=minimize(lambda x:value(un(x)[0],un(x)[1],un(x)[2]*w[:,None],St),X0,method='SLSQP',constraints=[dict(type='eq',fun=eq),dict(type='ineq',fun=iq)],options=dict(maxiter=60,ftol=1e-7)); x=z.x; b,u,Y=un(x); n+=1
        if np.abs(eq(x)).max()<1e-6 and iq(x).min()>-1e-6 and abs(turns(b,u)-1)<1e-4 and np.linalg.norm(b-np.outer(b@u,u),axis=1).min()>1e-5: best.append((value(b,u,Y*w[:,None],St),len(St),np.round(np.log10(np.linalg.norm(Y*w[:,None],axis=1)+1e-14),1).tolist()))
    best.sort(key=lambda r:r[0]); print('descents',n,'valid ends',len(best),'negative',sum(r[0]<0 for r in best)); [print('  %.4f still %d log10 speeds %s'%r) for r in best[:4]]
def disk(fn):
    from still_test import ring
    d=json.load(open(fn)); Q=d['Q']; f=lambda A:np.array([[x/Q for x in p] for p in A]); X,V,W,T=f(d['X']),f(d['V']),f(d['W']),d['T']; V[d['slow']]=0; out=[]
    for q in (1e-6,1e-7,1e-8,1e-9,1e-10):
        U=V+q*W
        for o in range(len(X)):
            r=ring(T,o)
            if r: k=np.linalg.norm(U[o]); out.append((value(X[r]-X[o],U[o]/k,U[r]/k),q,o))
    out.sort(); print('disk corners tried',len(out),'least %.4f (q=%g, corner %d)'%out[0],'negative',sum(v[0]<0 for v in out))
if __name__=='__main__':
    if sys.argv[1]=='attack': attack(float(sys.argv[2]),int(sys.argv[3]))
    else: fn=sys.argv[2]; sys.argv=['x','0','0']; disk(fn)
