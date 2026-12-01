# Abundances over time: the gas a galaxy's stars leave

<!-- Paper 2, section 5: the composition of a galaxy's gas against age, from section 4's aged stars (data/galaxy4.json,
     fusion/tools/galaxy4.mjs; figure 5, figures/galaxy.mjs), with the second generation's lives fed back
     (data/gen2lives.json, fusion/tools/gen2lives4.mjs; data/galaxy4-gen2.json), and the gas by element beside our Sun
     (figure 6, figures/elements.mjs, from compare/data.js). Every double-braced token is read by build.mjs; write numbers
     as tokens, never by hand. -->

Section 4 aged the first stars and said what each returns when it dies. This section puts them in a galaxy and follows its
gas: how fast it gathers elements past helium, which ones, and what happens once the gas holds enough of them to change
the stars it makes. What the stars do is computed. Everything about the galaxy itself (how fast it turns gas into stars,
how much fresh gas falls in, how much is blown out, the spread of star masses) is declared, and each choice is carried as
a band, as section 4 carried how a star ends. The galaxy is at G = {{gxG}}, where the mass ladders were aged. It is
followed twice: first built from first-generation stars alone, then with the gas's own metals slowing the stars it makes.

## 5.1 Results

**How fast the gas fills.** At the middle choice (stars forming from a third of the gas each Gyr, fresh gas falling in
that adds up to as much again as the galaxy starts with on a five-Gyr decline, as much gas blown out as goes into stars,
ours' mass function, cores grown by a quarter after their hydrogen), a galaxy of first-generation stars near our strength
(s ≤ 1.55) has gas that is {{gxZ1}} elements past helium by mass at 1 Gyr, {{gxZ3}} at 3 Gyr and {{gxZ10}} at 10 Gyr (figure
5a). At s = 1.6–1.65 it reaches {{gxZ10b}} by 10 Gyr, at s = 1.7 {{gxZ10c}}, and at s = 1.8, where the stars' burning mostly
stops at helium, {{gxZ10d}}. Over every choice the gas near our strength at 10 Gyr spans {{gxBand10}}. Most of that span is
the galaxy, not the stars: with no gas falling in, the same stars leave the gas at {{gxClosed}}, because what is left of it is
small; with three times as much falling in, {{gxStrong}}; blowing out three times what forms stars, {{gxEta3}}. Of the
stars' own choices only how far a core grows after its hydrogen matters as much: cores that don't grow give {{gxG1}},
because fewer of them explode. A top-heavy mass function gives {{gxAlpha}}, and Schwarzschild's lives in place of Ledoux's
move it by at most {{gxLives}}: the boundary criterion changes when a star dies, and in a galaxy that is gathering metals
for gigayears, hardly what it holds.

**What fills it.** Near our strength the gas's metals are {{gxBandShare}} this world's equilibrium band (elements
{{nseAfter}}, section 4), {{gxRock}} the rock row and {{gxLight}} the light ash of elements 3–16, at 10 Gyr and the middle
choice. At s = 1.6–1.65 the light ash is {{gxLightB}} ({{gxLightBel}}), and at 1.7 {{gxLightC}}. The exploding cores make
the metals; the stars that die without exploding mostly return their unburnt envelopes. Set beside our Sun element by
element (figure 6), the difference is not in degree. Our Sun's metals spread from carbon to lead: our stars burn their way
up to iron, and capture neutrons past it. The four-dimensional gas holds a little light ash, a trace of the rock row, and
the band, with nothing between elements {{gxGapLo}} and {{gxGapHi}}.

**Why the middle is empty, and how empty.** Two of the reasons are computed. Equilibrium burning skips the middle: along
the liquid drop, the binding per nucleon keeps rising almost all the way to the band ({{bpn56}} MeV at mass 56,
{{bpn100}} at 100, {{bpn274}} at 274, against our curve's peak at iron), so an exploding core burns a mass-100 nucleus as
surely as ours burns carbon, and the equilibrium computed over every nucleus to mass 900 leaves less than a part per million
below element {{nseLowest}} before decay. And nothing fills the middle the way our neutron captures fill ours: light nuclei hold equal
numbers of protons and neutrons so hard that stars have no spare neutrons to capture, and the band's nuclei do not split
(fission releases energy only from about element {{fissionZ}}). The rest is the model's reach. Its explosions burn each
core at one density, to equilibrium or a single fusion step, and its stars end in only two ways. A real explosion's
thinner outer layers would leave partly burnt matter between the rock row and the band, and stars heavier than the ones
aged here might burn further or collapse. So the middle is a deep valley whose depth is not yet computed, not a range
of elements that cannot exist. An explosion with a density profile, each layer burnt at its own density, would set it.

**Helium falls as the metals rise.** In ours, a galaxy's gas gains helium along with its metals. Here it loses it: at
s = 1.5152 and the middle choice the gas's helium goes from {{gxY0}} to {{gxY10}} of its mass by 10 Gyr while its metals
rise to {{gxZ10a}}, a change in helium of {{gxDYDZ}} for each unit of metals. An exploding core burns its helium into the
band with the rest of its ash, and what the lighter stars give back is the hydrogen and helium they were born with.

**The gas's metals slow its stars.** A galaxy of first-generation stars is self-consistent only while its gas is nearly
metal-free. Near our strength it passes 1% metals at {{gxEdgeMid}} Gyr at the middle choice ({{gxEdge}} Gyr over every
choice); at s = 1.6–1.65 at {{gxEdgeB}} Gyr; at s = 1.7 in {{gxEdgeC}} choices; at s = 1.8 never. Past that the stars
it makes are born with the band in them, and section 4's first look showed such a star far fainter. Mass ladders of these
second-generation stars, born with the band at 2% and at 10% of their mass, were aged on the same machinery at the two
strengths nearest ours. A star born with 2% of the band takes {{g2r02}} times as long as the same mass born primordial to
burn half its central hydrogen; with 10%, {{g2r10}} times, the lightest stars that still die within a galaxy's lifetime
slowed the most and the heaviest least. Where both generations ran to the end of their central hydrogen, the whole lives
differ by the same factor to within {{g2chk}} ({{g2chkN}} pairs). With those lives, each new star in the galaxy dies on
the life its birth gas gives it (figure 5, dashed). Near our strength the gas then holds {{gx2Z10}} metals at 10 Gyr at the
middle choice, against {{gxZ10}} for first-generation stars alone: {{gx2Less}} less metal in the gas over its first ten
gigayears, because the exploding stars born after the first few gigayears take three to six times longer to return it.
The gas reaches 10% metals at {{gx2Edge01}} Gyr, against {{gxEdge01}}.

**Late on, a shrinking reservoir.** After about 20 Gyr the slower galaxy's gas holds more metals by share, not less:
{{gx2Z30}} at 30 Gyr against {{gxZ30}}. That is not more metal made. By then the gas is {{gxGas20}} of what the galaxy
started with at 20 Gyr and {{gxGas30}} at 30 (figure 5b), and the slower stars die later, into that remnant. The share in
so small a reservoir mostly measures how little gas is left, as the share in a galaxy with nothing falling in does. The
band stays {{gx2Band30}} of the late metals in the slower galaxy, where in the first-generation one the late deaths of
light stars dilute it to {{gxBand30}}.

**What is still not computed.** What a star born with the band gives back when it dies: the slower galaxy returns the
first generation's products from the hydrogen and helium its stars were born with, and their born metals as they were.
How far the stars' cores grow after their hydrogen, carried as $g$. The depth of the valley. And above 10% metals the
slower galaxy's stars keep the 10% ladder's lives, which the dotted line in figure 5 marks as the edge of what it computes.

![**Figure 5. A galaxy's gas, at G = {{gxG}}.** (a) Its share of elements past helium against age, a line per strength of
the nucleon force at the middle choice. Solid: a galaxy of first-generation stars alone; the shaded band spans every
declared choice at the two strengths nearest ours. Past the dashed line at 1% the galaxy's own stars burn more slowly
than the first-generation stars the solid lines are built from. Dashed, at those two strengths: the same galaxy with its
own metals slowing its stars (second-generation stars aged with 2% and 10% of the band), computed to the dotted line at
10%; their returns are still the first generation's. The late steps (s = 1.6 near 30 Gyr, 1.65 near 40, 1.55 and 1.7 past
50) are where each ladder's lightest computed star begins to die; lighter stars are locked away. (b) The gas left, as a
share of the galaxy's starting mass: what the share in (a) is a share of.](../figures/galaxy.svg)

![**Figure 6. What the gas is made of, element by element, beside our Sun.** Each bar is one element by its nuclear
charge, its share of the mass on a log scale from 10^−10^. (a) Our Sun (Asplund et al. 2009 [@asplund2009]), which holds
about nine billion years of our galaxy's stars. (b) The four-dimensional galaxy's gas at 10 Gyr, at s = 1.5152 and the
middle choice, first-generation stars alone (so past 1% metals: the amounts are what first stars alone would make; the
shape is the point). Our stars burn up to the iron peak and capture neutrons past it; four-dimensional stars leave light
ash, a trace of the rock row and the equilibrium band. The empty stretch is where no process in the model makes anything,
which bounds the valley but doesn't measure it.](../figures/elements.svg)

## 5.2 Methods

**The galaxy.** One zone of gas, starting primordial (hydrogen {{gxX0}}, the rest helium, the aged stars' own start).
Stars form at gas/τ, τ = 1 or 3 Gyr, on a mass function $m^{-\alpha}$ (α = 2.35, ours, or 1.9) over 0.25–2.5
M~Ch~, section 4's range; a star lighter than a ladder's lightest aged star is locked away. Fresh primordial gas falls
in at $(A/\tau_\mathrm{in})\,e^{-t/\tau_\mathrm{in}}$, τ~in~ = 5 Gyr, A = 0, 1 or 3; gas leaves as it is at η times the
rate stars form, η = 0, 1 or 3. Mixing is instant.

**The stars.** Each star lives its aged life (Ledoux's edge, or Schwarzschild's as the band's other edge; the returns are
Ledoux's either way) and then returns what section 4 says it returns under the endings carried there: its core grown by
$g$ = 1, 1.25 or 1.5, and, if it doesn't explode, winds taking 3% or 30% of its core's ash. An exploding core's expansion
before it burns is held at 30 times ours (at 30–100 it burns 97–100% to equilibrium, and no galaxy moved between them).
Lives and returns between the ladder's masses are interpolated in ln m over 120 bins, and each bin's stars die evenly over
the lives across its width (a bin dying at one instant turned the first burst's deaths into pulses). A star born with
metals returns its primordial self's products from the hydrogen and helium it was born with, and its born metals as they
were. Steps of 0.02 Gyr, to 60 Gyr.

**The second generation.** Mass ladders at G = 10^−17^, s = 1.5152 (0.5–2.5 M~Ch~) and 1.55 (0.97–4 M~Ch~), each star born
with the equilibrium band at 2% and at 10% of its mass, in its opacity and in its composition, and aged as section 4's
(Ledoux's edge, the energy of contraction, the charge law's plasma). For each, $r$ is the time to burn half the central
hydrogen over the first-generation star's of the same mass. It exists at every mass that halves within 200 Gyr,
including the s = 1.5152 stars whose first-generation lives are lower bounds, and it carries the whole-life ratio
where both are known (above). A star that outlives the 200 Gyr limit is given 200 Gyr, a lower bound past any galaxy here.
In the slower galaxy each step's new stars are split between three born-metal classes, 0, 2% and 10%, linearly in the
gas's metal share (above 10% all in the last), and each class dies on the first-generation lives times $r$, interpolated
in ln m. The first-generation galaxy is the one-class case, and the slower galaxy's code reproduces it to every digit.

**What is not in it.** The stars' lives after their hydrogen, so the time from a star's central hydrogen running out to
its return is taken as nothing; more than one zone, so no radial gradients and no gas returned to a halo and back; stars
outside 0.25–2.5 M~Ch~; and what second-generation stars give back. **Code:** `fusion/tools/galaxy4.mjs` →
`data/galaxy4.json` ({{gxRuns}} galaxies at each strength) and, with `gen2=data/gen2lives.json`, `data/galaxy4-gen2.json`;
`fusion/tools/gen2lives4.mjs` → `data/gen2lives.json`; figures 5 and 6, `figures/galaxy.mjs` and `figures/elements.mjs`.
