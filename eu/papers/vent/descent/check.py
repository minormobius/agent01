"""Recompute published statistics and check budgets, ancestry and the paired controls."""
import gzip
from assay import summary
from experiment import *
from publish import site
trials=pd.read_csv(here/'trials.csv').set_index(['name','seed'])
assert len(trials)==len(design)*len(seeds)
for seed in seeds:
    trees={}
    for name in design:
        path=cache/f'{name}-{seed}.bin'
        raw=np.fromfile(path,dtype='<f8')
        if seed==976:assert path.read_bytes()==gzip.decompress((here/'fixtures'/f'{name}.dat').read_bytes())
        assert np.all(raw[1:4]<[1e-5,1e-9,1e-9])
        x,y=read(raw); trees[name]=x
        p=settings(name,seed);verify(x,y,p)
        assert (x[traits].min()>=[-16,0,0,16,.15]).all()
        assert (x[traits].max()<=[16,1,1,46,1.85]).all()
        out=summarize(x,y,p)
        for field,value in {**out,**p}.items():
            if field=='seed':continue
            np.testing.assert_allclose(trials.loc[(name,seed),field],value,rtol=1e-8,atol=1e-8)
        a=x[x.generation>0].groupby(['generation','vent'])[['modules','packets','oxygen']].sum()
        b=y[y.generation>0].set_index(['generation','vent'])[['live','packets','oxygen']]
        np.testing.assert_allclose(a.reindex(b.index,fill_value=0).values,b.values,rtol=1e-10,atol=1e-10)
    np.testing.assert_array_equal(trees['fixed'].drop(columns=traits),trees['neutral'].drop(columns=traits))
    assert trees['neutral']['shift'].std()>0
    prefix=lambda t: trees[t][trees[t].generation<=42].drop(columns='children')
    np.testing.assert_array_equal(prefix('diverse'),prefix('reversal'))
x=pd.read_csv(here/'assays.csv')
assert len(x)==3840
means=summary(x)
pd.testing.assert_frame_equal(means,pd.read_csv(here/'assay-means.csv'),rtol=1e-8,atol=1e-8)
assert means[means.name=='diverse'].bothHome.all()
assert (means[means.name=='fixed'].AshareOnA==.5).all() and (means[means.name=='fixed'].AshareOnF==.5).all()
r=means[means.name=='reversal']
assert ((r.AshareOnA<.5)&(r.AshareOnF>.5)).all()
assert len(pd.read_csv(here/'cousins.csv'))==256
print(len(trials),'histories checked including',int(trials.settlers.sum()),'settlement records. All checks passed.')
rescue,_=load('reversal',32652)
assert gzip.decompress((here/'fixtures'/'rescue.dat').read_bytes())==(cache/'reversal-32652.bin').read_bytes()
f=rescue[rescue.vent==5]
assert f[f.generation.between(45,50)].modules.sum()==0
assert f[f.generation==51].id.tolist()==[4801]
assert rescue.vent[4641]==0 and rescue.parent[4801]==4641
a=f[(f.generation==84)&(f.modules>0)].id.to_numpy(int)
for _ in range(33):a=rescue.parent.to_numpy(int)[a]
assert len(a)==14 and (a==4801).all()
