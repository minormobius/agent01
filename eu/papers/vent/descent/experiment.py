"""Paired ancestry experiments using the same six-vent model as the browser."""
from pathlib import Path
import sys, subprocess, os, time, json
import numpy as np
import pandas as pd
here=Path(__file__).resolve().parent
cache=Path(os.environ.get('TREE_CACHE',str(here/'cache')))
cache.mkdir(parents=True,exist_ok=True)
nodes='id parent generation vent patch children shift breadth valve threshold coat modules carbon reserve packets oxygen calcite temp exposures'.split()
reefs='generation vent settlers live oxygen calcite packets heat outlet'.split()
traits=nodes[6:11]
base=dict(seed=976,mutation=.24,migration=.025,blind=0,uniform=0,cycles=84,pulse=0,days=16)
design=dict(diverse={},neutral=dict(blind=1),uniform=dict(uniform=1),mixed=dict(migration=.5),reversal=dict(pulse=1),fixed=dict(mutation=0))
seeds=[976+7919*j for j in range(20)]
def settings(name,seed):
    return {**base,**design[name],'seed':seed}
def read(buf,cycles=84):
    n=int(buf[0])
    a=4+n*len(nodes)
    pop=pd.DataFrame(buf[4:a].reshape(-1,len(nodes)),columns=nodes)
    env=pd.DataFrame(buf[a:a+(cycles+1)*6*len(reefs)].reshape(-1,len(reefs)),columns=reefs)
    return pop,env
def load(name,seed):
    return read(np.fromfile(cache/f'{name}-{seed}.bin',dtype='<f8'))
def verify(x,y,par):
    k=par['cycles']
    assert np.isfinite(x.values).all() and np.isfinite(y.values).all()
    assert np.array_equal(x.id,np.arange(len(x))) and x.parent.iloc[0]==-1
    parents=x.parent.to_numpy(int)[1:]
    assert np.all(x.generation.values[parents]+1==x.generation.values[1:])
    assert np.array_equal(x.children,np.bincount(parents,minlength=len(x)))
    assert np.all(x.children<=x.packets) and np.all(x.packets==np.floor((x.carbon+x.reserve)/5))
    assert x.groupby(['generation','vent','patch']).size().max()==1
    assert np.all((x.patch>=1)&(x.patch<=1008))
    assert np.all(x.carbon<=18*x.modules+1e-7)
    assert set(x[x.generation>0].vent)<=set(range(6))
    assert len(x)<=1+6*16*k
    for a,b in [('modules','live'),('oxygen','oxygen'),('packets','packets')]:
        assert np.isclose(x[a].sum(),y[b].sum(),rtol=1e-10)
    if par['mutation']==0:assert (x[traits].nunique()==1).all()
def summarize(x,y,par):
    k=par['cycles']
    # Count the living founders of final colonies. Empty lineages stay in the raw tree.
    leaves=x[(x.generation==k)&(x.modules>0)]
    alive=leaves.id.to_numpy(int)
    parents=x.parent.to_numpy(int)
    ancestry=[len(alive)]
    for _ in range(k-1):
        alive=np.unique(parents[alive]);ancestry.append(len(alive))
    def contrast(t):
        df=x[(x.generation==t)&(x.modules>0)]
        return df[df.vent==5]['shift'].mean()-df[df.vent==0]['shift'].mean()
    r=dict(settlers=len(x),tips=len(leaves),families=ancestry[-1],ancestorsAtHalf=ancestry[k//2],
           gap=contrast(k),midGap=contrast(k//2),O2=y[y.generation==k].oxygen.sum(),stock=y[y.generation==k].live.sum())
    for v in range(6):
        a=leaves[leaves.vent==v]
        for key in traits:r[f'{key}{v}']=a[key].mean()
    return r
def run():
    rows=[]
    for name in design:
        start=time.monotonic()
        cfg=[settings(name,i) for i in seeds]
        buf=subprocess.check_output([str(here/'run')],input=np.asarray([list(c.values()) for c in cfg],dtype='<f8').tobytes(),
            env={'OMP_NUM_THREADS':'4',**os.environ})
        b=np.frombuffer(buf,dtype='<f8')
        for p in cfg:
            n=4+int(b[0])*len(nodes)+(p['cycles']+1)*6*len(reefs)
            src=b[:n];b=b[n:]
            src.tofile(cache/(name+'-'+str(p['seed'])+'.bin'))
            x,y=read(src)
            verify(x,y,p)
            rows.append(dict(name=name,**p,**summarize(x,y,p),chemErr=src[1],heatErr=src[2],feedErr=src[3]))
        assert not len(b)
        table=pd.DataFrame(rows)
        table.to_csv(here/'trials.csv',index=False,float_format='%.10g')
        print(name,round(time.monotonic()-start,1),'s',table.iloc[-len(cfg):][['tips','families','gap','O2']].mean().round(2).to_dict(),flush=True)
if __name__=='__main__':run()
