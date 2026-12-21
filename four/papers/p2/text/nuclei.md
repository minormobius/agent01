# Which nuclear forces let a four-dimensional universe burn hydrogen

<!-- Paper 4, section 2 (panels 2–5 of the storyboard): the strong window, the weak window, where the plane burns, and the
     burning path. Every double-braced token is read by build.mjs; write numbers as tokens, never by hand. The whole of it,
     with its methods, is supplement S2 (windows.md). -->

Paper 1 fixed the charge law. The nucleus needs two more numbers, and figure 1 lays out the plane of them: the strength
$s$ of the attraction between nucleons, a factor on a borrowed force of fixed shape (Minnesota's), and the weak coupling
$G_4$, Fermi's constant's four-dimensional counterpart. Every constraint the book has computed is drawn on that plane,
each from its own calculation, and each cuts what the last one left. The methods, checks and inputs are in
[supplement S2](windows.html).

**The strong window.** The deuteron binds once $s > {{sDeut}}$. The dineutron binds once
$s > {{sDip}}$ in the same calculation. We take this neutral singlet threshold as a conservative upper edge.
Two protons also repel, so they remain unbound there. Between the two edges the deuteron's binding rises from zero to {{BdTop}} MeV; at
$s = {{sOurs}}$ it binds by {{BdOurs}} MeV, as ours does. These two edges bound the plane's horizontal axis.

**The weak window.** $G_4$ has units of mass$^{-3}$, so nothing fixes its value from ours. The universe's first minutes
turn every neutron that survives them into helium-4, and a weak force too feeble freezes the neutrons out of balance with
the protons while many remain: the universe starts as mostly helium. For each clock of the first minutes (the universe's
age when it is 1 MeV hot, which gravity sets and this paper leaves open) a coloured line in figure 1 marks where exactly
half the hydrogen survives. The lines are flat in $s$ and step down by half a decade in $G_4$ for every decade of the
clock (a slope of {{edgeSlope}}). That is freeze-out's physics: the rate converting neutrons and protons grows as
$G_4^2 T^{2d-1}$ and the expansion as $T^{(d+1)/2}/t_1$, so the freeze-out temperature depends only on $G_4^2 t_1$; at the
edge the frozen neutron fraction is a quarter, $T_f = Q/\ln 3 = {{TfHalf}}$ MeV (computed: {{TfEdge}} MeV). So half the
hydrogen survives only if $G_4 m_e^3$ is within a few orders of ours' $G_F m_e^2$. The weak force "as strong as ours at its
own scale", $G_F/M_W$, leaves a universe of helium. Matched to ours at the electron's energies, $G_4 = G_F/m_e$ ({{gx0}} on
the figure's scale), the neutron lives {{tau0h}} hours and more than half the hydrogen survives for any clock longer than
{{clockMin}} s.

**Where the plane can burn.** In our Sun hydrogen burning starts with $p + p \to d + e^+ + \nu$, which needs the deuteron
to bind by more than the neutron–proton mass difference plus an electron mass, {{ppMin}} MeV. That opens only above
$s = {{sOpen}}$ (figure 1's grey strip). The electron-capturing route $p + e^- + p \to d + \nu$ needs only {{pepMin}} MeV
and opens at $s = {{sPep}}$, so deuterium is still made in the strip, slowly. $p + p$'s weak factor against ours runs from
{{ppRlo}} at $s = 1.5152$ to {{ppRhi}} at 1.85 at the electron-matched $G_4$: four-dimensional phase space grows faster
with the positron's energy, which grows with the deuteron's binding. So the forces trade through $p + p$. A weaker $G_4$
or a weaker $s$ means a slower $p + p$, a hotter core at the same pace, and a climb past helium in place of helium.

At {{nPoints}} points, the {{nStrengths}} strengths where the book's reaction network has been built, the network burns a
core of hydrogen and primordial helium at the temperature where half its hydrogen goes in 4.6 billion years, our Sun's
pace at its centre. This is a map, not a star: it asks what a core burning at that pace makes. {{nHeL}} points end as
helium-4 ({{THeL}} MK); {{nPastL}} climb past helium ({{TPastL}} MK), the hottest cores, at low $s$ and, at $s = 1.65$,
with a weak force several times weaker than the electron-matched one. At the electron-matched $G_4$ a core climbs past
helium only below $s$ ≈ 1.6. Our own forces carried over, the deuteron bound as ours and $G_4 = G_F/m_e$ (figure 1's
star), sit inside every window for any clock longer than {{clockMin}} s, and a core burning at the Sun's pace there ends
{{oursKindL}} at {{oursTL}} MK. Each force is held to within about an order of magnitude of a value set by another: the
strong force by the deuteron, the weak force by the electron, and both together by $p + p$.

![**Figure 1. The strong–weak plane.** Horizontal: the strength $s$ of the nucleon force (Minnesota's attraction scaled
by $s$; the deuteron binds as ours at 1.5152), from the deuteron threshold to just beyond the dashed line at the
dineutron threshold. The charged diproton requires stronger attraction. Vertical: $\log_{10}$ of the weak coupling $G_4$ over $G_F/M_W$. Grey: $p + p \to d\,e^+\nu$ closed
(the deuteron binds by less than {{ppMin}} MeV; above $s$ = {{sPep}} deuterons still come slowly through
$p + e^- + p$). Lines: where the first minutes leave exactly half the hydrogen, one per clock (the universe's age at
1 MeV); above a line, more survives. Points: what a core of hydrogen and primordial helium burns to at the temperature
where half its hydrogen goes in 4.6 billion years (number: that temperature in MK), at the {{nStrengths}} strengths
where the reaction network has been built. Star: our world's forces carried over (the deuteron binds as ours;
$G_4 = G_F/m_e$).](../figures/windows.svg)

**The burning path** (figure 2). Three things make four-dimensional burning unlike ours. First, two helium-4s bind: the
mass-8 nucleus, ceryllium-8, is bound over two helium-4s by {{ceLo}}–{{ceHi}} MeV across the network's strengths, where
our beryllium-8 falls apart. So helium burns with no Hoyle state, and in a hot core protons climb from ceryllium-8 by
capture after capture to elements {{ZPastLo}}–{{ZPastHi}}, while the star is still burning hydrogen. Second, there is no
cycle like our CNO cycle. One step would close it: 5-11, a triton-like cluster on ceryllium-8, taking a proton and
throwing out a helium-4 to give ceryllium-8 back. Treated with every cluster free, in one calculation for all three
nuclei, that step costs at least {{qbNegL}} MeV at $s = 1.5152$, rising to {{qbNegH}} at 1.85. So the would-be catalysts
climb on as ash, and the climb past helium is the cycle unrolled.

Third, the chain always finishes. In the book's own masses the triton-like nucleus 1-3 is bound more strongly than
helium-3, by {{gapLo}}–{{gapHi}} MeV over the network's strengths: ours' measured difference, scaled by the protons'
Coulomb energy in four-dimensional helium-3 against ours, both computed. That is more than the neutron outweighs a
hydrogen atom ({{mnH}} MeV), so helium-3 swallows an electron of the plasma, with a half-life of {{he3CoreLife}} years in
a core at the electron-matched $G_4$, and 1-3 burns with a proton to helium-4. No core is left holding helium-3. The
capture is open at all eight strengths with the book's force, the pinned charge law, our world's calibration and our
particle masses; how fast it goes, and the mass difference at which it would close, depend on how the gap is modelled
([audit A8](audit.html#a8)).

![**Figure 2. The four-dimensional burning path.** The network's main routes. Hydrogen burns to helium-4 by $p + p$ (or
$p + e^- + p$), deuterium and helium-3; helium-3 either meets another or captures an electron to 1-3, which burns with a
proton to helium-4, so the chain always finishes. Two helium-4s bind as ceryllium-8, and in hot cores protons climb from
it by capture. The one step that would close a cycle, 5-11 + p → ceryllium-8 + helium-4, is closed by the energy shown,
so there is no catalytic cycle and the climb ends as ash. Numbers are read from the network and the bound at the
network's strengths.](../figures/path.svg)
