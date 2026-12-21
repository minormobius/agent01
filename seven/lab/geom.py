# Distances between the parts of a triangle mesh, and the test for a real crossing.
import numpy as np
from scipy.spatial import cKDTree

def pt_tri(p,a,b,c):
    """closest point of triangle abc to p, as weights on a,b,c (rows)"""
    ab=b-a; ac=c-a; ap=p-a; bp=p-b; cp=p-c
    dot=lambda u,v:(u*v).sum(1)
    d1=dot(ab,ap); d2=dot(ac,ap); d3=dot(ab,bp); d4=dot(ac,bp); d5=dot(ab,cp); d6=dot(ac,cp)
    vc=d1*d4-d3*d2; vb=d5*d2-d1*d6; va=d3*d6-d5*d4
    with np.errstate(divide='ignore',invalid='ignore'):
        den=va+vb+vc; v=vb/den; w=vc/den
        W=np.stack([1-v-w,v,w],1)
        z=np.zeros_like(v); o=np.ones_like(v)
        m=(va<=0)&((d4-d3)>=0)&((d5-d6)>=0); t=(d4-d3)/((d4-d3)+(d5-d6)); W[m]=np.stack([z,1-t,t],1)[m]
        m=(vb<=0)&(d2>=0)&(d6<=0); t=d2/(d2-d6); W[m]=np.stack([1-t,z,t],1)[m]
        m=(vc<=0)&(d1>=0)&(d3<=0); t=d1/(d1-d3); W[m]=np.stack([1-t,t,z],1)[m]
    m=(d6>=0)&(d5<=d6); W[m]=[0,0,1]
    m=(d3>=0)&(d4<=d3); W[m]=[0,1,0]
    m=(d1<=0)&(d2<=0); W[m]=[1,0,0]
    return W

def seg_seg(p1,q1,p2,q2):
    """closest points of two segments: parameters s,t"""
    dot=lambda u,v:(u*v).sum(1)
    d1=q1-p1; d2=q2-p2; r=p1-p2
    a=dot(d1,d1); e=dot(d2,d2); f=dot(d2,r); c=dot(d1,r); b=dot(d1,d2); den=a*e-b*b
    with np.errstate(divide='ignore',invalid='ignore'):
        s=np.where(den>1e-14*a*e, np.clip((b*f-c*e)/den,0,1), 0.0)
        t=(b*s+f)/e
        lo=t<0; hi=t>1
        s=np.where(lo,np.clip(-c/a,0,1),s); s=np.where(hi,np.clip((b-c)/a,0,1),s)
        t=np.clip(t,0,1)
    return s,t

class Mesh:
    def __init__(self,tris,V):
        self.T=np.array(tris); self.V=V
        E=sorted({tuple(sorted((t[i],t[(i+1)%3]))) for t in tris for i in range(3)}); self.E=np.array(E)
    def lengths(self,x): return np.linalg.norm(x[self.E[:,0]]-x[self.E[:,1]],axis=1)
    def contacts(self,x,reach):
        """every corner-triangle and edge-edge pair of parts that share no corner and lie within reach:
        rows (4 corner indices, 4 weights) with distance = |sum w_k x_k|"""
        T=self.T; E=self.E
        cen=x[T].mean(1); tree=cKDTree(cen)
        I=[];W=[]
        pr=tree.query_ball_point(x,reach+0.5774)
        vi=np.repeat(np.arange(self.V),[len(p) for p in pr]); ti=np.fromiter((j for p in pr for j in p),int,len(vi))
        keep=(T[ti]!=vi[:,None]).all(1); vi=vi[keep]; ti=ti[keep]
        w=pt_tri(x[vi],x[T[ti,0]],x[T[ti,1]],x[T[ti,2]])
        I.append(np.column_stack([vi,T[ti]])); W.append(np.column_stack([np.ones(len(vi)),-w]))
        mid=(x[E[:,0]]+x[E[:,1]])/2; tree=cKDTree(mid); pp=tree.query_pairs(reach+1.0,output_type='ndarray')
        e1=E[pp[:,0]]; e2=E[pp[:,1]]
        keep=(e1[:,0]!=e2[:,0])&(e1[:,0]!=e2[:,1])&(e1[:,1]!=e2[:,0])&(e1[:,1]!=e2[:,1]); e1=e1[keep]; e2=e2[keep]
        s,t=seg_seg(x[e1[:,0]],x[e1[:,1]],x[e2[:,0]],x[e2[:,1]])
        I.append(np.column_stack([e1,e2])); W.append(np.column_stack([1-s,s,-(1-t),-t]))
        I=np.vstack(I); W=np.vstack(W)
        g=(x[I]*W[:,:,None]).sum(1); d=np.linalg.norm(g,axis=1)
        k=d<reach
        return I[k],W[k],d[k],g[k]
    def gap(self,x,reach=0.7):
        I,W,d,g=self.contacts(x,reach); return d.min() if len(d) else reach
    def crossings(self,x):
        """edges that pass through a triangle they share no corner with"""
        T=self.T; E=self.E
        cen=x[T].mean(1); mid=(x[E[:,0]]+x[E[:,1]])/2
        pr=cKDTree(cen).query_ball_point(mid,0.5+0.5774+1e-9)
        ei=np.repeat(np.arange(len(E)),[len(p) for p in pr]); ti=np.fromiter((j for p in pr for j in p),int,len(ei))
        keep=(T[ti]!=E[ei,0][:,None]).all(1)&(T[ti]!=E[ei,1][:,None]).all(1); ei=ei[keep]; ti=ti[keep]
        a,b,c=x[T[ti,0]],x[T[ti,1]],x[T[ti,2]]; p,q=x[E[ei,0]],x[E[ei,1]]
        n=np.cross(b-a,c-a); sp=((p-a)*n).sum(1); sq=((q-a)*n).sum(1)
        cand=(sp*sq<=0)&(sp!=sq)
        with np.errstate(divide='ignore',invalid='ignore'):
            u=sp/(sp-sq); h=p+u[:,None]*(q-p)
            nn=(n*n).sum(1)
            w0=(np.cross(c-b,h-b)*n).sum(1)/nn; w1=(np.cross(a-c,h-c)*n).sum(1)/nn; w2=(np.cross(b-a,h-a)*n).sum(1)/nn
        hit=cand&(w0>=-1e-12)&(w1>=-1e-12)&(w2>=-1e-12)
        return int(hit.sum())
