"""A post-hoc close-up on colony C2169 from the first history."""
from experiment import *
def cousins():
    x,_=load('diverse',976)
    z=x[(x.generation==84)&(x.modules>0)].copy()
    a=z.id.to_numpy(int);parent=x.parent.to_numpy(int)
    paths=[a]
    for _ in range(61):
        a=parent[a];paths.append(a)
    z=z[a==2169].copy()
    z['daughter']=paths[-2][a==2169]
    print(z.groupby('vent').agg({'shift':['mean','size'],'daughter':'unique'}))
    assert z.groupby('vent').daughter.nunique().max()==1 and len(z.daughter.unique())==2
    for vent in (1,3):
        path=x.loc[np.asarray(paths)[::-1,np.where((a==2169)&(x.vent.values[paths[0]]==vent))[0][0]]]
        print(path[path.vent.diff()!=0][['generation','id','vent','shift']])
    ends=[z[z.vent==v][traits].values for v in (1,3)]
    cases=[];index=[]
    for rep in range(64):
        rng=np.random.default_rng([2169,rep])
        pairs=[rng.choice(group,size=8,replace=True) for group in ends]
        for vent in (1,3):
            for flip in (0,1):
                cases.append(np.r_[550000+rep,vent,pairs[flip].ravel(),pairs[1-flip].ravel()])
                index.append((rep,vent,flip))
    a=np.frombuffer(subprocess.check_output([str(here/'assay')],input=np.asarray(cases,dtype='<f8').tobytes(),
            env={'OMP_NUM_THREADS':'4',**os.environ}),dtype='<f8').reshape(-1,3,2).copy()
    z=pd.DataFrame(index,columns=['rep','destination','flip'])
    a[1::2]=a[1::2,:,::-1]
    z['Bpackets'],z['Dpackets']=a[:,0,:].T
    z['Bshare']=z.Bpackets/(z.Bpackets+z.Dpackets)
    z.to_csv(here/'cousins.csv',index=False,float_format='%.10g')
    print(z.groupby(['destination','rep']).Bshare.mean().groupby('destination').agg(['mean','min','max']))
if __name__=='__main__':cousins()
