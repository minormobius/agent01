"""Plot the actual trial arrays. All color limits and plotting ranges are fixed."""
import json
from pathlib import Path
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap, LogNorm

here = Path(__file__).resolve().parent
out = here.parents[1] / "public/paper/layers"
trace = json.loads((out / "trace.json").read_text())
n = trace["span"]
cases = trace["cases"]
fields = trace["fields"]
planes = np.fromfile(here / "samples.bin", dtype="<f4").reshape(len(cases), len(fields), n, n)
loss = planes[:, fields.index("loss")]
assert loss.tobytes() == (out / "loss.bin").read_bytes()
assert len(cases) == 32
ink = "#182633"
colors = ["#10152e", "#233d6b", "#247da3", "#5ec8c0", "#f3e9ad", "#ff9258", "#bb354c"]
palette = LinearSegmentedColormap.from_list("thermal", colors)
plt.rcParams.update({"font.size": 10, "text.color": ink, "axes.labelcolor": ink, "axes.edgecolor": ink,
                     "xtick.color": ink, "ytick.color": ink, "axes.titleweight": "bold"})
fig = plt.figure(figsize=(8.2, 4.75))
for i, (name, trial) in enumerate([("Smooth survey", 0), ("Generated ridges", 8)]):
    ax = fig.add_axes([.035 + .485*i, .18, .446, .77])
    im = ax.imshow(loss[trial], norm=LogNorm(.001, 1), cmap=palette, interpolation="nearest")
    ax.axis("off")
    ax.set_title(name, loc="left", fontsize=10, pad=5)
    ax.plot([4, 24], [91, 91], color="white", lw=2)
    ax.text(14, 89, "40 m", color="white", ha="center", fontsize=8, bbox=dict(fc=ink, ec="none", alpha=.75, pad=2))
cbar = fig.colorbar(im, cax=fig.add_axes([.165, .098, .67, .032]), orientation="horizontal")
cbar.set_ticks([.001, .01, .1, 1], labels=["≤0.001", "0.01", "0.1", "≥1"])
cbar.ax.minorticks_off()
cbar.set_label("Gross sublimation  ·  µm of compact ice per Earth year", labelpad=3)
fig.savefig(out / "comparison.png", dpi=210, bbox_inches="tight", pad_inches=.14)
plt.close(fig)

fig, ax = plt.subplots(figsize=(8.2, 3.1))
x = [0, .5, .75, 1]
for seed, color, marker in [(1, "#c04f2a", "o"), (2, "#265bb1", "s"), (3, "#0b7973", "^")]:
    def rate(style, ir):
        return next(c["meanLoss"] for c in cases if c["style"] == style and c["heat"] == .05
                    and (style=="smooth" or c["seed"]==seed) and c["infrared"]==ir)
    y = [100*(rate("shear", ir)/rate("smooth", ir)-1) for ir in x]
    ax.plot(x, y, color=color, label=f"Seed {seed}", marker=marker, ms=7, lw=2.1)
ax.set_xticks(x, [f"{v:.0%}" for v in x])
ax.set_yticks(range(-40, 21, 10), [f"{v}%" for v in range(-40, 21, 10)])
ax.set_ylim(-43, 22)
ax.set_xlabel("Infrared heating from nearby slopes, relative to the Atlas estimate", labelpad=10)
ax.set_title("Change in sublimation relative to the smooth survey", loc="left", pad=11)
ax.set_axisbelow(True)
ax.grid(axis="y", color="#d9e0e7")
ax.axhline(0, color=ink, lw=.95)
ax.legend(loc="upper left", frameon=False, ncols=3)
ax.spines[:].set_visible(False)
ax.tick_params(length=0, pad=7)
fig.savefig(out / "reversal.png", dpi=210, bbox_inches="tight", pad_inches=.17)
plt.close(fig)
