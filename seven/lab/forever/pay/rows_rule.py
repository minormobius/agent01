"""Rule files for corner_row.cpp from transfers found with MENU=LO ANY=1, and real corners to test its bound on.
    MENU=LO ANY=1 python3 rows_rule.py <transfers.json> <W | E | V> <rule file> [number of corners, corners file, corners.npz of harden.py]"""
import sys; A2=sys.argv[:]; sys.argv=['x']; from three_rows import *; assert MENU in ('LO','LOE','LOSEQ') and ANY
c=np.array(json.load(open(A2[1]))['c']); k=A2[2]; base=[l.split() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sheets/corner_box.rule'))]
kinds,ray,mir,edge={'W':(PW[[0,1,2]],(0,1,2,2,1,0,0),'1 4',(None,2,0)),'E':(PE[[0,1,2,5]],(0,1,2,1,0,3,3),'1 3',(None,2,1,None)),
    'V':(np.array([1,1,1-2*RHO]),(0,1,2,1,0),'1 3',(None,0,1))}[k]   # V: the rays a W E W' b, where a and b (its neighbours along the pleat) cost nothing
row_=k; cols=list(range(74))+list(range(108,150))+list(range(74,86))+list(range(150,177)); o=['MIR '+mir,'RAY '+' '.join(map(str,ray))]+(['Z 0','F 0','F 4','P 0 1','P 4 3'] if k=='V' else [])+['B %s %s'%(a,b) for a,b in base]+['C %d %.17g'%(i,p-1) for i,p in enumerate(kinds)]+['M %d %d %.17g'%(i,n_,c[e*NF+j]*SG[row_,e][j]) for i,e in enumerate(edge) if e is not None for n_,j in enumerate(cols) if c[e*NF+j]]
open(A2[3],'w').write('\n'.join(o)+'\n')
if len(A2)>4:
    n=int(A2[4]); P=fill(k,np.random.default_rng(5),n//2,[.25]); 
    if len(A2)>6: q=np.load(A2[6])[k]; P=np.vstack([P,q[np.random.default_rng(6).permutation(len(q))[:n//2]]])
    y=val(k,P,c); t=seven(P[:,:-1],5 if k=='V' else 7)[1]; open(A2[5],'w').write('\n'.join(' '.join('%.17g'%v for v in (a,*b)) for a,b in zip(y,t))+'\n'); print(k,'corners',len(y),'least value %.4f'%y.min())
