"""Rebuild the short illustrated krill study from all matched histories."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
import numpy as np
here=Path(__file__).resolve().parent
site=here.parents[2]/'public/vent/field'
rows=np.genfromtxt(here/'shoals.csv',delimiter=',',names=True,dtype=None,encoding='utf-8')
runs={k:np.sort(rows[rows['name']==k],order='seed') for k in np.unique(rows['name'])}
base=runs['control'];default=runs['standard']
assert len(rows)==1344 and np.max(rows['consumerError'])<1e-6
assert all(np.array_equal(v['seed'],976+np.arange(64)*7919) for v in runs.values())
def med(key,k):return np.median(runs[key][k])
for font,key in [('LiberationSans-Regular','r'),('LiberationSans-Bold','b'),('LiberationMono-Bold','m'),('LiberationSerif-Regular','s')]:
 fm.registerFont(TTFont(key,'/usr/share/fonts/truetype/liberation/'+font+'.ttf'))
c=canvas.Canvas(str(site/'krill.pdf'),pagesize=(612,820))
c.setTitle('The first grazers • Europa 976')
ink='#102F35';sea='#0b2330';grey='#46626B';rule='#c7d5cd';green='#115f59';rust='#9b3e21';mint='#83ebcb';coral='#ff9276';white='#f2f5ed'
def line(a,b,x,y,color=rule,l=.6):
 c.setStrokeColor(HexColor(color));c.setLineWidth(l);c.line(a,820-b,x,820-y)
def rect(x,y,w,h,color):
 c.setFillColor(HexColor(color));c.rect(x,820-y-h,w,h,stroke=0,fill=1)
def label(x,y,s,z=11,f='r',t=ink,a=0,url=''):
 w=fm.stringWidth(s,f,z);x-=w*a
 assert x>0 and x+w<612,s
 c.setFillColor(HexColor(t));c.setFont(f,z);c.drawString(x,820-y,s)
 if url:c.linkURL(url,(x,818-y,x+w,820-y+z),thickness=0)
def para(y,s,size=11.5,dy=15):
 words=''
 for a in s.split()+['']:
  if not a or fm.stringWidth(words+' '+a,'r',size)>527:
   label(42,y,words,size);y+=dy;words=a
  else:words=(words+' '+a).strip()
 return y
def page(n,title,tag):
 rect(0,0,612,820,'#f6f4eb');label(42,36,'EUROPA 976    /    THE FIRST GRAZERS',10,'m',rust)
 label(570,36,tag,10,'m',rust,1);line(42,49,570,49);label(42,87,title,31,'s')
 line(42,777,570,777);label(42,797,'SPECULATIVE ECOLOGY   /   SIMULATED TERRACES',9,'m',grey)
 label(570,797,'0%d   /   03'%n,9,'m',grey,1)
page(1,'How many mouths can a forest feed?','THE 600 × 200 m FIELD')
para(114,'A typical simulated field sustained 13,200 one-gram grazers, or 13.2 kg of wet mass. Across 64 paired terrains, the middle 80% of run averages fell between 10.4 and 15.2 kg. These are conditional results for a volcanic scenario. Europa has no confirmed vents or organisms.')
rect(42,170,528,131,sea)
for i,(a,b,d) in enumerate([('1.10 MW','outlet heat','water above 4 °C'),('48.5 kg','spare C per year','about 61 W stored'),('11.9 kg','C eaten per year','about 15 W ingested')]):
 x=56+173*i;label(x,212,a,23,'s',coral if i==2 else mint);label(x,237,b,12,'b',white);label(x,264,d,10,'r',white)
 if i<2:line(x+151,194,x+151,279,'#3b5964')
label(42,337,'Where the energy goes',21,'s')
y=para(358,'The source could deliver 4.19 MW at pristine flow. Thermal losses and mineral constriction leave about 1.10 MW at the mouths. The microscopic lattices intercept about 162 kW. The model fixes 76.6 kg of organic carbon per year. Internal costs and storage leave 48.5 kg of builder surplus.')
y=para(y+10,'Each year the animals can reach 25% of that surplus and 25% of the net oxygen released by the builders. Of 127.5 kg of net oxygen, they use 26.7 kg. Their median consumption is 24.6% of surplus carbon. They leave the established mineral and live tissue intact.')
label(42,518,'Standing mass and annual production',20,'s')
para(541,'The 13.2 kg is the stock present at a typical time. New tissue amounts to 5.2 kg wet mass per year, including replacement of ordinary deaths and starvation losses. Treating this entire amount as available to a predator would ignore those losses.')
para(608,'On the original terrain, seed 976, mean stock is 12.3 kg with 11.2 kg C eaten per year. Mean cover is 90.9% of its ungrazed counterpart. Across all pairs the median cover ratio is 95.7%. Occupied patches and cover are different measures. Cover averages occupied channel fractions across all 96 patches.')
line(42,684,570,684)
label(42,708,'Explore the experiment',12,'b',green,0,'https://eu.mino.mobi/vent/field/?krill=2000&year=90')
para(728,'Select Krill, run a swarm, then adjust food access and retained oxygen independently. Find swarm visits the largest feeding aggregation. The animated swimmers are enlarged examples.',10.5,14)
c.showPage()
page(2,'A larger meal can shrink the swarm','SENSITIVITY')
para(114,'At high oxygen availability, grazing can deplete the supply of future food. When all surplus is accessible, colonies establish less often and cover declines. Each point below is a tested scenario. The connecting lines are visual guides.')
rect(42,169,528,245,sea)
label(57,191,'STANDING WET MASS  /  kg',10,'m',white)
label(558,191,'All net oxygen available',10,'b',mint,1)
X=lambda x:85+444*x/100
Y=lambda x:365-3.35*x
for h in range(0,41,10):
 line(85,Y(h),529,Y(h),'#36525c');label(76,Y(h)+3,str(h),9,'m',white,1)
for x in (25,50,65,75,85,95,100):label(X(x),382,str(x),9,'m',white,.5)
last=None
for v in [25,50,65,75,85,95,100]:
 k='free'+str(v);a,b,d=np.percentile(runs[k]['meanKrill']/1000,[10,50,90]);x=X(v);y=Y(b)
 line(x,Y(a),x,Y(d),'#7d9aa1',2)
 if last:line(*last,x,y,mint,1.7)
 c.setFillColor(HexColor(coral));c.circle(x,820-y,3.6,stroke=0,fill=1)
 last=x,y
label(307,402,'Accessible share of surplus carbon (%)',10,'r',white,.5)
para(433,'Orange dots give medians. Vertical bars span the 10th to 90th percentiles. The best tested results were about 32 kg at 75–85% access. Full access produced only 15.5 kg, with 26% of ungrazed cover remaining. The exact peak depends on the chosen growth and settlement laws.',10.5,14)
cols=[42,337,451,570]
for j,s in enumerate(['SCENARIO','WET kg','C EATEN / YR','COVER RATIO']):label(cols[j],505,s,9,'m',grey,1 if j else 0)
for i,(k,name) in enumerate([('standard','Default · 25% food and 25% oxygen'),('oxygenLow','2% oxygen available'),('limited','100% food and 25% oxygen'),('fast','4× basal activity'),('slow','1× basal activity'),('local','No movement between clusters'),('cool','42% of source warming')]):
 y=528+21*i;v=runs[k];line(42,y-15,570,y-15)
 ref=base if k!='cool' else None
 val='%.1f%%'%(100*np.median(v['cover']/ref['cover'])) if ref is not None else 'n/a'
 for j,t in enumerate([name,'%.2f'%(med(k,'meanKrill')/1000),'%.2f kg'%(med(k,'eatenC')/1000),val]):label(cols[j],y,t,10.4,'r',ink,1 if j else 0)
line(42,663,570,663)
para(684,'One parameter changes at a time unless stated. Ratios compare each run to its matched warm ungrazed control. The cool case lacks a matched cool control here. A fixed 100% removal test without krill prevented all further settlement. Existing colonies could persist until they died.',10.6,14)
para(741,'These outcomes contain substantial uncertainty in the invented ecology. Seed variation captures only the uncertainty in terrain and demographic draws within a scenario.',10.3,13)
c.showPage()
page(3,'How the budget closes','METHODS')
def item(y,title,body):
 label(42,y,title,17,'s')
 return para(y+19,body,11,14)
y=item(121,'1   From hot water to surplus','The field interpolates 630 three-year lattice trials from the previous lab. Multiply annual credit by occupied channels and 12.011 micrograms of carbon per micromole. Convert net oxygen after builder respiration and the reducing sink at 31.998 micrograms per micromole. Heat extraction is limited to local enthalpy. Beyond year three the colony repeats the last annual response. The stipulated fixation cost of 0.48 J per micromole gives the stored-energy equivalents on page one.')
y=item(y+12,'2   An Earth analogue at one gram','Clarke’s basal rate is 0.0813 times wet mass in grams raised to 0.88, in ml O₂ per hour. At twice basal and 0.48 mg C per ml O₂ this costs 0.684 g C per year. We use 80% assimilation, a 10% body carbon fraction, 35% annual replacement demand applied quarterly, 80% synthesis yield and 1.428 mg O₂ per ml at standard conditions. A steady stock needs 0.909 g food C and 2.060 g O₂ per gram of wet mass per year. These conversions do not establish survival at Europan pressure.')
y=item(y+12,'3   Four feeding seasons per year','A single introduction adds 2,000 adult equivalents in year 50. Each quarter 35% can redistribute among the current and adjacent clusters in proportion to capacity. Each cluster pools accessible carbon and oxygen. The smaller resource ceiling sets capacity. The animals pay respiration first. Remaining assimilate can form tissue, with oxygen charged on the portion oxidized. Intake is capped at 5% of body carbon daily. Tissue synthesis is capped at one body mass annually.')
y=item(y+12,'4   A feedback through reproduction','Unmet respiration causes proportional stock loss. No reserves or external oxygen are available. Waste and carcasses leave the budget. Grazing removes only the surplus allocated to reproduction and cover expansion. Each patch contributes in proportion to its surplus. This is a model of mobile cropping, with no biting of standing tissue. It omits oxygen concentrations, toxicity, local turbulent transport, pressure adaptation and explicit predators.')
y=item(y+12,'5   Matched runs','We tested 21 scenarios on 64 seeds from 976 in increments of 7,919. Each lasted 300 years. Summaries use the median of within-run annual means for years 100–299. Cover ratios are paired before taking the median. The archive includes the data and scripts.')
assert y<697,y
line(42,700,570,700)
label(42,722,'Clarke (1983) · Respiration and energy budget',10,'b',green,0,'https://doi.org/10.1007/BF00303172')
label(296,722,'Jager & Ravagnan (2015) · Krill energy model',10,'b',green,0,'https://doi.org/10.3354/meps11098')
label(42,745,'The vent field · Geography and colony rules',10,'b',green,0,'https://eu.mino.mobi/vent/field/field.pdf')
label(296,745,'Living lattice · Builder physiology',10,'b',green,0,'https://eu.mino.mobi/vent/descent/builders/crowns/')
c.showPage();c.save()
