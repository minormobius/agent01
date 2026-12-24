"""Render figures from the browser solver. Run with Python 3, NumPy and Matplotlib."""
import csv
from pathlib import Path
from subprocess import check_output

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import numpy as np

HERE = Path(__file__).resolve().parent

def read(name):
    with (HERE / (name + ".csv")).open() as source:
        return list(csv.DictReader(source))

def save(fig, name):
    fig.savefig(HERE / (name + ".png"), dpi=230, bbox_inches="tight", pad_inches=0.07)
    plt.close(fig)

plt.rcParams.update({
    "font.size": 9, "axes.labelsize": 9, "axes.titleweight": "bold",
    "axes.spines.right": False, "axes.spines.top": False,
    "axes.edgecolor": "#9aabb2", "text.color": "#142c40",
    "axes.labelcolor": "#142c40", "xtick.color": "#355063",
    "ytick.color": "#355063", "legend.frameon": False,
})

history = read("histories")
runs = {r["name"]: r for r in read("experiments")}

def data(name, key):
    return np.array([float(r[key]) for r in history if r["name"] == name])

fig, axs = plt.subplots(2, 2, figsize=(7.3, 4.45), sharex=True)
fig.subplots_adjust(hspace=.35, wspace=.29, top=.83)
cases = [("reference","Reference","#106998","-"), ("quiet","Weak tides","#798692",":"),
         ("active","Hot start","#c44c1a","-"), ("late","Late tides","#158575","--")]
for ax,k,title in zip(axs.flat,["rock_K","core_radius_km","ice_km","ocean_km"],
                     ["A    Rock temperature (K)","B    Core radius (km)",
                      "C    Ice thickness (km)","D    Ocean thickness (km)"]):
    ax.set_title(title, loc="left", fontsize=10)
    ax.grid(axis="y", color="#dde5eb", linewidth=.65)
    if k=="ice_km":
        ax.axhspan(19,39, color="#dbe8f6",alpha=.62)
    for case,label,color,style in cases:
        ax.plot(data(case,"time_Myr")/1000, data(case,k),style,color=color,label=label,lw=1.7)
    ax.set_xlim(0,4.5)
    ax.set_xticks([0,1,2,3,4,4.5],["0","1","2","3","4","4.5"])
    ax.set_ylim(bottom=-.02*ax.get_ylim()[1])
for ax in axs[1]:
    ax.set_xlabel("Time since assembly (Gyr)")
fig.legend(*axs[0,0].get_legend_handles_labels(),loc="upper center",ncol=4)
save(fig,"histories")

fig,(ax,bx)=plt.subplots(1,2,figsize=(7.3,2.6),gridspec_kw={"width_ratios":[1.26,1]})
fig.subplots_adjust(wspace=.35)
for name,title,color,style in [("early","Early tides","#006b8f","-"),("delayed","Late tides","#b65014","--")]:
    ax.plot(data(name,"time_Myr")/1000,data(name,"ocean_km"),style,lw=2,color=color,label=title)
    t=float(runs[name]["ocean_Myr"])/1000
    ax.plot(t,1,"o",color=color,ms=4,clip_on=False)
    ax.text(t+.05,8,f"{t:.3f}",color=color,fontsize=8)
ax.set(xlim=(0,4.5),ylim=(-1,123),ylabel="Liquid thickness (km)",xlabel="Time since assembly (Gyr)")
ax.grid(axis="y",color="#e0e8ed")
ax.legend(loc="upper left",fontsize=8)
ax.set_title("A    Paired ocean histories",loc="left",fontsize=10)
sweep=read("sensitivity")
for a,b in zip(sweep[::2],sweep[1::2]):
    yes=a["screen"]==b["screen"]=="1"
    mark=a["water"]=="8.1" and a["bound"]=="20"
    bx.scatter(float(a["water"]),float(a["bound"]),s=51,marker="s",
               color="#138575" if yes else "#d7e2e8",edgecolors="#17364b" if mark else "none",lw=1.25)
bx.set(xlabel="Water (wt% of moon)",ylabel="Initially bound (%)",xlim=(6.9,8.6),ylim=(12,43))
bx.set_xticks([7,7.5,8,8.5])
bx.set_yticks([15,20,25,30,35,40])
bx.set_title("B    Both endpoints in range",loc="left",fontsize=10)
save(fig,"pairs")

fields=np.frombuffer(check_output(["node",str(HERE/"build.mjs"),"--fields"]),dtype=np.float32).reshape((2,270,540))
fig,axs=plt.subplots(1,2,figsize=(7.3,2.85))
fig.subplots_adjust(wspace=.17)
for ax,values,title,colors in zip(axs,fields,["A    Rock surface","B    Ice underside"],
    [["#002445","#1d7887","#c7d2bf","#cf8b4d","#7d3324"],
     ["#1b265e","#316bad","#9ed7df","#f2eeb8","#dca661"]]):
    lim=float(np.max(abs(values)))
    chart=ax.imshow(values,extent=(-180,180,-90,90),vmin=-lim,vmax=lim,cmap=LinearSegmentedColormap.from_list("Europa",colors))
    ax.set_title(title,loc="left",fontsize=10)
    ax.set_xticks([-180,-90,0,90,180])
    ax.set_yticks([-60,0,60])
    ax.tick_params(labelsize=8)
    label=fig.colorbar(chart,ax=ax,location="bottom",pad=.23,shrink=.87,aspect=27)
    label.set_label("Height from mean (km)",fontsize=8)
    label.ax.tick_params(labelsize=8)
save(fig,"interfaces")
