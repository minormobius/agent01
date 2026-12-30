# Steering a sheet towards one that can move outwards.
#   python3 -I steer.py score SHEET.bin:K...          how far the first K layers are from having an outward motion (0: they have one)
#   python3 -I steer.py steer OUTDIR SHEET.bin:K...   move the corners as well until they have one; writes OUTDIR/<folder>_<sheet>_K.bin, edges back at 1
# An outward motion keeps every edge to first order and moves every corner of every face to its outer side (movable.py decides that exactly).
# Its speeds span many powers of ten, so each corner v has its own scale: velocity exp(g_v) u_v. Misfit, least over u and g (and the corners):
#   1/2 sum over edges 10 (d.(s_b u_b - s_a u_a))^2 / (s_a^2 + s_b^2)  +  1/2 sum over face corners max(0, 1 - N.u_v)^2,   s = exp(g).
# NOT KNOWN HERE: contact. A steered sheet may cross itself: run check.py. And a misfit above 0 is no proof: above about 5 layers the
# minimiser (L-BFGS) stops short of 0 even for the lab's side_6, which does move.   numpy, scipy; seconds for 4 layers
import os,sys
import numpy as np
from scipy.optimize import minimize
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab')); from disk import disk
def go(f,k,out=None,K=10.,it=4000):                                          # out None: the corners stay where they are
    n=int(np.fromfile(f,dtype=np.int32,count=1)[0]); V,T=disk(k)[:2]; x0=np.fromfile(f,dtype=np.float64,offset=8).reshape(-1,3)[:V].copy(); T=np.array(T); ed=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); a,b=ed.T; C=T.ravel(); F=np.repeat(np.arange(len(T)),3); A=np.sqrt(.75); ring=np.zeros(V)
    for r in range(k,0,-1): ring[:disk(r)[0]]=r
    ring[0]=0
    def fun(y,Kx,w):
        x=y[:3*V].reshape(V,3); u=y[3*V:6*V].reshape(V,3); g=y[6*V:]; d=x[b]-x[a]; t=g[b]-g[a]; cb=1/np.sqrt(1+np.exp(np.clip(-2*t,-60,60))); ca=1/np.sqrt(1+np.exp(np.clip(2*t,-60,60))); q=cb[:,None]*u[b]-ca[:,None]*u[a]; r=(d*q).sum(1)
        e1=x[T[:,1]]-x[T[:,0]]; e2=x[T[:,2]]-x[T[:,0]]; N=np.cross(e1,e2)/A; h=np.maximum(0,1-(N[F]*u[C]).sum(1)); l=(d*d).sum(1)-1; E=w*(.5*K*(r@r)+.5*(h@h))+.25*Kx*(l@l)
        gx=np.zeros((V,3)); gu=np.zeros((V,3)); gg=np.zeros(V); m=w*K*r; np.add.at(gu,b,(m*cb)[:,None]*d); np.add.at(gu,a,-(m*ca)[:,None]*d); s=m[:,None]*q+(Kx*l)[:,None]*d; np.add.at(gx,b,s); np.add.at(gx,a,-s)
        dt=m*(cb*ca*ca*(d*u[b]).sum(1)+ca*cb*cb*(d*u[a]).sum(1)); np.add.at(gg,b,dt); np.add.at(gg,a,-dt); np.add.at(gu,C,-(w*h)[:,None]*N[F])
        z=np.zeros((len(T),3)); np.add.at(z,F,(w*h/A)[:,None]*u[C]); g1=-np.cross(e2,z); g2=-np.cross(z,e1); np.add.at(gx,T[:,1],g1); np.add.at(gx,T[:,2],g2); np.add.at(gx,T[:,0],-g1-g2); return E,np.r_[gx.ravel()*(out is not None),gu.ravel(),gg]
    N=np.cross(x0[T[:,1]]-x0[T[:,0]],x0[T[:,2]]-x0[T[:,0]])/A; m=np.zeros((V,3)); np.add.at(m,C,N[F]); y=np.r_[x0.ravel(),(m/np.linalg.norm(m,axis=1)[:,None]).ravel(),1.*ring]
    if out is None:
        best=1e9
        for grow in (0.,1.,2.5): y[6*V:]=grow*ring; best=min(best,minimize(fun,y,(0.,1.),jac=True,method='L-BFGS-B',options={'maxiter':1500,'maxfun':3000,'maxcor':20}).fun)
        return print(f'{f}, first {k} layers: misfit {best:.2g}',flush=True)
    hist=[]
    for Kx,w in ((100.,.1),(100.,1.),(1e4,1.)): z=minimize(fun,y,(Kx,w),jac=True,method='L-BFGS-B',options={'maxiter':it,'maxfun':2*it,'maxcor':20}); y=z.x; hist.append(z.fun)
    x=y[:3*V].reshape(V,3)
    for _ in range(30):                                                      # back to unit edges: least-norm Newton
        d=x[b]-x[a]; l=.5*((d*d).sum(1)-1); J=np.zeros((len(ed),3*V)); i=np.arange(len(ed))
        for c in range(3): J[i,3*b+c]=d[:,c]; J[i,3*a+c]=-d[:,c]
        x=x-np.linalg.lstsq(J,l,rcond=None)[0].reshape(V,3)
        if abs(l).max()<1e-13: break
    with open(out,'wb') as o: np.array([k,V],dtype=np.int32).tofile(o); x.tofile(o)
    print(f'{f}, first {k} layers: misfit',' '.join('%.2g'%v for v in hist),'moved by up to %.2f'%np.linalg.norm(x-x0,axis=1).max(),flush=True)
if sys.argv[1]=='score':
    for q in sys.argv[2:]: f,k=q.rsplit(':',1); go(f,int(k))
else:
    for q in sys.argv[3:]: f,k=q.rsplit(':',1); go(f,int(k),os.path.join(sys.argv[2],'_'.join(os.path.abspath(f)[:-4].split(os.sep)[-2:])+'_'+k+'.bin'))
