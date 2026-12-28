"""The two-ring triangle sum of faces.py on Codex's four certified templates (thin_tips.md, five motions), with separate code: for a motion that repeats every three steps the claim is
    (triangle rule added over the 31 triangles of the template)  >  4 pi/7  x  (sum of speed^s over the three pleat corners).
    python thin.py <folder holding Codex's thin_tips.py, check.py and thin_tips.json>"""
import sys,json,numpy as np; sys.path.insert(0,sys.argv[1]); import thin_tips as q
fl=lambda p:np.array([[float((c.lo+c.hi)/2/q.Q) for c in v] for v in p]); H=3**.5/2
def rule(p,v,s):
    F=(lambda x,o:1.013*x*o+.1*x**3-1.107*x**3*o+1.557*x**4-.705*x**6) if s<.27 else (lambda x,o:.862*x*o-.29*x**1.5+.975*x**2-.921*x**3*o+.312*x**6); r=np.linalg.norm(v,axis=1); G=[]
    for f in q.T:
        g=0; n=np.cross(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]])/H
        for i in range(3):
            o,a,b=f[i],f[(i+1)%3],f[(i+2)%3]; A,B=p[a]-p[o],p[b]-p[o]; u=v[o]/r[o]; x,y,L=A@u,B@u,n@u; m=lambda P,c:np.cross(P,u) @ np.cross(P,c)
            ang=np.arctan2(u@np.cross(A,B),A@B-x*y)                                    # longitude from A to B round the velocity
            ta=np.arctan2(np.cross(n,A)@u,L); tb=np.arctan2(np.cross(B,n)@u,L)         # inclinations at the two edges, from the inward normal of each edge in the face
            K=lambda c,t:np.sign(t)*min(r[o],r[c])**s*F(min(abs(t)*r[o]/min(r[o],r[c]),1),min(r[o],r[c])/max(r[o],r[c]))
            g+=r[o]**s*(ang-2*np.pi/7)-K(a,x)*ta-K(b,y)*tb
        G.append(g/sum(r[list(f)]**s))
        yield g,g/sum(r[list(f)]**s)
D=json.load(open(sys.argv[1]+'/thin_tips.json'))
for k,s0 in D.items():
    p=q.positions(s0); vs=[q.flex(p,s0['rates'],'vertical' not in s0)]+([q.flex(p,s0['vertical'],True)] if 'vertical' in s0 else [])
    for v in vs:
        P,V=fl(p),fl(v); out=[]
        for s in (.25,.35,.5,.7,1.):
            g=np.array(list(rule(P,V,s))); w=(np.linalg.norm(V[:3],axis=1)**s).sum(); out.append('%.2f (least triangle %.3f)'%(g[:,0].sum()/w-4*np.pi/7,g[:,1].min()))
        print(k,'  '.join(out))
try:
    import two_still as ts; p,w,z,_,_=ts.checked_pair(json.load(open(sys.argv[1]+'/two_still.json'))); P,V=fl(p),fl(w); out=[]
    for s in (.25,.35,.5,.7,1.): g=np.array(list(rule(P,V,s))); wt=(np.linalg.norm(V[:3],axis=1)**s).sum(); out.append('%.2f (least triangle %.3f)'%(g[:,0].sum()/wt-4*np.pi/7,g[:,1].min()))
    print('S (two tips still)','  '.join(out))
except ImportError: pass
