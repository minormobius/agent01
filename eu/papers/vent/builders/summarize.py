"""Join optional per-spring runs and print matched comparisons."""
import csv, gzip, sys
from statistics import mean
from pathlib import Path

springs = ['steady','lean','poor','fast','hot','cool']
here = Path(__file__).resolve().parent

def collect(directory):
    for name in ['trials','pedigree']:
        file=directory/(name+'.csv')
        if file.exists():
            data=file.read_bytes()
        else:
            items=[(directory/f'{name}-{site}.csv').read_bytes() for site in springs]
            data=items[0]+b''.join(v.split(b'\n',1)[1] for v in items[1:])
        with (here/(name+'.csv.gz')).open('wb') as handle:
            with gzip.GzipFile(filename='', mode='wb', fileobj=handle, mtime=0) as f:
                f.write(data)

def read(name):
    with gzip.open(here/(name+'.csv.gz'),'rt') as f:
        return list(csv.DictReader(f))

def values(rows,site,key,measure='harvest'):
    return [float(r[measure]) for r in rows if r['site']==site and r['rule']==key]

def gallery():
    import json
    rows=read('trials')
    data={}
    for k in springs:
        items=[]
        for i in range(3):
            name='evolved'+str(i)
            r=next(v for v in rows if v['site']==k and v['rule']==name)
            items.append({'mean': round(mean(values(rows,k,name))/1000,1),
                          'genes': {v:float(r[v]) for v in ['taper','fork','inlay','repair','depth']}})
        data[k]=items
    path=here.parents[2]/'public/vent/descent/builders/gallery.mjs'
    path.write_text('// Frozen search winners, tested on 20 seeds each. See summarize.py.\nexport default '+json.dumps(data,indent=2)+';\n')

def show():
    rows=read('trials')
    pedigree=read('pedigree')
    assert len(rows)==2400 and len(pedigree)==2592
    print('caps',sum(int(r['capped']) for r in rows+pedigree))
    print({k:max(float(r[k]) for r in rows) for k in rows[0] if k.endswith('Error')})
    for site in springs:
        print(site)
        v=lambda key:values(rows,site,key)
        for name in dict.fromkeys(r['rule'] for r in rows):
            a=v(name)
            assert len(a)==20
            print(name,round(mean(a)/1000,1),round(100*(mean(a)/mean(v('standard'))-1),1),sum(x>y for x,y in zip(a,v('standard'))),round(mean(values(rows,site,name,'forks')),2),round(mean(values(rows,site,name,'taper')),3))
        print('spread > wide',sum(x>y for x,y in zip(v('spread'),v('wide'))))
        print('heat > capture',sum(x>y for x,y in zip(v('moreHeat'),v('moreCapture'))))
if __name__=='__main__':
    if len(sys.argv)>1:collect(Path(sys.argv[1]))
    gallery()
    show()
