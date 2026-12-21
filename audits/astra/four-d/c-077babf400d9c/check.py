"""Compare numerical summaries and test the frozen release figures against the independent results."""
from pathlib import Path
import json, math, subprocess, sys
from xml.etree import ElementTree as ET

if not __debug__:
    raise RuntimeError('Run without -O')

work,release,mode=Path(sys.argv[1]),sys.argv[2],sys.argv[3]
kit=Path(__file__).resolve().parent
p=work/release/'four/papers/p2'
v=p/'v1'
def load(f):
    return json.loads(f.read_bytes())
def compare(a,b):
    if isinstance(a,dict):
        assert a.keys()==b.keys()
        for k in a:compare(a[k],b[k])
    elif isinstance(a,list):
        for x,y in zip(a,b,strict=True):compare(x,y)
    elif isinstance(a,float):
        assert math.isclose(a,b,abs_tol=2e-8,rel_tol=1e-8),(a,b)
    else:
        assert a==b,(a,b)

r=load(work/(release+'.json'))
compare(load(kit/'results.json'),r)
compare(load(kit/'threshold.json'),load(work/'threshold.json'))
assert 'dineutron binds' in (v/'figures/windows.svg').read_text()
for svg in ['windows.svg','ending.svg']:
    assert (v/'figures'/svg).read_bytes()==(p/'figures'/svg).read_bytes()

rows=load(work/(release+'-rows.json'))['rows']
stars=sorted([x for x in rows if x['G']==1e-17],key=lambda x:(x['s'],x['m']))
root=ET.parse(v/'figures/ending.svg').getroot()
dots=[x.attrib for x in root.findall('{*}circle') if x.get('r')=='3.2']
bars=[x.attrib for x in root.findall('{*}line') if x.get('stroke-width')=='2' and float(x.get('x1'))>520]
assert len(dots)==len(bars)==len(stars)==40
for x,d,b in zip(stars,dots,bars,strict=True):
    mass=x['checkpointProcessed']
    assert b['x1']==b['x2']==d['cx'] and b['y1']==d['cy']
    for y,m in ((b['y1'],mass),(b['y2'],1.5*mass)):
        # 350 SVG units over 4.4 mass units, 0.1 pixel ticks after rounding
        # and input masses rounded to four decimal places.
        assert abs((400-float(y))*4.4/350-m)<.00072
    assert (d['fill']=='#fff')==(x['exhaust'] is None)
    limit=r['summary']['cold']
    assert d['stroke']==('#c0392b' if mass>=limit else '#E69F00' if 1.5*mass>=limit else '#999')
assert len([x for x in dots if x['fill']=='#fff'])==9
text=' '.join((v/'paper.md').read_text().split())
for excerpt in ['last saved profiles','10.6–27.5%', 'time to central hydrogen 10^−3^','2.1744 GK',
                'last saved composition checkpoint','1.520080','6 runs end too early','dineutron threshold']:
    assert excerpt in text,excerpt
print('Both snapshots, all 40 plotted cores and the nuclear thresholds passed.')
if mode=='live':
    for path in ['v1/paper','v1/audit','draft/paper','draft/audit','v1/figures/ending.svg','v1/figures/windows.svg']:
        body=subprocess.check_output(['curl','--retry','2','-fsSL','--max-time','30','https://four.mino.mobi/papers/p2/'+path])
        file=p/(path if path.endswith('.svg') else path+'.html')
        assert body==file.read_bytes(),path
        print(path,'matches')
