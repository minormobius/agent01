"""Archive the calculator, measurements from the model, methods and simulation source."""
from pathlib import Path
import sys, zipfile
here=Path(__file__).resolve().parent
eu=here.parents[2]
out=Path(sys.argv[1]).resolve()
stem='Europa-976-feeding-range'
if not (out/(stem+'.html')).exists():raise FileNotFoundError('Run build.py first')
def include(path):z.write(eu/path,'eu/'+str(path))
with zipfile.ZipFile(out/(stem+'.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
    z.write(out/(stem+'.html'),stem+'.html')
    z.write(here/'README.md','README.md')
    for name in ('README.md','build.py','page.html','prepare.py','recalibrate.sh','run.mjs','sweep.sh','test.cjs','package.py','runs.csv','summary.csv'):
        include('papers/vent/range/'+name)
    for name in ('README.md','shoals.csv','calibrate.mjs'):
        include('papers/vent/field/'+name)
    for name in ('model','shape','carbonate','field/field','field/grazing','field/responses'):
        include('public/vent/'+name+'.mjs')
    for name in ('network','search','extra','crowns/circuit','crowns/growth','crowns/life','crowns/loads','crowns/sense'):
        include('public/vent/descent/builders/'+name+'.mjs')
    include('public/vent/field/krill.pdf')
    include('public/vent/field/field.pdf')
with zipfile.ZipFile(out/(stem+'.zip')) as z:
    assert z.testzip() is None
