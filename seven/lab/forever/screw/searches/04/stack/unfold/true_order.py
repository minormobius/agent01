"""Does a saved sheet really lie in the order on file?   python3 true_order.py NAME...
For every listed pair (both triangles fold onto the same face) the two real triangles are projected along the face normal. Where the shadows overlap, the heights are compared at up to 66 points.
'against' = the pair overlaps and lies the other way round; 'mixed' = both ways (the normal is no guide, the triangles are steep); 'apart' = the shadows do not overlap, so the pair has no order of its own. Shares nothing with the builder.
'face not in REF' = NOT JUDGED. "0 against" is only a result for the whole sheet when that count is 0; otherwise run full_order.py too, which judges every pair."""
import json,sys,numpy as np
F=sorted(json.load(open('patches/ring_396.json'))['patch']);at={f:i for i,f in enumerate(F)}
W=np.array([[i,j,10-i-j] for i in range(11) for j in range(11-i)])/10.
REF=('good_order_121','both_clusters_116','core_joined_116','both_clusters_115','repeating_107','place_8_near_110','held_268','wide_280','ring_292','swap_304','loose_306','swap_309','pulled_309')
def look(n,ref=None):
    D=json.load(open(f'sheets/{n}.json'));P=np.array(D['P'],float);B=np.array(D['fold'],float);T=D['T'];q=sorted(json.load(open(f'patches/{n}.json'))['patch']);O=json.load(open(f'patches/{n}_order.json'))['order']
    key=lambda t:tuple(sorted(tuple(np.round(B[v],3)) for v in t));nm={};r={'as filed':[],'against':[],'mixed':[],'apart':[]}
    def up(a):
        k=key(T[a])
        if k not in nm: c=np.array(k);m=np.cross(c[1]-c[0],c[2]-c[0]);nm[k]=m/np.linalg.norm(m)
        return nm[k]
    for a,b in O:
        if key(T[a])!=key(T[b]): r.setdefault('other face',[]).append((at[q[a]],at[q[b]]));continue
        n_=up(a);A,C=P[T[a]],P[T[b]];s=[]
        for X,Y,sg in ((A,C,-1),(C,A,1)):
            m=np.cross(Y[1]-Y[0],Y[2]-Y[0])
            if abs(m@n_)<1e-9: continue
            for p in W@X:
                h=((Y[0]-p)@m)/(n_@m);z=p+h*n_            # go from p along n_ to the plane of Y
                if all(np.cross(Y[(i+1)%3]-Y[i],z-Y[i])@m>-1e-12 for i in range(3)) and abs(h)>1e-12: s.append((h>0)==(sg==-1))   # True: the second of the pair is higher
        r['apart' if not s else 'mixed' if 0<sum(s)<len(s) else 'up' if all(s) else 'down']=r.get('apart' if not s else 'mixed' if 0<sum(s)<len(s) else 'up' if all(s) else 'down',[])+[(at[q[a]],at[q[b]],key(T[a]))]
    # which way is 'up' on a face is not on file: it is learned once, from the sheets in REF, which lie close to the fold
    if ref is None: return [(k,g) for w,g in (('up',1),('down',-1)) for a,b,k in r.get(w,[])]
    fc=ref
    for w,g in (('up',1),('down',-1)):
        for a,b,k in r.pop(w,[]): r.setdefault('as filed' if fc.get(k,0)*g>0 else 'against' if fc.get(k,0)*g<0 else 'face not in REF',[]).append((a,b))
    print(n,len(T),'triangles;',', '.join(f'{k} {len(v)}' for k,v in r.items()),'| against',sorted(p[:2] for p in r['against']),'| mixed',sorted(p[:2] for p in r['mixed'])[:12],flush=True)
if __name__=='__main__':
    ref={};bad=0
    for n in REF:
        for k,g in look(n): bad+=ref.get(k,g)!=g;ref.setdefault(k,g)
    print('faces with a known up side',len(ref),'| disagreements among the reference sheets',bad)
    for n in sys.argv[1:]: look(n,ref)
