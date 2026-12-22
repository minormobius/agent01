"""Build disposable solver copies. Preserve every published baseline parameter."""
from pathlib import Path
import sys, shutil
here=Path(__file__).resolve().parent
eu=here.parents[2]
out=Path(sys.argv[1]).resolve()
b=Path('public/vent/descent/builders')
f=Path('public/vent/field')
files=[Path('public/vent')/(n+'.mjs') for n in ('model','shape','carbonate')]
files += [b/(n+'.mjs') for n in ('network','search','extra','crowns/circuit','crowns/growth','crowns/life','crowns/loads','crowns/sense')]
files += [f/(n+'.mjs') for n in ('field','grazing','responses')]
files += [Path('papers/vent/field')/n for n in ('calibrate.mjs','shoals.csv')]
def patch(s,old,new):
    assert s.count(old)==1,old
    return s.replace(old,new)
def solve(tree,level):
    for file in files:
        if level!=1 and file==f/"responses.mjs":continue
        target=tree/file
        target.parent.mkdir(exist_ok=True,parents=True)
        s=(eu/file).read_text()
        if file==b/'network.mjs':
            s=patch(s,'eta=.0053*coverage','eta=.0053*'+str(level)+'*coverage')
            if level==100:
                # At 53% of Carnot the original 4 fixed-point steps may overdraw
                # work. Bracket a feasible root and retain the budget assertions.
                s=patch(s,'for(let j=0;j<4;j++){','let lo=0,hi=1; for(let j=0;j<=34;j++){')
                s=patch(s,'if(j<3)f=Q>0?min(upper,limit/Q):0;',"""const target=Q>0?min(upper,limit/Q):0;
    if(target===f||j===34)break;
    if(j===0){f=target;continue}
    if(target>f)lo=f;else hi=f;
    f=j===33?lo:(lo+hi)*.5;""")
        target.write_text(s)
if __name__=='__main__':
    for gain in ([int(sys.argv[2])] if len(sys.argv)>2 else [1,10,100]):
        solve(out/str(gain),gain)
