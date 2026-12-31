import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); import tworing_check as K
NBn=np.array(K.NB); FAn=np.array(K.FA); a,b=np.array(K.ED).T
def strict(X):
    P=X[:,:87].reshape(-1,29,3); V=X[:,87:].reshape(-1,29,3); s=np.linalg.norm(V,axis=2); e=P[:,a]-P[:,b]
    f1=abs((e*e).sum(2)-1).max(1); f2=(abs((e*(V[:,a]-V[:,b])).sum(2))/np.maximum(s[:,a],s[:,b])).max(1); T=P[:,FAn]; n=np.cross(T[:,:,1]-T[:,:,0],T[:,:,2]-T[:,:,0]); f3=-(np.einsum('mfk,mfik->mfi',n,V[:,FAn])/s[:,FAn]).min((1,2))
    tu=0; bk=np.zeros(len(X))
    for v in range(8):
        d=V[:,v]/s[:,v][:,None]; q=P[:,NBn[v]]-P[:,v][:,None]; u=np.roll(q,-1,1); w=np.roll(q,1,1); D=d[:,None]; dot=lambda x,y:(x*y).sum(-1); t=dot(q,D); A=np.arctan2(dot(np.cross(q,u),D),.5-t*np.roll(t,-1,1)); pol=1-abs(t)<1e-9
        c=np.arctan2(dot(np.cross(w,u),D),dot(w,u)-dot(w,D)*dot(u,D))%(2*np.pi); A=np.where(pol|np.roll(pol,-1,1),0,A); bk=np.maximum(bk,-A.min(1)/np.pi); tu=np.maximum(tu,abs((A.sum(1)+(c*pol).sum(1))/(2*np.pi)-1))
    return np.c_[f1,f2,f3,tu,bk],s.max(1)/s.min(1)
