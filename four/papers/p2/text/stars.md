# Four-dimensional stars: how long they live, and what they make while they burn

<!-- Paper 4, section 4 (panels 7–10 of the storyboard): gravity and the Sun analogue, the aged lives, burning past helium
     on the main sequence, and where the lives are bounded. Every double-braced token is read by build.mjs; write numbers
     as tokens, never by hand. The zero-age stars in full are supplement S3 (lifetimes.md); the aged stars in full, S4
     (ageing.md). -->

**Gravity, and the Sun analogue.** Gravity is pinned at $1/r$ like the charge law, and its strength is an axis:
{{GList}} times ours. At each strength of gravity and each strength $s$ of the nuclear force the book builds the main
sequence of four-dimensional stars on the network of section 2. {{nSeq}} sequences gave {{nStars}} stars from {{mLo}}
to {{mHi}} Chandrasekhar masses, and long-lived stars are generic: lighter stars burn slower, as ours do, and every
gravity has stars whose zero-age cores take gigayears or more to burn half their hydrogen (figure 3a). The element results
are computed at {{gxG}} of ours, which chooses gravity in effect.

To compare like with like, each $(G, s)$ has a Sun analogue: the star whose zero-age core, held at its temperature and
density, takes as long to burn half its hydrogen as our own zero-age Sun's does on the same code, {{oTh}} Gyr.
{{nSunAll}} sequences have one inside the masses computed. The analogue is a declared stand-in. Our Sun is a
later-generation star, and the four-dimensional analogues are primordial, chosen by a zero-age clock; a true analogue
waits on the molecular work that would say which star a planet like ours needs. From here on every life is an aged life;
the zero-age clock only picks the star ([supplement S3](lifetimes.html)).

![**Figure 3a. Four-dimensional stars that live.** The time a star's core, held at its zero-age central temperature and
density, takes to burn half its hydrogen, against the star's mass in Chandrasekhar masses, at $G$ = 10^−17^ × ours, one
line per strength $s$. Dashed grey: {{oTh}} Gyr, our zero-age Sun's core computed the same way, the clock that picks each
analogue; dotted: 4.6 Gyr.](../figures/lifetimes-a.svg)

**The aged lives.** Aged shell by shell with the charge law's plasma (screening under the pinned $1/r$ and the lens
vacuum's cutoff on light) and the energy of contraction, {{a4n}} of the {{a4grid}} analogues burn half their central
hydrogen, in {{a4min}}–{{a4max}} Gyr (figure 3b).{{a4rest}} Our own Sun, aged on the same machinery, does it in
{{clockAged}} Gyr, so the analogues are {{a4oLo}}–{{a4oHi}} times slower. The slowest sit at the strength nearest ours,
$s$ = 1.5152: {{a4s15}} Gyr from $G$ = 10^−14^ to 10^−20^. Time is not what limits this universe.

![**Figure 3b. The four-dimensional Sun analogues, aged.** For each strength of the nucleon force (horizontal) and each
gravity (a line per $G$, in multiples of ours), the time the centre takes to burn half its hydrogen. Each point is shaded
by how much of the star is past helium when its run ends. A dashed ring marks a run that stops where its stirred core
switches off, a lower bound; the lowest stops just short of half its hydrogen. Where the same star on Schwarzschild's
edge differs by more than 2%, a small diamond on a stem gives it. {{agesDiamonds}} The dashed line is
4.6 Gyr.](../figures/ages.svg)

**Burning past helium on the main sequence.** In our world a Sun-like star makes only helium while it burns hydrogen,
and everything heavier waits for later stages. Near our strength a four-dimensional core climbs past helium while it is
still burning hydrogen (section 2). In the fixed-temperature, fixed-density burns of the zero-age centres,
every analogue at $s \le$ {{sPastAll}} climbs past helium, as do some up to $s$ = {{sPastMax}} at weak gravity.
The climb's captures are as steep in temperature as our CNO cycle: a
fresh core's rate rises as $T^{ {{nuPP4}} }$ where the chain carries it and as $T^{ {{nuHot4}} }$ above 18 MK at
$s$ = 1.5152, against our CNO cycle's $T^{ {{nuCNO3}} }$. So four-dimensional stars have convective cores with no
cycle: {{qcc15}} of the mass in the heaviest star computed at $G$ = 10^−17^ at $s$ = 1.5152, against {{qcc185}} at 1.85,
which never climbs. Summed over each aged analogue's last kept profile, the elements past helium are {{ashA}} of its mass
at $s$ ≤ 1.55 (mostly {{ashAel}}), {{ashB}} at 1.6–1.65, {{ashC}} at 1.7 and at most {{ashDmax}} from 1.75 up, where the
stars burn hydrogen to helium and stop. A saved profile can precede the last step of a run. Of the {{ashAn}} analogues at $s$ ≤ 1.55, {{ashAfin}} reach central hydrogen 10^−3^ (they hold {{ashAdone}}), and
the rest stopped earlier or reached the 200 Gyr limit. It is what the stars hold, not what they return to the gas; what returns depends on how they end (section 5).

**Where the lives are bounded.** Two things in the model set limits on these ages. The first is the edge of a stirred
core, which matters more here than in ours. A core that shrinks leaves a gradient of composition behind it, and if it
later grows it meets that gradient. Schwarzschild's criterion mixes the layers in as soon as they turn unstable, fresh
hydrogen with them; the ages here use a stand-in for Ledoux's, which takes a layer only while its hydrogen is within 0.02
of the core's mixed mean. The stand-in is not shown to be a limit of semiconvective mixing, and overshoot is in neither.
Aged both ways ([S4](ageing.html)), {{bClose}} of {{bN}} stars agree to within 2% in the time to central hydrogen 10^−3^ and the rest are shorter under the stand-in, by up to
{{bBigHi}}: the stars whose cores shrink and regrow. Our own stars move the same way and less.

The second is where the stirred core switches off. At $s$ = 1.5152 the proton captures that stir the core, oitrogen to
pxygen-20, run out of oitrogen; the stirred core vanishes and the centre contracts faster than a structure in complete
equilibrium can follow. The runs stop there for {{a4nStall}} analogues ($G$ = {{a4stGs}}), and {{a4ladN}} of the $s$ = 1.5152 mass
ladder's stars stop at a later switch-off with {{a4ladXc}} of their central hydrogen left. {{a4lateText}} Every age for
those stars is a lower bound and is marked so. Overshoot, absent from these stars as from ours here, would lengthen
the regrowing stars' lives further; the settling of helium, also absent, would shorten them a little, as section 3 found
for our Sun.
