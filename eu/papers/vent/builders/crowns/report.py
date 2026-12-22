"""Make the field note from the paired trial data and film stills."""
from pack import here,read,mean,Path,sys
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
frames=Path(sys.argv[1])
tests,lines,ablation,ages,century=map(read,['test','lines','isolate','age','century'])
def sample(group,key,rows=tests):return [r for r in rows if r['site']==group and r['key']==key]
def score(rows):return mean(float(r['score']) for r in rows)/1000
def failures(rows):return sum(float(r['breakDay'])>0 for r in rows)
for k,v in [('LiberationSerif-Regular','Display'),('LiberationSans-Regular','Body'),('LiberationSans-Bold','Bold'),('LiberationMono-Regular','Mono')]:
    fm.registerFont(TTFont(v,'/usr/share/fonts/truetype/liberation/'+k+'.ttf'))
W,H=612,810
out=here.parents[3]/'public/vent/descent/builders/crowns/lattice.pdf'
c=Canvas(str(out),pagesize=(W,H),invariant=True)
c.setTitle('Living lattice | Europa 976 · 05')
ink='#0b2731';deep='#071c25';quiet='#45616b';mint='#93efca';paper='#f6f5ed';teal='#0c705f';orange='#a6441c'
def t(x,y,s,font='Body',size=11,col=ink,right=False):
    c.setFillColor(HexColor(col));c.setFont(font,size)
    (c.drawRightString if right else c.drawString)(x,H-y,str(s))
def rect(x,y,a,b,col):
    c.setFillColor(HexColor(col));c.rect(x,H-y-b,a,b,fill=1,stroke=0)
def para(y,s,x=43,width=526,size=11.5,step=16.5,col=ink):
    for v in simpleSplit(s,'Body',size,width):
        t(x,y,v,'Body',size,col);y+=step
    return y
def title(n,s,dark=False):
    b,f,a=(deep,paper,mint) if dark else (paper,ink,teal)
    rect(0,0,W,H,b)
    t(43,39,'EUROPA 976    /    SPECULATIVE EVOLUTION    05','Mono',10,a)
    t(569,39,f'FIELD NOTES   {n} / 3','Mono',10,a,True)
    t(41,96,s,'Display',37,f)
    rect(43,758,526,.7,a)
    t(43,781,'eu.mino.mobi/vent/descent/builders/crowns/','Mono',9,a)
    c.linkURL('https://eu.mino.mobi/vent/descent/builders/crowns/',(43,22,315,44),relative=0)
    t(569,781,'Hypothetical model  ·  162 MPa','Body',10,f,True)
def heading(y,s):t(43,y,s,'Display',23)
title(1,'Can a tip feel its neighbors?',True)
para(130,'A growing chimney samples four points around its rim. The warm side might face another branch, its own stem or a drifting plume. Which way should the next band grow?',size=13,step=18,col=paper)
c.drawImage(str(frames/'living1095.jpg'),39,H-514,534,337.5)
para(541,'These colonies had the same water, construction rules and initial seed. The control crossed the assumed strength limit at the base on day 708. The other grew toward cooler water and paid for nine fused passages. Four tips survived to year three, all out of room to grow.',col=paper)
t(43,629,'A turn made the difference','Display',23,mint)
para(655,'With no steering, 11 of 20 colonies reached the failure limit under the surge test. Adding fusion alone gave the same count. With cooler-side steering, all 20 stayed below it, with or without fusion. Shorter crowns reduced the leverage of the current. The test imposes a 30 cm/s current and a 50 kPa tensile limit. Both are scenario choices.',col=paper)
c.showPage()
title(2,'What selection kept')
para(129,'In four independent searches, every winning lineage turned toward cooler water. Fusion ranged from zero to 83% of eligible encounters. Switching it off in each winner changed mean surplus by at most 1.3%.')
heading(199,'Three years on twenty matching seeds')
xs=[292,385,478,567]
for x,label in zip(xs,['Steady C','Surge C','Failures','Height']):
    t(x,225,label,'Bold',10,quiet,True)
for i,(k,l) in enumerate([('straight','Neither trait'),('tie','Fusion alone'),('turn','Cool turns alone'),('both','Cool turns + fusion'),('scramble','Random turns + fusion'),('toward','Warm turns + fusion')]):
    y=250+23*i
    if i%2==0:rect(39,y-14,535,21,'#e5ebe3')
    t(43,y,l,'Bold' if k=='turn' else 'Body',11)
    still,storm=sample('quiet',k),sample('storm',k)
    for x,q in zip(xs,[f'{score(still):,.0f}',f'{score(storm):,.0f}',f'{failures(storm)} / 20',f'{mean(float(r["height"]) for r in still):.1f} mm']):
        t(x,y,q,'Mono',10,teal if k=='turn' else ink,True)
para(393,'C is mean accumulated surplus in mmol before the observation ends. Failures use the surge treatment. Height uses steady flow. All cases widen by 5.5% per band with a 35% fork chance and equal nominal area at a fork.',size=10.5,step=14,col=quiet)
heading(468,'Separating warmth from crowding')
para(493,'In steady water the two traits together yielded 4,252 mmol. Randomizing the bearing gave 3,699. With only the stem signal the score fell to 2,755. With the rest of the colony visible to the receptors and the stem removed from the signal it was 4,138. A useful cue can be ambiguous. These artificial signal filters diagnose the model.')
heading(598,'What a fusion buys')
para(623,'Two close walls can pay for a mineral crosslink with an open bore. Water follows the new pressure field, even when a junction reverses the direction of flow. The sleeve also carries axial force between branches. It can unload a limb. It cannot eliminate the total bending moment that must pass through the common root.')
para(711,'An exploratory outcome depends on the score. Selection rewards carbon accrued before failure. It gives no extra credit for height, number of joints or surviving beyond the observation period.',size=10.5,step=14,col=quiet)
c.showPage()
title(3,'Growth stops before life does')
para(128,'In 60 ten-year histories, every colony retained living tissue. In 27, every tip died. In 33, the remaining tips had no clear route. Five further runs continued for 100 years on the same renewed spring.')
heading(196,'The long tail of a living base')
t(569,196,'LIVING BANDS  /  SEED 976','Mono',9,teal,True)
def points(plan):return [r for r in century if r['plan']==plan]
for i,(k,label) in enumerate([('old','Original wall'),('cross','Fused crown'),('tower','Single tower'),('inward','Inward coating'),('open','Outward coating')]):
    series=points(k);y=238+i*32
    t(43,y,label,'Body',11)
    rect(176,y-6,323,1,'#c4d2c8')
    c.setStrokeColor(HexColor(teal));c.setLineWidth(1.45)
    path=c.beginPath()
    for j,r in enumerate(series):
        (path.moveTo if j==0 else path.lineTo)(176+3.23*j,H-y-4+.217*int(r['living']))
    c.drawPath(path)
    t(568,y,series[-1]['living'],'Mono',11,teal,True)
for k in [0,25,50,75,100]:t(176+k*3.23-4,393,str(k),'Mono',9,quiet)
t(43,393,'Years','Mono',9,quiet)
para(421,'Annual samples at the same scale. A stalled band can keep fixing carbon as long as the base remains warm and supplied. These cases protect a thin mineral scaffold, keep the source open and omit weathering, burial, sloughing and new settlers.')
heading(505,'Would a tall chimney break?')
para(530,'The tower averaged 298 mm at year ten. Under steady flow, eight of twelve towers crossed 10 kPa, and none crossed 50 kPa. At 30 cm/s all twelve crossed 50 kPa. The twelve cooler-steering crosscurrent crowns stayed below 50 kPa. The threshold stops a structural forecast. It does not establish whether the broken colony could grow back.')
heading(635,'What is known and what is assumed')
para(659,'The calculation uses Europa’s surface gravity of 1.315 m/s² as an approximation, submerged mineral weight and drag on hollow beams. Ambient pressure acts on both sides of flooded tubes. The thermal cue is a local approximation to mixing. This imagined thermal metabolism, the material strength, the currents and the lifespans have no observational confirmation on Europa.',size=10.8,step=15)
c.save()
