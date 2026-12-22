"""Render the note from the paired trials and the four stills from film.cjs."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from summarize import here, csv, read, values, mean, springs, Path, sys
from statistics import median
stills=Path(sys.argv[1])
data=read('trials')
def load(file):
    with (here/file).open() as f:return list(csv.DictReader(f))
equal=load('forks.csv')
ghost=load('clearance.csv')
def score(k,p,rows=data):return mean(values(rows,k,p))/1000
def ratio(x,y):return 100*(x/y-1)
def delta(k,p):return ratio(score(k,p),score(k,'standard'))
def counts(p,r):return sum(x>y for x,y in zip(values(r,'fast',p),values(data,'fast','wide')))
def ghostmean(p):return mean(float(r['harvest'])/1000 for r in ghost if r['plan']==p)
name=['Warm','Weak flow','Low calcium','Crosscurrent','Hot','Cool']
for f,n in [('LiberationSerif-Regular','Display'),('LiberationSans-Regular','Body'),('LiberationSans-Bold','Strong'),('LiberationMono-Regular','Mono')]:
    fm.registerFont(TTFont(n,'/usr/share/fonts/truetype/liberation/'+f+'.ttf'))
w,h=612,810
out=here.parents[2]/'public/vent/descent/builders/wall-notes.pdf'
c=Canvas(str(out),pagesize=(w,h),invariant=True)
c.setTitle('The living wall | Europa 976 · 04')
ink='#0b2731';deep='#071c25';quiet='#476570';mint='#93efca';paper='#f6f5ed';teal='#10705f';orange='#a6441c'
def text(x,y,s,font='Body',size=11,col=ink,right=False):
    c.setFillColor(HexColor(col));c.setFont(font,size)
    (c.drawRightString if right else c.drawString)(x,h-y,str(s))
def box(x,y,a,b,col):
    c.setFillColor(HexColor(col));c.rect(x,h-y-b,a,b,fill=1,stroke=0)
def body(y,s,x=43,width=526,size=11.5,step=16.5,col=ink):
    lines=simpleSplit(s,'Body',size,width)
    for j,v in enumerate(lines):text(x,y+step*j,v,'Body',size,col)
    return y+step*len(lines)
def title(n,t,dark=False):
    b,f,a=(deep,paper,mint) if dark else (paper,ink,teal)
    box(0,0,w,h,b)
    text(43,40,'EUROPA 976    /    SPECULATIVE EVOLUTION    04','Mono',10,a)
    text(569,40,f'FIELD NOTES   {n} / 3','Mono',10,a,True)
    text(41,99,t,'Display',40,f)
    box(43,758,526,.7,a)
    text(43,781,'eu.mino.mobi/vent/descent/builders/','Mono',9,a)
    c.linkURL('https://eu.mino.mobi/vent/descent/builders/',(43,22,280,44),relative=0)
    text(569,781,'Hypothetical model  ·  162 MPa','Body',10,f,True)
def head(y,t):text(43,y,t,'Display',23)
title(1,'The living wall',True)
body(133,'A vent colony faces two directions. It needs the temperature difference inside the mineral and fresh water outside it. What happens when the colony builds the tube between them?',size=13,step=18,col=paper)
for i,(key,t) in enumerate([('living0','Day 0   /   9 mm'),('living420','Day 420'),('living720','Day 720')]):
    x=43+178*i
    c.drawImage(str(stills/(key+'.png')),x,h-353,170,163)
    text(x,375,t,'Mono',10,mint)
body(403,'Warm spring, seed 976. Each view fits the growing colony to the frame. The first new band arrives on day 81.25. By day 720, seven forks support eight living tips on 213 mm of total tube. The crown rises 67.4 mm above the base.',col=paper)
c.drawImage(str(stills/'channel720.png'),321,h-720,248,238)
text(43,503,'The cost of a fork','Display',23,paper)
y=body(532,'A daughter needs its own calcite sleeve and living outer layer. The daughters share the flow that reached their parent. Heat already drawn by the trunk is gone from the water they receive.',width=246,col=paper)
body(y+12,'At day 720, incoming water carries 121 W above the bath temperature. The wall takes 76 W. About 49 milliwatts go to chemical work. The remaining stream carries 45 W out through the tips.',width=246,col=paper)
text(333,735,'Hot inlet    →    cooler tips','Mono',10,mint)
c.showPage()
title(2,'Which resource runs short?')
body(132,'On each spring, we increased hot feed or mineral capture by 20% in separate trials. The score is spare organic carbon at day 720. Each bar shows the change in the mean across 20 matching seeds, with the same starting design.')
for j,(p,label,col) in enumerate([('moreHeat','More hot feed',orange),('moreCapture','More calcite captured',teal)]):
    x=163+j*208
    text(x,209,label,'Strong',11,col)
    for i,(k,lab) in enumerate(zip(springs,name)):
        y=234+i*24
        if j==0:text(43,y,lab,'Body',11)
        v=delta(k,p)
        box(x,y-8,125,8,'#dfe7df')
        box(x+6,y-8,4*.96*v,8,col)
        box(x+6,y-10,.65,12,ink)
        text(x+192,y,'~0%' if abs(v)<.05 else f'{v:+.1f}%','Mono',10,col,True)
body(388,'The weak spring is the only one where extra hot feed wins on average. Changing capture alters the fraction of available calcite deposited. Lowering calcium itself from 5 to 4 mmol/kg at the warm spring reduced mean surplus by 44%.',size=11)
head(462,'The shape of the opening matters')
body(486,'Mean spare carbon in mmol. Each fixed design keeps the same collector and coating traits. Bold marks the highest fixed mean. Search averages three final winners on the same 20 test seeds.',size=11)
xs=[190,257,316,384,451,509,568]
for x,k in zip(xs,['Collar','Narrow','Even','Wide','Fork','Both','Search']):text(x,535,k,'Strong',10,quiet,True)
for i,(k,lab) in enumerate(zip(springs,name)):
    y=558+i*20
    if not i%2:box(40,y-13,532,19,'#e7eae0')
    text(43,y,lab,'Body',10.5)
    vals=[score(k,p) for p in ['collar','narrow','straight','wide','split','spread']]
    vals+=[mean(score(k,'evolved'+str(n)) for n in range(3))]
    for x,v in zip(xs,vals):
        win=v==max(vals[:-1])
        text(x,y,round(v),'Strong' if win else 'Body',10.5,teal if win else ink,True)
body(692,'Collar keeps the original length. Narrow, even and wide change tip radius by −5.5%, 0% and +5.5% per extension. Fork splits at every eligible tip with no taper. Both widens and splits with a 35% chance. The search can change all five construction traits.',size=10.7,step=15,col=quiet)
c.showPage()
title(3,'A fork can fail two ways')
body(132,'A split changes both the flow resistance and the chances of growing into another branch. We separated these effects in the spring with strong crosscurrent. All three plans widen by 5.5% per extension.')
cols=[282,374,477,568]
for x,k in zip(cols,['Area ratio','Mean C','Wins / 20','No clearance']):text(x,205,k,'Strong',10,quiet,True)
for i,(lab,area,score1,wins,alt) in enumerate([
 ('One tube','1.00',score('fast','wide'),'—',ghostmean('wide')),
 ('Two at 81% radius','1.31',score('fast','spread'),counts('spread',data),ghostmean('spread')),
 ('Two at equal total area','1.00',score('fast','spread',equal),counts('spread',equal),ghostmean('equal'))]):
    y=232+24*i
    if i%2==0:box(40,y-15,532,22,'#e7eae0')
    text(43,y,lab,'Strong',11)
    for x,s in zip(cols,[area,round(score1),wins,round(alt)]):text(x,y,s,'Mono',10.5,ink,True)
body(308,'The area ratio compares the two openings to one planned opening before radius limits. Carbon is in mmol. Wins count seeds where a branching plan beats one tube. The last column allows branches to intersect as a diagnostic.',size=10.5,step=14,col=quiet)
head(382,'A few stalled crowns reverse the average')
body(407,'At equal total area, the branching design won 13 pairs but lost 7.4% on average by the ratio of means. Five runs finished with a single live tip and less than 1,400 mmol. When branches could pass through each other, the mean rose above the single tube again. This reversal is sensitive to the clearance rule. Real tissue might bend around obstacles or fuse.')
head(510,'How far into the wall?')
body(535,'In strong crosscurrent, the surface collector averaged 396 mmol, the standard 55% collector 2,167 and the deepest 2,210. In the hot spring all three averaged about 524. A deeper collector raises the accessible temperature. Fresh carbon supply and tissue tolerance can still cap the payoff. The model charges no special cost for reaching deeper.')
head(636,'Scope of the experiment')
body(661,'Three searches per spring used 12 designs, 12 generations and two shared environments per generation. We ran 5,184 training histories, 2,400 held-out comparisons, 240 area controls and 60 clearance checks. These are exploratory scenarios. The thermal metabolism, mineral routing and rigid growth rules are assumptions. The model solves flow through connected pipes. It cannot predict life on Europa.',size=10.8,step=15)
c.save()
print(out)
