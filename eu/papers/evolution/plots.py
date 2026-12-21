"""Paper figures for circulation, the paired draws and the heat interruption."""
from pathlib import Path
from subprocess import check_output

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, TwoSlopeNorm
from matplotlib.patches import Rectangle
import numpy as np
import pandas as pd

here = Path(__file__).resolve().parent
blue, teal, orange, navy = "#096e98", "#108979", "#be4f19", "#142d44"
plt.rcParams.update({
    "font.size": 9, "axes.labelsize": 9, "axes.titleweight": "bold",
    "axes.spines.right": False, "axes.spines.top": False, "axes.titlesize": 10,
    "axes.edgecolor": "#9aabb2", "text.color": navy, "axes.labelcolor": navy,
    "xtick.color": "#355063", "ytick.color": "#355063", "legend.frameon": False,
})


def save(fig, name):
    fig.savefig(here / (name + ".png"), dpi=230, bbox_inches="tight", pad_inches=.075)
    plt.close(fig)


def maps():
    fields = np.frombuffer(check_output(["node", str(here / "maps.mjs")]),
                           dtype=np.float32).reshape(2, 5, 90, 180)
    x, y = np.arange(-179, 180, 2), np.arange(-89, 90, 2)
    fig, ax = plt.subplots(2, 2, figsize=(7.4, 4.6))
    fig.subplots_adjust(wspace=.16, hspace=.35, right=.89)
    speed = LinearSegmentedColormap.from_list("Speed", ["#061833", "#084b77", "#159ca6", "#8bdbc5", "#ffda77"])
    change = LinearSegmentedColormap.from_list("Bed", ["#a53b16", "#f89356", "#f2f2e9", "#66c9bc", "#13556d"])
    for j, (label, data) in enumerate(zip(["Early onset", "Late onset"], fields)):
        a, b = ax[:, j]
        p = a.imshow(data[0]*100, extent=(-180, 180, -90, 90), cmap=speed, vmin=0, vmax=1.6)
        a.streamplot(x, y, data[1, ::-1]/np.cos(np.deg2rad(y))[:, None], data[2, ::-1],
                     color="#ffffffb0", linewidth=.45, arrowsize=.45, density=(1.1,.64))
        a.add_patch(Rectangle((84, 12), 84, 42, edgecolor="#ffb35e", linewidth=1.05, fill=False))
        a.set(xticks=[-180,-90,0,90,180], yticks=[-60,0,60], xlim=(-180,180), ylim=(-90,90))
        a.set_title("AB"[j]+"    "+label+" · speed", loc="left")
        q = b.imshow(data[3], extent=(-180, 180, -90, 90), cmap=change,
                     norm=TwoSlopeNorm(0, -10, 31), interpolation="nearest")
        b.set(xlim=(84,168),ylim=(12,54),xticks=[90,110,130,150],yticks=[20,30,40,50])
        b.set_title("CD"[j]+"    Net bed change", loc="left")
        b.set_xlabel("Longitude (°E)")
        for panel in (a,b):
            panel.tick_params(labelsize=8)
            if j==0:
                panel.set_ylabel("Latitude (°N)")
    for a, chart, unit, ticks in [(ax[0,1],p,"cm/s",[0,.4,.8,1.2,1.6]),(ax[1,1],q,"m",[-10,-5,0,15,30])]:
        pos = a.get_position()
        cax=fig.add_axes([pos.x1+.022,pos.y0,.014,pos.height])
        bar=fig.colorbar(chart,cax=cax,ticks=ticks)
        bar.ax.tick_params(labelsize=8)
        bar.ax.set_title(unit,fontsize=8)
    save(fig,"flow")


def freeze():
    d=pd.read_csv(here/"thermal.csv").merge(pd.read_csv(here/"stress.csv"),on="id")
    a=d.query("at_cut_ocean_km>0")
    pair=a.query("early_pass==1 and late_pass==1")
    fig,(x,y)=plt.subplots(1,2,figsize=(7.4,2.8))
    fig.subplots_adjust(wspace=.32)
    x.axvline(1,ls="--",color=orange,lw=1.2)
    for samples,color,name in [(a,"#8297a5","All wet"),(pair,blue,"Both pass")]:
        x.scatter(samples.rock_support,100*samples.cut_500_fraction,s=5,alpha=.62,color=color,linewidths=0,label=name,clip_on=False)
    x.set(xlim=(0,3.6),ylim=(-3,83),xlabel="Rock power / loss through full ice shell",ylabel="Liquid remaining (%)",yticks=[0,20,40,60,80])
    x.legend(loc="lower right",markerscale=2.6,fontsize=8,handletextpad=.2)
    x.set_title("A    After 500 Myr without tides",loc="left")
    y.plot([0,80],[0,80],color="#acb7bc",ls="--",lw=1)
    y.scatter(100*pair.cut_500_fraction,100*pair.strong_loss_fraction,color=teal,alpha=.7,s=6,linewidths=0)
    y.set(xlim=(0,80),ylim=(-3,83),xlabel="Standard heat loss (%)",ylabel="Twice the heat loss (%)",yticks=[0,20,40,60,80])
    y.text(.06,.9,"Equal retention",color="#5e7783",transform=y.transAxes,fontsize=8)
    y.annotate("",(59,59),(44,70),arrowprops={"arrowstyle":"->","color":"#75838c"})
    y.set_title("B    Liquid remaining in 540 cases",loc="left")
    save(fig,"freeze")


def transport():
    d=pd.read_csv(here/"circulation.csv")
    a=d.query("law=='fixed' and onset==0.5").set_index("id")
    b=d.query("law=='fixed' and onset==3.5").set_index("id")
    fig,(x,y)=plt.subplots(1,2,figsize=(7.4,2.7))
    fig.subplots_adjust(wspace=.35)
    x.plot([0,12],[0,12],"--",lw=1,color="#8c9ca5")
    for mask,colour,name in [(a.cap_hit==1,orange,"Storage limit reached"),(a.cap_hit==0,blue,"Below limit")]:
        x.scatter(a.loc[mask,"export_m"],b.loc[mask,"export_m"],s=13,alpha=.8,linewidths=0,color=colour,label=name)
    x.set(xlabel="Early onset (m)",ylabel="Late onset (m)",xlim=(0,12),ylim=(0,12),xticks=[0,3,6,9,12],yticks=[0,3,6,9,12])
    x.legend(loc="upper left",fontsize=8,handletextpad=.2)
    x.set_title("A    Mean cumulative export",loc="left")
    diffs=[(b.rms_cm_s-a.rms_cm_s),(b.matched_rms_cm_s-a.rms_cm_s)]
    y.axhline(0,ls="--",lw=1,color=orange)
    for i,(v,colour) in enumerate(zip(diffs,[blue,teal])):
        # Offsets only separate the symbols, using a fixed permutation.
        jitter=np.random.default_rng(1610).uniform(-.24,.24,len(v))
        y.scatter(i+jitter,v,s=9,color=colour,linewidths=0,alpha=.65)
        y.plot([i-.29,i+.29],[np.median(v)]*2,color=navy,lw=2)
    y.set(ylabel="Late minus early (cm/s)",xlim=(-.52,1.52),xticks=[0,1],xticklabels=["Original roof","Matched dose"],ylim=(-.028,.13))
    y.set_title("B    Change in RMS speed",loc="left")
    save(fig,"exchange")


if __name__ == "__main__":
    maps()
    freeze()
    transport()
