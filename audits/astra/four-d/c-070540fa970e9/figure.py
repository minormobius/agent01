"""Optional illustration of the A10 calibration change. Run after check_ring.py."""
import json,csv
from pathlib import Path
from theory import envelope,lines
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import MultipleLocator, FormatStrFormatter
mpl.rcParams.update({'svg.fonttype':'none','svg.hashsalt':'Astra-A10','font.size':11,'font.family':'DejaVu Sans'})
def csv_rows(name):
    with open(name) as f: return list(csv.DictReader(f))
values=json.loads(Path('theory.json').read_text())['windows']
base,teal,red,grey='#102744','#00756f','#ad3e17','#506284'
fig,axes=plt.subplots(1,2,figsize=(12,5.35),sharey=True)
fig.subplots_adjust(left=.075,right=.973,bottom=.19,top=.75,wspace=.095)
fig.text(.031,.927,'One ring, two measurement windows',size=19,color=base,weight='bold')
for i,(tag,title) in enumerate([('cold','From startup'),('warm','After 600 s')]):
    ax=axes[i]
    data=[r for r in csv_rows('curve.csv') if r['window']==tag+'_grants']
    info=values[tag+'_grants']
    wave=[r for r in csv_rows('wave.csv') if r['window']==tag and r['dt']=='0.025']
    cuts=lines(info['qB'])
    x=sorted({0.,.144}|{(a-u)/(v-b) for _,a,b in cuts for _,u,v in cuts if b!=v and 0<(a-u)/(v-b)<.144})
    t=ax.plot(x,[envelope(k,cuts)[0] for k in x],color=red,lw=2.3,ls='--',label='Triangular theory (T)')[0]
    f=ax.plot([float(r['k']) for r in wave],[float(r['idm_fd']) for r in wave],color=grey,lw=1.8,
              label='Wave model with IDM curve')[0]
    q=ax.plot([float(r['k']) for r in data],[float(r['lit']) for r in data],color=teal,lw=1.5,
       marker='o',markeredgewidth=1,markeredgecolor='white',ms=7.4,label='Microscopic ring')[0]
    ax.set_xlim(0,.144);ax.set_ylim(0,.212)
    ax.xaxis.set_major_locator(MultipleLocator(.02));ax.yaxis.set_major_locator(MultipleLocator(.05))
    for a in (ax.xaxis,ax.yaxis):a.set_major_formatter(FormatStrFormatter('%.2f'))
    ax.grid(axis='y',color='#dde5eb',lw=.9);ax.set_axisbelow(True)
    for s in ('top','right','left'): ax.spines[s].set_visible(False)
    ax.spines['bottom'].set_color('#a7b4c4')
    ax.tick_params(color='#a7b4c4',labelcolor=base,labelsize=10)
    ax.set_title(title+'   ·   effective green %.2f s'%info['G'],loc='left',color=base,pad=11,fontsize=12,weight='bold')
    ax.set_xlabel('Density (cars/m)',color=base,labelpad=6)
    if not i: ax.set_ylabel('Flow per junction (cars/s)',color=base,labelpad=7)
    ax.text(.01,-.29,'Capacity error %+.2f%%    ·    Shape RMS %.2f%%'%(info['capacity_error']*100,info['RMS']*100),
             color=base,transform=ax.transAxes,weight='bold')
fig.legend(handles=[q,t,f],loc='upper left',ncol=3,frameon=False,bbox_to_anchor=(.02,.905),labelcolor=base)
fig.savefig('ring.svg',metadata={'Date':None})
svg=Path('ring.svg')
svg.write_text(''.join(line.rstrip()+'\n' for line in svg.read_text().splitlines()))
