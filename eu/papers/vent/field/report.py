"""Build the illustrated research note from the replay and paired experiments."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
import subprocess,json,numpy as np
root=Path(__file__).resolve().parent
site=root.parents[2]/'public/vent/field'
W,H=612,820
for font,key in [('LiberationSans-Regular','r'),('LiberationSans-Bold','b'),('LiberationMono-Bold','m'),('LiberationSerif-Regular','s')]:
 fm.registerFont(TTFont(key,'/usr/share/fonts/truetype/liberation/'+font+'.ttf'))
def load(k):return np.genfromtxt(root/(k+'.csv'),delimiter=',',names=True)
A,B,C=map(load,['shared','independent','passive'])
assert all(len(x)==64 and np.array_equal(x['seed'],A['seed']) for x in [B,C])
assert np.all(A['ever']>B['ever']) and np.all(A['recolonized']>C['recolonized']) and np.all(A['coverYears']<C['coverYears'])
source="""import {simulate} from './field.mjs';const r=simulate();
console.log(JSON.stringify({x:r.R.sites.map(s=>s.x),v:r.frames.map(f=>f.map(a=>[a.strain,a.cover,a.t>=55&&a.feed>=.01]))}));"""
case=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=site))
out=canvas.Canvas(str(site/'field.pdf'),pagesize=(W,H))
out.setTitle('The vent field • Europa 976')
ink='#0d2b33';sea='#081e29';mid='#405b63';rule='#c7d3cc';green='#0e6762';orange='#9f3e1f';white='#f3f5ed'
def rect(x,y,w,h,c):
 out.setFillColor(HexColor(c));out.rect(x,H-y-h,w,h,stroke=0,fill=1)
def lab(x,y,s,sz=11,f='r',c=ink,align='l',url=''):
 d=fm.stringWidth(s,f,sz);x-=d if align=='r' else d/2 if align=='c' else 0
 assert x>=0 and x+d<612,(x,s,d)
 out.setFillColor(HexColor(c));out.setFont(f,sz);out.drawString(x,H-y,s)
 if url:out.linkURL(url,(x,H-y-2,x+d,H-y+sz),thickness=0)
def para(y,s,w=528,sz=11.5,x=42,dy=15,c=ink):
 l=''
 for a in s.split()+['']:
  if not a or fm.stringWidth(l+' '+a,'r',sz)>w:
   lab(x,y,l,sz,'r',c);y+=dy;l=a
  else:l=(l+' '+a).strip()
 return y
def page(n,title,k):
 rect(0,0,W,H,'#f6f4ec')
 lab(42,37,'EUROPA 976    /    THE VENT FIELD',10,'m',orange)
 lab(570,37,k,10,'m',orange,'r');rect(42,50,528,.7,rule)
 lab(42,89,title,32,'s')
 rect(42,775,528,.7,rule);lab(42,796,'SPECULATIVE ECOLOGY    /    NO DETECTION OF LIFE',9,'m',mid);lab(570,796,'0%d    /    03'%n,9,'m',mid,'r')
page(1,'A field that changes hands','01   /   A SINGLE HISTORY')
para(115,'Six founders enter a 600 × 200 m fault terrace. Three centuries later, colonies have reached 88 of its 96 patches. Just over half the patches remain occupied. No migrants entered from outside.',sz=12)
rect(42,154,528,276,sea)
lab(56,174,'PATCH OCCUPANCY   /   SEED 976',9,'m','#c6dfe1')
for j,(n,col) in enumerate(zip(['Crown','Veil','Spire'],['#71efcd','#ffb965','#e6adff'])):
 lab(403+j*55,174,n,10,'b',col)
colors=[[113,239,205],[255,185,101],[230,173,255]]
from reportlab.lib.utils import ImageReader
from PIL import Image
img=np.zeros((96,301,3),np.uint8)
for j in range(6):
 for z,i in enumerate(sorted(range(16*j,16*j+16),key=lambda a:case['x'][a])):
  for t,row in enumerate(case['v']):
   k,v,ok=row[i]
   img[j*16+z,t]=np.array(colors[k])*(.48+.52*v) if k>=0 else ([35,64,75] if ok else [12,35,44])
image=Image.fromarray(img).resize((1204,576),Image.Resampling.NEAREST)
out.drawImage(ImageReader(image),130,H-396,425,210)
for j,name in enumerate(['West Gate','Rook','The Narrows','Split Rock','Sill','East Gate']):
 lab(121,206+j*35,name,9,'r',white,'r');rect(130,186+j*35,425,1,sea)
for k in range(7):lab(131+69.6*k,415,str(k*50),9,'m','#bce7dc','c')
lab(121,415,'Year',9,'m','#bce7dc','r')
para(449,'Each stripe follows one patch, ordered west to east within a cluster. Color shows lineage, brightness shows cover and dark gaps mark vacancies. The drawing aggregates many millimetre-scale channels.',sz=10,dy=13,c=mid)
lab(42,507,'A four-year vacancy at Split Rock',20,'s')
y=para(529,'Spire occupies D02 until year 53, when the chimney sheds 168 kg of its inherited and newly grown mineral. The colony dies. In year 57 a Crown from C01 settles in the opening, a 105 m jump. The new population lasts 152 years. A second replacement arrives from D05 in year 210.')
assert y<600
for j,(num,txt) in enumerate([('909','settlements'),('865','local losses'),('827','returns'),('105','lineage switches')]):
 x=42+j*135;lab(x,617,num,25,'s',green);lab(x,635,txt,10,'b',mid)
y=para(666,'A return is a settlement on any previously occupied patch. A switch means a different lineage than the previous occupant. Six introductions plus 909 settlements minus 865 losses leave 50 occupied patches at year 300. Regional persistence can conceal rapid local turnover.',sz=11)
lab(42,731,'Replay it',12,'b',green)
para(749,'Open the Field panel, scroll to “Visit D02” and step through the next two events.',sz=10.5)
out.showPage()
page(2,'What changes when vents share water?','02   /   PAIRED TESTS')
para(114,'We ran 12 scenarios on each of 64 synthetic terraces. The comparisons below hold terrain, introductions and random draws constant within each pair. Each run spans 300 years.')
lab(42,169,'Shared minus separate feeds',19,'s')
def item(y,title,vals,note):
 a,b,c=np.percentile(vals,[10,50,90])
 lab(42,y,title,11,'b')
 lab(241,y,('%+.1f'%b).replace('.0','') if b==int(b) else '%+.1f'%b,13,'b',green,'r')
 lab(272,y,'%.1f to %.1f'%(a,c),10,'m',mid)
 lab(570,y,str(sum(vals>0))+' / 64 higher',10,'r',mid,'r')
 rect(42,y+7,528,.6,rule)
lab(42,190,'METRIC',9,'m',mid);lab(241,190,'MEDIAN',9,'m',mid,'r');lab(272,190,'10TH TO 90TH PERCENTILE',9,'m',mid)
item(212,'Patches ever reached',A['ever']-B['ever'],'')
item(235,'Occupied patch-years',A['occupiedYears']-B['occupiedYears'],'')
item(258,'Returns',A['recolonized']-B['recolonized'],'')
para(283,'Connected fractures increased reach on every terrain. Some water diverted from constricted channels to nearby openings. In the independent control, each outlet started with the same flow as its connected counterpart and could only affect its own supply.',sz=11)
lab(42,350,'Active builders minus colonies without feedback',19,'s')
item(373,'Returns',A['recolonized']-C['recolonized'],'')
item(396,'Lineage switches',A['samePatchSwitches']-C['samePatchSwitches'],'')
item(419,'Mean cover, points',(A['coverYears']-C['coverYears'])/288,'')
item(442,'Occupied patch-years',A['occupiedYears']-C['occupiedYears'],'')
para(466,'Both cases share plumbing. In the control the colonies reproduce but add no mineral or hydraulic resistance. Feedback raised turnover and lowered mean cover on all 64 terrains. The effect on total occupancy split evenly. A patch-year means one occupied patch at an annual census in years 0–299.',sz=11)
lab(42,539,'Sensitivity to the invented rules',19,'s')
for j,(key,title) in enumerate([('shared','Baseline'),('short','12 m dispersal scale'),('cool','42% of source warming'),('fastSeal','Twice the passive deposition'),('noSpall','No random spalling'),('sealed','Sealed floor')]):
 v=load(key)
 for i,val in enumerate([title,'%g'%np.median(v['ever']),'%g'%np.median(v['atEnd']),str(sum(v['atEnd']==0))+' / 64']):
  xx=[42,293,407,570][i];al='r' if i else 'l'
  if not j:lab(xx,562,['CASE','REACH','LIVE AT 300','FIELDS LOST'][i],9,'m',mid,al)
  lab(xx,583+20*j,val,10.8,'r',ink,al)
 rect(42,589+20*j,528,.6,rule)
para(709,'Reach and final occupancy are medians in patches. “Fields lost” counts runs with zero occupants in year 300. Percentiles describe variation across chosen seeds. They provide no probability for the real moon.',sz=10.5,c=mid)
out.showPage()
page(3,'From a collar to a community','03   /   METHODS')
def part(y,h,body):
 lab(42,y,h,17,'s')
 return para(y+20,body,sz=11,dy=14)
y=part(122,'Terrain and heat','Six clusters, each with six focused outlets and ten seeps, follow a synthetic fault. Each has a recharge and heating path. Five connections allow lateral flow. A linear pressure solve distributes water every year. The clean system can draw 4.192 MW from a steady buried source, one thousandth of a hypothetical 1% share of 976’s rock heat. The 4 °C water gains up to 195 K. Conductive loss along each outlet increases at low flow. No map of measured Europan bathymetry is available.')
y=part(y+14,'The three builders','We sampled the existing lattice model every year for three years at ten temperatures, seven flow rates and three growth seeds for each of three designs. Crown keeps the original crosscurrent behavior. Veil favors cooler conditions and branching. Spire tolerates warmer conditions and rarely forks. The field interpolates survival, surplus, mineral retention and flow resistance from 630 trials. Older patches reuse the third-year response. A patch can hold many collars of one design.')
y=part(y+14,'Recruitment and loss','The two strongest initially open non-relict chimneys in each of clusters B, C and D receive the founders. Annual surplus drives dispersal. Settlement favors nearby openings and eastward movement. A stochastic competition chooses one parent for each vacant patch. Inlet conditions filter survival. Mineral builds up in throats. Random spalling and a height limit can remove stone and kill a colony. The cause labels for metabolic losses are diagnostic categories.')
y=part(y+14,'A direct intervention','Seal B01 in year 35 of seed 976. Its 40.43 g/s flow stops. The network immediately redistributes 20.49 g/s to other openings. Total flow drops 19.94 g/s. With separate feeders the other openings see zero immediate change. Later ecological outcomes can differ because the descendants also move.')
y=part(y+14,'Where the assumptions matter','The model prescribes one persistent heat source, rock properties, a transport kernel and construction rules. Relief places the outlets visually. A six-node circuit approximates the subsurface. It does not solve porous flow in three dimensions or local ocean turbulence. These life histories are conditional on a speculative metabolism. They cannot establish vent occurrence, biomass or habitable area on Europa.')
assert y<681,y
rect(42,683,528,.7,rule)
for j,(label,url) in enumerate([('Kelley et al. 2012   /   Mothra','https://doi.org/10.5670/oceanog.2012.03'),('Fisher et al. 2024   /   Low gravity','https://doi.org/10.1029/2023JE008202'),('Green et al. 2025   /   Melt ascent','https://doi.org/10.1038/s41550-025-02508-8'),('Byrne et al. 2026   /   Fault activity','https://doi.org/10.1038/s41467-025-67151-3'),('Inventing Europa   /   Planetary scenario','https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/'),('Living lattice   /   Individual growth','https://eu.mino.mobi/vent/descent/builders/crowns/')]):
 lab(42+(j%2)*271,707+(j//2)*21,label,10,'b',green,url=url)
out.showPage();out.save()
