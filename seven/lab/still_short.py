# How short can a power-free rule be? Takes the hard corners kept by still_fit.py ... all, keeps for each corner the seven neighbours' columns apart, and solves for a rule with few terms:
# least weighted sum of |coefficients| with growth coefficient 1 and value >= m at every corner; the weights are then set to 1/(|c|+e) and it is solved again.
#   python3 still_short.py <s> <margin> <out.npz> <files.npz>...
import sys,time,numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
TOP=float(sys.argv[1]); M=float(sys.argv[2]); OUT=sys.argv[3]; FN=sys.argv[4:]; sys.argv=['still_fit.py',str(TOP),'0','1','1','grow','all']
import still_fit as f
def split(q,V,S):
    """(7 x 127 columns, least weights)"""
    b=f.rays(q[None,:4],q[4:5])[1]; th,t=f.star(q[None,:4],q[4:5],q[None,5:])[1:]; g=np.linalg.norm(V,axis=1); t=t.copy(); a=np.minimum(1,g)**TOP
    for j in range(7):
        if S>>j&1: t[0,j]=V[j]@b[0][j]; a[j]=0
    B=lambda x:np.repeat(x,7,0); f.LAST[:]=[B(b),B(q[None,5:]),B(V[None])]; f.ZW[0]=np.eye(7); return np.column_stack([f.basis(B(th),B(t),B(g[None])),np.ones(7)]),a
def solve(B,A,cols,w,m,cap=60.):
    """c on `cols` (growth fixed at 1): minimise sum w|c| with sum_j min(x_j, a_j x_j) >= m + 7 - sqrt5, x = B c"""
    n=len(B); k=len(cols); X=B[:,:,cols].reshape(-1,k); a=A.reshape(-1); I=sp.identity(7*n,format='csr'); XS=sp.csr_matrix(X)
    G=sp.vstack([sp.hstack([-XS,XS,I]),sp.hstack([-sp.diags(a)@XS,sp.diags(a)@XS,I]),sp.hstack([sp.csr_matrix((n,2*k)),-sp.kron(sp.identity(n),np.ones((1,7)))])],format='csr'); h=np.r_[np.ones(7*n),a,np.full(n,-(m+7-np.sqrt(5)))]
    z=linprog(np.r_[w,w,np.zeros(7*n)],A_ub=G,b_ub=h,bounds=[(0,cap)]*(2*k)+[(None,None)]*(7*n),method='highs'); return None if z.status else z.x[:k]-z.x[k:2*k]
def value(B,A,c): x=B@np.r_[c,1.]; return np.minimum(x,A*x).sum(1)+np.sqrt(5)-7
if __name__=='__main__':
    P=[]; 
    for fn in FN: k=np.load(fn); P+=[split(q,V,int(S)) for q,V,S in zip(k['q'],k['V'],k['S'])]
    B=np.array([p[0] for p in P]); A=np.array([p[1] for p in P]); rng=np.random.default_rng(1); N=126; w=np.ones(N); act=rng.permutation(len(B))[:250]; cols=np.arange(N); t0=time.time(); print(len(B),'corners')
    for rd in range(9):
        for it in range(14):
            c_=solve(B[act],A[act],cols,w[cols],M)
            if c_ is None: print('no rule'); sys.exit()
            c=np.zeros(N); c[cols]=c_; v=value(B,A,c); bad=np.flatnonzero(v<M-1e-6)
            if not len(bad): break
            act=np.union1d(act,bad[np.argsort(v[bad])[:120]])
        nz=np.flatnonzero(np.abs(c)>1e-6); print('round %d: %d terms, sum |c| %.2f, least %.4f, %d active corners (%.0fs)'%(rd,len(nz),np.abs(c).sum(),v.min(),len(act),time.time()-t0),flush=True); w=1/(np.abs(c)+.02); cols=nz; np.savez(OUT,c=np.r_[c,1.])
        if time.time()-t0>200: break
    print([(int(i),round(float(c[i]),3)) for i in nz])
