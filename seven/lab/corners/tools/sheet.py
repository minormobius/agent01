"""Write the working files for place and track: sheet.txt, sheet.pkl, S9.npy and order files.

    CORNERS_WORK=dir python sheet.py path/to/fanlimit 565 582
"""
import json,os,pickle,random,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
WORK=Path(os.environ.get("CORNERS_WORK",os.getcwd())).resolve(); here=Path(__file__).resolve().parents[1]; code=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(code)); sys.argv[1:2]=[str(code)]; os.chdir(code)
import double_pass,mix,numpy as np
from ripple import B,R,append_rows,links,read,triangles
import importlib.util
_s=importlib.util.spec_from_file_location('corners_check',here/'check.py'); corners_check=importlib.util.module_from_spec(_s); sys.modules['corners_check']=corners_check; _s.loader.exec_module(corners_check)
ROWS,lift=corners_check.ROWS,corners_check.lift

def order(F,full,seed,core):
    rng=random.Random(seed)
    for _ in range(4000):
        h=full-set(F); left=set(F); L=[]
        while left:
            if any(len(links[v]&h)>3 for v in left): break
            c=[v for v in left if len(links[v]&h) in (2,3)]
            if not c: break
            a=[v for v in c if v<617] or [v for v in c if links[v]&core] or c
            if rng.random()<.15: a=c
            v=rng.choice([v for v in a if len(links[v]&h)==3] or a); L.append((v,sorted(links[v]&h))); h.add(v); left.discard(v)
        if not left: return L

def patch(g,ext,full):
    S={g}
    for _ in range(ext): S|={y for v in S for y in links[v] if 232<=y<617}
    rim={x for v in S for x in links[v] if x>=617}
    for o in {y for v in rim for y in links[v] if y<617}-S: rim|={x for x in links[o] if x>=1002 and links[x]&rim}
    return sorted(v for v in S|rim if v in full or v in links[g])

def main():
    Y,Z,plan,normals,_,active,index,*_=double_pass.build()
    for name,*_ in ROWS: Y,Z,plan,normals,active,index,_=append_rows(Y,plan,active,index,json.loads((here/name).read_text()),distance_scale=10**16)
    pickle.dump(((Y,Z,plan,normals,None,active,index),[set(v) for v in links],[tuple(t) for t in triangles],B),open(WORK/'sheet.pkl','wb'))
    with open(WORK/'sheet.txt','w') as f:
        f.write(f'{len(links)} {len(triangles)}\n')
        for i in range(len(links)): f.write(f'{int(i in index)} '+' '.join('%.17g'%(int(y[index[i]][c])/B if i in index else 0) for y in Y for c in range(3))+'\n')
        for t in triangles: f.write('%d %d %d\n'%tuple(t))
    for g in map(int,sys.argv[2:]):
        for ext in (1,2,3):
            for s in range(10):
                L=order(patch(g,ext,set(index)),set(index),s,{g})
                if L: (WORK/f'order.{g}.{ext}.{s}').write_text(''.join('%d %s\n'%(v,' '.join(map(str,p))) for v,p in L))
    nine=read('nine')
    with ProcessPoolExecutor(3) as pool: paths=list(pool.map(lift,[(nine,q,Y,Z,plan,normals,active) for q in nine['paths']]))
    C=np.array([[[[float(x)/R for x in a] for a in p] for p in q] for q in paths]); np.save(WORK/'S9.npy',np.einsum('psxk,tk->ptsx',C,np.polynomial.chebyshev.chebvander(np.linspace(-1,1,25),31)))
if __name__=='__main__': main()
