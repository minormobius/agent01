"""Illustrated field note. Rebuild after experiment.py, assay.py, cousins.py and print.cjs."""
from experiment import *
from publish import site
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
for key,name in [('sans','Sans'),('bold','Sans-Bold'),('mono','SansMono'),('serif','Serif')]:
    pdfmetrics.registerFont(TTFont(key,'/usr/share/fonts/truetype/dejavu/DejaVu'+name+'.ttf'))
c=Canvas(str(site/'tree-notes.pdf'),pagesize=(612,792),invariant=True)
c.setTitle('The vent tree | Europa 976 · Field note 03')
ink='#0e2934';soft='#36535d';sea='#047263';rust='#a94426';faint='#d8e6e7'
paper='#f8fbf9';dark='#06171e';ivory='#fff8e4';mint='#8be6c8';grey='#b1cbd0'
blue='#456fce';red='#cc4a54'
def text(x,y,s,size=10,col=ink,font='sans',side='left'):
    c.setFont(font,size);c.setFillColor(HexColor(col))
    dict(left=c.drawString,center=c.drawCentredString,right=c.drawRightString)[side](x,792-y,str(s))
def box(x,y,w,h,col):
    c.setFillColor(HexColor(col));c.rect(x,792-y-h,w,h,fill=1,stroke=0)
def para(y,s,size=10.8,leading=15.5,x=44,width=524,color=soft):
    line=''
    for word in s.split():
        if pdfmetrics.stringWidth((line+' '+word).strip(),'sans',size)>width:
            text(x,y,line,size,color);y+=leading;line=''
        line=(line+' '+word).strip()
    if line:text(x,y,line,size,color)
    return y
def head(n,section,title):
    box(0,0,612,792,paper)
    box(44,30,7,7,sea)
    text(58,37,'EUROPA 976    /    THE VENT TREE',9,sea,'mono')
    text(568,37,section.upper(),9,rust,'mono','right')
    box(44,51,524,.7,faint);text(42,94,title,26,ink,'serif')
    box(44,744,524,.7,faint);text(44,763,'FIELD NOTE 03     /     SPECULATIVE EVOLUTION',8.7,soft,'mono')
    text(568,763,str(n)+'   /   4',9,soft,'mono','right')
def sub(y,s):text(44,y,s,13,ink,'bold')
def note(y,s):return para(y,s,9.6,13.6)
def row(y,labels,cols,style=False):
    for i,(x,s) in enumerate(zip(cols,labels)):
        text(x,y,s,9.5 if style else 10,sea if style else ink,'bold' if style else 'sans','right' if i else 'left')
    box(44,y+6,524,.6,faint)
def chart(x,y,w,h,series,lo,hi,mid=False):
    X=lambda j:x+w*j/84
    Y=lambda a:y+h*(hi-a)/(hi-lo)
    for a in [-20,0,20] if hi>16 else [-12,0,12]:
        box(x,Y(a),w,.7 if a else 1.3,faint)
        text(x-9,Y(a)+3,f'{a}°',8.8,soft,'mono','right')
    if mid:
        box(X(42),y,1,h,'#aaabad')
        text(X(42)+7,y+7,'Swap after G42',8,rust,'mono')
    for j in range(0,85,14):text(X(j),y+h+14,str(j),8.8,soft,'mono','center')
    for start,values,col in series:
        c.setStrokeColor(HexColor(col));c.setLineWidth(2.1);p=c.beginPath()
        for j,value in enumerate(values):
            (p.lineTo if j else p.moveTo)(X(start+j),792-Y(value))
        c.drawPath(p);c.setFillColor(HexColor(col));c.circle(X(start+len(values)-1),792-Y(values[-1]),3,fill=1,stroke=0)
t=pd.read_csv(here/'trials.csv');u=pd.read_csv(here/'assay-means.csv')
a=u.groupby('name').mean(numeric_only=True)
m=t.groupby('name').mean(numeric_only=True)
box(0,0,612,792,dark)
text(38,39,'EUROPA 976    /    SPECULATIVE EVOLUTION',9,mint,'mono')
text(574,39,'FIELD NOTE  03',9,mint,'mono','right')
text(36,94,'The vent tree',42,ivory,'serif')
text(574,85,'SEED 976   /   G84',10,grey,'mono','right')
c.drawImage(str(here/'cache/tree.png'),37,144,538,538)
text(306,671,'8,065 settlements    ·    88 living colonies    ·    5 founding families',13.8,ivory,'sans','center')
para(703,'A single simulated founder starts at the gold center. Each ring marks 14 generations. Blue and pink branches carry colder and warmer thermal responses. Bright paths reach living colonies at generation 84. The beads identify the six vents. Faint branches left no survivors.',10.2,14.4,44,524,grey)
text(44,766,'A HYPOTHETICAL CLONAL GENEALOGY',8.8,mint,'mono')
text(568,766,'1   /   4',9,grey,'mono','right');c.showPage()
head(2,'Lineage study','One family took two routes')
para(125,'Colony C2169 grew on vent D in generation 23. Seven of its offspring settled. Only two left descendants alive at generation 84. We can follow the exact links from those two daughters to all 23 surviving cousins.')
x,_=load('diverse',976)
z=x[(x.generation==84)&(x.modules>0)]
p=x.parent.to_numpy(int);paths=[z.id.to_numpy(int)]
for _ in range(61):paths.append(p[paths[-1]])
paths=np.array(paths)[::-1]
ends=[]
for v,col in [(1,blue),(3,red)]:
    block=paths[:,(paths[0]==2169)&(z.vent.values==v)]
    means=[x['shift'].values[np.unique(ids)].mean() for ids in block]
    ends.append((23,means,col))
text(44,195,'THERMAL SHIFT OF THE SURVIVING LINES    /    °C',9,sea,'mono')
text(44,218,'C2270   D → A → B',10.6,blue,'bold');text(265,218,'C2261   stayed at D',10.6,red,'bold')
chart(80,234,476,135,ends,-16,16)
note(407,'Each point averages the distinct ancestors of each final group in that generation. The D line stayed on D. The other line reached A at G28 and B at G61. Shared ancestors count once within a group.')
sub(463,'Would the cousins trade places?')
para(487,'The eight B cousins averaged −13.7 °C of thermal shift. The fifteen D cousins averaged +3.0 °C. We put equal numbers of both on fresh walls in each habitat. The B cousins won a narrow advantage at B and lost decisively at D.')
rates=pd.read_csv(here/'cousins.csv').groupby('destination').Bshare.mean()
for j,(v,label) in enumerate([(1,'Vent B'),(3,'Vent D')]):
    y=551+30*j;r=rates[v];text(44,y+13,label,10.4,ink,'bold')
    box(111,y,366*r,18,blue);box(111+366*r,y,366*(1-r),18,red)
    text(119,y+13,f'{100*r:.1f}% B',9.4,ivory,'bold');text(468,y+13,f'{100*(1-r):.1f}% D',9.4,ivory,'bold','right')
note(622,'Share of reproductive carbon packets. We drew eight from each branch with replacement, exchanged their landing patches and repeated the paired test 64 times per habitat. These 256 contests explore one family selected after the run. They do not constitute independent evolutionary histories.')
sub(685,'Find them in the tree')
note(707,'Open Experiments and choose Trace the cousins. Select either daughter, then follow the offspring or inspect a parent. Switch the branch color to Vent to see the moves.')
c.showPage()
head(3,'Replication','The advantage follows the vent')
para(124,'We grew 20 histories under each of six rules. At generation 84 we pitted colonies from sites A and F against each other at both original habitats. With limited exchange each population won at home in all 20 standard histories. After a reversal, both advantages flipped in all 20.')
cols=[44,270,355,455,568]
row(195,['History','Cold wall','Hot wall','Shift F − A','Families'],cols,True)
for j,(k,label) in enumerate([('diverse','Six vents'),('mixed','50% global draws'),('uniform','All vents like D'),('neutral','Neutral inheritance'),('fixed','No mutation'),('reversal','Swap after G42')]):
    row(217+21*j,[label,f'{100*a.AshareOnA[k]:.1f}%',f'{100*a.AshareOnF[k]:.1f}%',f'{m.gap[k]:+.1f} °C',f'{m.families[k]:.2f}'],cols)
note(350,'Both percentages are A’s share of reproductive packets. A and F label sites, even when their conditions change. The shift is the difference between living colonies’ mean thermal traits at G84. Families count first-generation settlers with living descendants. Values are means across histories.')
def curve(name):
    series=[]
    for seed in seeds:
        pop,_=load(name,seed)
        w=pop[pop.modules>0].groupby(['generation','vent'])['shift'].mean().unstack()
        series.append((w[5]-w[0]).reindex(range(1,85)))
    return [0]+pd.DataFrame(series).mean().tolist()
text(44,424,'SHIFT F − A    /    °C',9,sea,'mono')
text(302,424,'Standard',10,sea,'bold');text(393,424,'Reversed',10,rust,'bold');text(485,424,'Mixed',10,blue,'bold')
chart(80,442,476,130,[(0,curve('diverse'),sea),(0,curve('reversal'),rust),(0,curve('mixed'),blue)],-25,25,True)
note(609,'Generations 1–42 are identical for paired standard and reversal histories. One reversal lost every living colony at F in G45–50. Those six means use 19 histories. The initial zero denotes the founder.')
sub(668,'An immigrant refounds vent F')
note(690,'In reversal seed 32652 a single packet from A reached F at G51. Colony C4801 produced 60 packets and filled all 16 slots there in the next generation. All 14 final living colonies at F, 11 more at E and one at B trace back to this settler. Choose Trace C4801 in Experiments.')
c.showPage()
head(4,'Methods & limits','What the vent selects for')
para(124,'The model gives a fictional organism a way to tap a heat gradient, split water and fix carbon. It assumes a maximum conversion of 0.53% of local Carnot work before trait and tissue factors. Its molecular machinery remains hypothetical. There are no observations of life on Europa.')
sub(197,'One carbon budget per colony')
para(220,'A founder with 5 µmol of carbon grows for 32 days. Its offspring compete on six fresh 48 mm chimneys, each with 1,008 sites. Every six hours the model updates the heat budget, water routing, chemistry, growth, loss and local competition for space. A colony can bud identical modules across the wall.')
para(299,'After 16 days the wall resets. Every 5 µmol of remaining carbon, including 25% of shed surplus, funds one settlement packet. Packets are sampled without replacement. Each wall has 16 slots. Each slot has a 2.5% chance of drawing globally in the standard run. The first cohort draws from the founder alone.')
sub(377,'Inherited traits and competing costs')
para(400,'Each offspring has a 24% chance per trait of changing thermal shift, thermal breadth, valve strength, valve threshold or mineral secretion. Broad tolerance lowers peak conversion. Strong valves and heavy mineral deposition cost maintenance. Energy and competition determine packet production. No rule assigns a lineage to a vent.')
sub(478,'How we tested adaptation')
para(501,'For each history we drew eight living endpoint colonies per side with replacement, repeated the draw eight times, tested two habitats and swapped landing positions. This gives 3,840 contests. We averaged packet shares within each history first. Neutral mutations were expressed only in the tests. No-mutation controls tied exactly after position swaps.')
sub(581,'Growth and oxygen can come apart')
para(604,'At G84 standard histories averaged 4,455 living modules, up 15.7% from 3,851 without mutation. Oxygen exported during the final season averaged 4.243 g versus 4.253 g. These nearly equal means give little reason to increase an oxygen budget for future grazers.')
note(683,'The model assumes clonal descent and fresh substrate every generation. The vents differ in several properties at once. These results support local adaptation within those assumptions. They establish neither speciation nor a unique role for temperature. See README.md for equations, settings, data and replay commands.')
c.save()
