from experiment import *
def assay():
    # Use a single random block for paired reef draws across treatments. If one
    # population is absent, report that separately and never fabricate an entrant.
    cases=[];index=[]
    for j,seed in enumerate(seeds):
        for name in design:
            x,_=load(name,seed)
            z=x[(x.generation==base['cycles'])&(x.modules>0)]
            ends=[z[z.vent==v][traits].values for v in (0,5)]
            if min(map(len,ends))==0:
                print('Missing endpoint',name,seed);continue
            for rep in range(8):
                # Select eight independent draws with replacement on each side.
                ids=np.random.default_rng([631,j,rep]).random((2,8))
                pairs=[ar[(ix*len(ar)).astype(int)] for ix,ar in zip(ids,ends)]
                for vent in [0,5]:
                    for flip in [0,1]:
                        field=410000+j*8+rep
                        cases.append(np.r_[field,vent,pairs[flip].ravel(),pairs[1-flip].ravel()])
                        index.append((name,seed,rep,vent,flip))
    a=np.frombuffer(subprocess.check_output([str(here/'assay')],input=np.asarray(cases,dtype='<f8').tobytes(),
            env={'OMP_NUM_THREADS':'4',**os.environ}),dtype='<f8').reshape(-1,3,2).copy()
    x=pd.DataFrame(index,columns=['name','seed','rep','destination','flip'])
    mask=x.flip==1
    a[mask]=a[mask,:,::-1]
    for i,field in enumerate(['packets','modules','oxygen']):
        for k,s in enumerate(['A','F']):x[s+field]=a[:,i,k]
    x.to_csv(here/'assays.csv',index=False,float_format='%.10g')
    results=summary(x)
    print(results.groupby('name').agg({'AshareOnA':['size','mean'],'AshareOnF':'mean','contrast':['mean','min','max'],'bothHome':'sum'}).round(3))
    results.to_csv(here/'assay-means.csv',index=False,float_format='%.10g')
def summary(x):
    both=x.Apackets+x.Fpackets
    assert (both>0).all()
    means=x.assign(prop=x.Apackets/both).groupby(['name','seed','destination']).prop.mean().unstack()
    means.columns=['AshareOnA','AshareOnF']
    return means.assign(contrast=means.AshareOnA-means.AshareOnF,
                        bothHome=(means.AshareOnA>.5)&(means.AshareOnF<.5)).reset_index()
if __name__=='__main__':assay()
