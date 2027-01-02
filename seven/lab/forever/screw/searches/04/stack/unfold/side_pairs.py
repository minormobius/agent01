# side_pairs.py NAME a,b c,d .. : the separate overlap-and-height check of side.py for any pairs, with the tilt of both
import sys,json,numpy as np
t=sys.argv[1];PP=[tuple(map(int,p.split(','))) for p in sys.argv[2:]];src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'side.py')).read();src=src[:src.index('for c in C:')];exec(src)
for c,p in PP:
    f=Fo[T[p]];n=np.cross(f[1]-f[0],f[2]-f[0]);n/=np.linalg.norm(n);n=n if n[np.argmax(abs(n))]>0 else -n;u=(f[1]-f[0])/np.linalg.norm(f[1]-f[0]);w=np.cross(n,u);pr=lambda Y:np.stack([Y@u,Y@w],1);o,A=clip(pr(X[T[c]]),pr(X[T[p]]))
    def h(tr,z):
        Y=X[T[tr]];m=np.cross(Y[1]-Y[0],Y[2]-Y[0]);return (m@Y[0]-(m@u)*z[0]-(m@w)*z[1])/(m@n)
    def tl(g):
        a=np.cross(X[T[g]][1]-X[T[g]][0],X[T[g]][2]-X[T[g]][0]);b=np.cross(Fo[T[g]][1]-Fo[T[g]][0],Fo[T[g]][2]-Fo[T[g]][0]);return round(float(np.degrees(np.arccos(np.clip(a@b/np.linalg.norm(a)/np.linalg.norm(b),-1,1)))))
    d=[h(c,z)-h(p,z) for z in o] if o else [];print((c,p),'area %.2f'%(A/.4330127) if o else 'apart','above' if d and min(d)>0 else 'below' if d and max(d)<0 else '?','tilts',tl(c),tl(p))
