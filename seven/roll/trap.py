# Where a nearly exact 8-layer sheet or patch is still off, and what touches it there: python3 trap.py FILE.bin...
# Rings of the corners of the edges that are off by more than 2e-5, and of the triangles closer than .0015 to them.
import os, sys
import numpy as np
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab')]
from disk import disk
from geom import pt_tri, seg_seg
r=disk(8); V,T=r[:2]; T=np.array(T); C=[8,29,85,232,617,1625,4264,11173]; ring=np.searchsorted(C,np.arange(V),side='right')+1; ring[0]=0
E=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),axis=1),axis=0)
for f in sys.argv[1:]:
    x=np.fromfile(f,np.float64,offset=8).reshape(-1,3); on=np.isfinite(x).all(1); e=E[on[E].all(1)]; t=T[on[T].all(1)]
    c=np.linalg.norm(x[e[:,0]]-x[e[:,1]],axis=1)-1; o=np.argsort(-abs(c)); print(f,'edges off by >2e-5:',(abs(c)>2e-5).sum(),'of',len(e))
    left=[i for i in o if abs(c[i])>2e-5]; k=0; tc=x[t].mean(1)
    while left and k<7:
        p=x[e[left[0]]].mean(0); near=[i for i in left if np.linalg.norm(x[e[i]].mean(0)-p)<1.2]; left=[i for i in left if i not in set(near)]; k+=1
        vs=set(e[near].ravel().tolist())
        # closest foreign things: edges and triangles that touch these corners against others within 0.004
        mine=[i for i in range(len(t)) if len(vs&set(t[i].tolist()))>=2]; near_t=np.nonzero(np.linalg.norm(tc-p,axis=1)<2.2)[0]; hit={}
        def pt(v,tr):
            a,b,cc=(x[tr[z]][None] for z in range(3)); w=pt_tri(x[v][None],a,b,cc)[0]; return np.linalg.norm(x[v]-(w[0]*a+w[1]*b+w[2]*cc)[0])
        def sg(a,b,u,w):
            s_,t_=seg_seg(x[a][None],x[b][None],x[u][None],x[w][None]); s_=float(np.ravel(s_)[0]); t_=float(np.ravel(t_)[0]); return np.linalg.norm(x[a]+s_*(x[b]-x[a])-x[u]-t_*(x[w]-x[u]))
        for i in mine:
            for j in near_t:
                share=set(t[i].tolist())&set(t[j].tolist())
                if len(share)>1: continue
                D=[pt(v,t[j]) for v in t[i] if v not in share]+[pt(v,t[i]) for v in t[j] if v not in share]+[sg(t[i][a],t[i][(a+1)%3],t[j][b],t[j][(b+1)%3]) for a in range(3) for b in range(3) if not {t[i][a],t[i][(a+1)%3]}&share and not {t[j][b],t[j][(b+1)%3]}&share]
                d=min(D)
                if d<.0015: hit[j]=min(hit.get(j,9),d)
        who=sorted(tuple(sorted(ring[t[j]].tolist())) for j in hit)
        print('  spot %d: %d edges, worst %.1e, rings %s; touched by %d triangles, rings %s'%(k,len(near),max(abs(c[near])),sorted(ring[list(vs)].tolist()),len(hit),who[:14]))
