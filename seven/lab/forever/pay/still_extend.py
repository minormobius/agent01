"""Does a motion found by still_tips.py extend to the whole two-ring sheet along the pleat? For a fixed shape this is a linear programme: velocities of all 24 kinds of corner over N turns, every edge keeping its length,
every triangle moving to its positive side, V_0, W5 and their modelled neighbours as given, the two tips still. The slack is the least normal speed at every corner of every triangle that is not still (flat triangles included).
    python still_extend.py <N, even> <file of poses> <folder of Codex's note> """
import sys; NN,FILE,DIRC=sys.argv[1:4]; sys.argv=['x','1','1',DIRC]; from still_tips import *
from scipy.optimize import linprog; import scipy.sparse as sp_; N=int(NN)
def extend(x,given=True,top=24,N=N,heights=True):
    P,Q,up,dn,ok=pose(x[None]); P,Q,up,dn=P[0],Q[0],up[0],dn[0]; at=lambda v,s,c:((s%N)*24+v)*3+c; nv=N*72+1; E=[]; e=[]; G=[]; W=[]; seen=set()
    for t in FACES:
        if max(t)>=top: continue
        for k in range(3):
            a,b=t[k],t[(k+1)%3]
            if (min(a,b),max(a,b)) in seen or (a<3 and b<3): continue
            seen.add((min(a,b),max(a,b))); r=P[b]-P[a]
            for s in range(N): E.append([(at(b,s+d[a,b],c),r[c]) for c in range(3)]+[(at(a,s,c),-r[c]) for c in range(3)]); e.append(0)
        n=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]])/H
        for k in range(3):
            for s in range(N): i=t[k]; G.append([(at(i,s+(d[t[0],i] if i!=t[0] else 0),c),n[c]) for c in range(3)])
    for v in range(3):   # the pleat is flat and rigid: one planar motion for all its corners
        for s in range(N):
            for c in (0,1): E.append([(at(v,s,c),1.)]); e.append(Q[v,c])
            G.append([(at(v,s,2),1.)])
    fix={(0,0):Q[0],(3,d[0,3]):0*up,(6,d[0,6]):0*up,(5,d[0,5]):Q[5],(1,d[0,1]):Q[1],(2,d[0,2]):Q[2],}
    if heights: fix.update({(1,ZIG[0][0][1]):up,(2,ZIG[0][1][1]):dn})
    if given and top==24: fix.update({(v,d[0,5]+d[5,v]):Q[v] for v in (8,11,12,15)})
    for (v,s),q in fix.items():
        for c in range(3): E.append([(at(v,s,c),1.)]); e.append(q[c])
    still={at(3,d[0,3],0)//3,at(6,d[0,6],0)//3}
    def mat(L,n): I=[(i,j,w) for i,l in enumerate(L) for j,w in l]; i,j,w=zip(*I); return sp_.csr_matrix((w,(i,j)),shape=(len(L),n))
    A=-mat(G,nv).tolil()
    for i,l in enumerate(G):
        if l[0][0]//3 not in still: A[i,nv-1]=1
    c=np.zeros(nv); c[-1]=-1; z=linprog(c,A_ub=A.tocsr(),b_ub=np.zeros(len(G)),A_eq=mat(E,nv),b_eq=e,bounds=[(None,None)]*(nv-1)+[(None,.01)],method='highs'); return z
if __name__=='__main__':
  for x in np.load(FILE)[:6]:
    v=value(x[None]); z=extend(x); y=extend(x,False); print('value %.4f'%v[0][0],'| extends with everything as given: ',z.message[:24] if z.x is None else 'slack %.5f'%z.x[-1],'| with the ring-two corners free: ',y.message[:24] if y.x is None else 'slack %.5f'%y.x[-1])
