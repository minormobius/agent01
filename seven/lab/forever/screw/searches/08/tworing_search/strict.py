import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); import tworing_check as K
NBn=np.array(K.NB); FAn=np.array(K.FA); a,b=np.array(K.ED).T; OUT=K.OUT
def lean(p,q,n,d):
    dot=lambda x,y:(x*y).sum(-1); t=dot(p,d); return t,np.arctan2(dot(q,d)-t/2,dot(np.cross(p,q),d))+np.arctan2(dot(n,d)-t/2,dot(np.cross(n,p),d))
def side(P,V):       # both ends of an edge must see the same fold; at a shut hinge +pi and -pi pass every product test but cannot meet
    D=V/np.linalg.norm(V,axis=2)[...,None]; w=0
    for v in range(8):
        q=P[:,NBn[v]]-P[:,v][:,None]; n=np.roll(q,-1,1); l=np.roll(q,1,1); t,a=lean(q,n,l,D[:,v][:,None]); u,b=lean(-q,l-q,n-q,D[:,NBn[v]]); w=np.maximum(w,np.where((1-abs(t)<1e-9)|(1-abs(u)<1e-9),0,abs(a-b)).max(1))
    return w
def outer(P,V):      # share of a turn that the visible faces use at an outer corner, less one: see seen() in tworing_check.py
    D=V/np.linalg.norm(V,axis=2)[...,None]; dot=lambda x,y:(x*y).sum(-1); w=-1
    for v,q in OUT:
        d=D[:,v]; b=P[:,q]-P[:,v][:,None]; t=np.einsum('mik,mk->mi',b,d); pole=1-abs(t)<1e-9; tu=0
        for i in range(len(q)-1): tu=tu+np.where(pole[:,i]|pole[:,i+1],0,np.arctan2(np.maximum(dot(np.cross(b[:,i],b[:,i+1]),d),0),.5-t[:,i]*t[:,i+1]))
        for i in range(1,len(q)-1): r,u=b[:,i-1],b[:,i+1]; tu=tu+np.where(pole[:,i],np.arctan2(dot(np.cross(r,u),d),dot(r,u)-t[:,i-1]*t[:,i+1])%(2*np.pi),0)
        w=np.maximum(w,tu/(2*np.pi)-1)
    return w
def strict(X):
    P=X[:,:87].reshape(-1,29,3); V=X[:,87:].reshape(-1,29,3); s=np.linalg.norm(V,axis=2); e=P[:,a]-P[:,b]
    f1=abs((e*e).sum(2)-1).max(1); f2=(abs((e*(V[:,a]-V[:,b])).sum(2))/np.maximum(s[:,a],s[:,b])).max(1); T=P[:,FAn]; n=np.cross(T[:,:,1]-T[:,:,0],T[:,:,2]-T[:,:,0]); f3=-(np.einsum('mfk,mfik->mfi',n,V[:,FAn])/s[:,FAn]).min((1,2))
    tu=0; bk=np.zeros(len(X))
    for v in range(8):
        d=V[:,v]/s[:,v][:,None]; q=P[:,NBn[v]]-P[:,v][:,None]; u=np.roll(q,-1,1); w=np.roll(q,1,1); D=d[:,None]; dot=lambda x,y:(x*y).sum(-1); t=dot(q,D); A=np.arctan2(dot(np.cross(q,u),D),.5-t*np.roll(t,-1,1)); pol=1-abs(t)<1e-9
        c=np.arctan2(dot(np.cross(w,u),D),dot(w,u)-dot(w,D)*dot(u,D))%(2*np.pi); A=np.where(pol|np.roll(pol,-1,1),0,A); bk=np.maximum(bk,-A.min(1)/np.pi); tu=np.maximum(tu,abs((A.sum(1)+(c*pol).sum(1))/(2*np.pi)-1))
    return np.c_[f1,f2,f3,tu,bk,1e-3*side(P,V),outer(P,V)],s.max(1)/s.min(1)
