# side.py NAME : on which side of 2, 3, 18, 19 do 289, 290, 291 lie? Independent of every other script. Where two triangles overlap seen along the base face's normal in the FOLD, which lies above? Overlap and height are taken from the sheet itself.
import json,sys,numpy as np
import os;here=os.path.dirname(os.path.abspath(__file__));os.chdir(here+'/patches');sys.path.insert(0,here);from disks import *;os.chdir(here)
t=sys.argv[1];C=[289,290,291];P=[2,3,18,19]
def load(t): 
    D=json.load(open(f'sheets/{t}.json'));q=sorted({at[f] for f in json.load(open(f'patches/{t}.json'))['patch']});return np.array(D['P'],float),np.array(D['fold'],float),{f:D['T'][i] for i,f in enumerate(q)}
X,Fo,T=load(t)
def clip(a,b):  # convex clip of triangle a by triangle b in 2d
    def ar(p): return .5*sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))
    a=list(a);b=list(b)
    if ar(a)<0:a.reverse()
    if ar(b)<0:b.reverse()
    out=a
    for i in range(3):
        p,q=b[i],b[(i+1)%3];inp=out;out=[]
        s=lambda z:(q[0]-p[0])*(z[1]-p[1])-(q[1]-p[1])*(z[0]-p[0])
        for k in range(len(inp)):
            u,v=inp[k],inp[(k+1)%len(inp)];su,sv=s(u),s(v)
            if su>=0: out.append(u)
            if su*sv<0: out.append(u+(v-u)*su/(su-sv))
        if len(out)<3: return None,0
    return out,abs(ar(out))
res={}
for c in C:
    for p in P:
        if c not in T or p not in T: continue
        f=Fo[T[p]];n=np.cross(f[1]-f[0],f[2]-f[0]);n/=np.linalg.norm(n)
        if n[np.argmax(abs(n))]<0:n=-n
        same=abs((Fo[T[c]]-f[0])@n).max()<1e-6
        u=(f[1]-f[0])/np.linalg.norm(f[1]-f[0]);w=np.cross(n,u);pr=lambda Y:np.stack([Y@u,Y@w],1)
        o,A=clip(pr(X[T[c]]),pr(X[T[p]]))
        if not o: res[(c,p)]=('same plane' if same else 'OTHER PLANE','apart');continue
        def h(tr,z):
            Y=X[T[tr]];m=np.cross(Y[1]-Y[0],Y[2]-Y[0]);return (m@Y[0]-(m@u)*z[0]-(m@w)*z[1])/(m@n)
        d=[h(c,z)-h(p,z) for z in o];res[(c,p)]=('same plane' if same else 'OTHER PLANE','area %.3f'%(A/.4330127),'c above' if min(d)>0 else 'c below' if max(d)<0 else 'MIXED','height %.3f..%.3f'%(min(d),max(d)))
for k,v in res.items(): print(k,*v)
