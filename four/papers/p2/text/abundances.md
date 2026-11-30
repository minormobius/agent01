# Abundances over time: the gas a galaxy of first stars leaves

<!-- Paper 2, section 5 (draft, first version): the composition of a galaxy's gas against age, from section 4's aged stars
     (data/galaxy4.json, fusion/tools/galaxy4.mjs; figure 4, figures/galaxy.mjs). Every double-braced token is read by
     build.mjs; write numbers as tokens, never by hand. -->

Section 4 aged the first stars and said what each returns when it dies. This section puts them in a galaxy and follows its
gas: how fast it gathers elements past helium, which ones, and how soon the gas is changed enough that the stars it makes
are no longer the stars section 4 aged. What the stars do is computed. Everything about the galaxy itself (how fast it
turns gas into stars, how much fresh gas falls in, how much is blown out, the spread of star masses) is declared, and each
choice is carried as a band, as section 4 carried how a star ends. The galaxy is at G = {{gxG}}, where the mass ladders
were aged.

**How fast the gas fills.** At the middle choice (stars forming from a third of the gas each Gyr, fresh gas falling in that adds up to as
much again as the galaxy starts with on a five-Gyr decline, as much gas blown out as goes into stars, ours' mass function,
cores grown by a quarter after their hydrogen), the gas near our strength (s ≤ 1.55) is {{gxZ1}} elements past helium by
mass at 1 Gyr, {{gxZ3}} at 3 Gyr and {{gxZ10}} at 10 Gyr, and from there it climbs only slowly. At s = 1.6–1.65 it reaches {{gxZ10b}} by 10 Gyr, at s = 1.7
{{gxZ10c}}, and at s = 1.8, where the stars' burning mostly stops at helium, {{gxZ10d}}. Over every choice the gas near
our strength at 10 Gyr spans {{gxBand10}} (figure 4). Most of that span is the galaxy, not the stars: with no gas falling
in, the same stars leave the gas at {{gxClosed}}, because what is left of it is small; with three times as much falling
in, {{gxStrong}}; blowing out three times what forms stars, {{gxEta3}}. Of the stars' own choices only how far a core grows
after its hydrogen matters as much: cores that don't grow give {{gxG1}}, because fewer of them explode. A top-heavy mass
function gives {{gxAlpha}}, and Schwarzschild's lives in place of Ledoux's move it by at most {{gxLives}}: the
boundary criterion changes when a star dies, and in a galaxy that is gathering metals for gigayears, hardly what it holds.

**What fills it.** Near our strength the gas's metals are {{gxBandShare}} this world's equilibrium band (elements {{nseAfter}},
section 4), {{gxRock}} the rock row and {{gxLight}} the light ash of elements 3–16, at 10 Gyr and the middle
choice. At s = 1.6–1.65 the light ash is {{gxLightB}} ({{gxLightBel}}), and at 1.7 {{gxLightC}}. The exploding cores
make the metals; the stars that die without exploding mostly return their unburnt envelopes.

**Helium falls as the metals rise.** In ours, a galaxy's gas gains helium along with its metals. Here it loses it: at
s = 1.5152 and the middle choice the gas's helium goes from {{gxY0}} to {{gxY10}} of its mass by 10 Gyr while its metals rise to {{gxZ10a}},
a change in helium of {{gxDYDZ}} for each unit of metals. An exploding core burns its helium into the band with the rest
of its ash, and what the lighter stars give back is the hydrogen and helium they were born with.

**Where this stops being computed.** The galaxy here is built from first-generation stars: every star it makes lives and
returns as a primordial one, whatever gas it is born from. That holds only while the gas is nearly metal-free. Section
4's second-generation star, born with the band at 2% of its mass, is {{g2bF2}} times fainter than the first and burns its
hydrogen at {{g2bB2}} of the pace; at 10%, {{g2bF10}} times fainter at {{g2bB10}}. Near our strength the gas passes 1%
metals at {{gxEdgeMid}} Gyr at the middle choice, and at {{gxEdge}} Gyr over every choice. Past that, the galaxy's new
stars burn more slowly than the stars it is built from, so it gathers metals more slowly than shown, and how much more
slowly is not yet computed. At s = 1.6–1.65 the edge comes at {{gxEdgeB}} Gyr at the middle choice; at s = 1.7 the gas
passes it in {{gxEdgeC}} choices; at s = 1.8 never. The curves of figure 4 past the dashed line are what a galaxy
of first stars alone would do, not what this world's galaxy does.

**Next.** Mass ladders of second-generation stars, born with the band at 2% and 10%, are being aged on the same
machinery at the two strengths nearest ours. With their lives and returns the galaxy can feed its own metals back into
its stars, and the question this section is for — how far the gas fills, and how fast, once its stars feel what it holds
— can be answered.

![**A galaxy's gas.** Its share of elements past helium against age at G = {{gxG}}, a line per strength of the nucleon
force at the middle choice. Solid: a galaxy of first-generation stars alone; the shaded band spans every declared choice at
the two strengths nearest ours. Past the dashed line at 1% the galaxy's own stars burn more slowly than the first-generation
stars the solid lines are built from. Dashed, at those two strengths: the same galaxy with its own metals slowing its stars
(second-generation stars aged with 2% and 10% of the band), computed to the dotted line at 10%; their returns are still
the first generation's. The late steps (s = 1.6 near 30 Gyr, 1.65 near 40, 1.55 and 1.7 past 50) are where each ladder's
lightest computed star begins to die; lighter stars are locked away.](../figures/galaxy.svg)

## 5.1 Methods

**The galaxy.** One zone of gas, starting primordial (hydrogen {{gxX0}}, the rest helium, the aged stars' own start).
Stars form at gas/τ, τ = 1 or 3 Gyr, on a mass function $m^{-\alpha}$ (α = 2.35, ours, or 1.9) over 0.25–2.5
M~Ch~, section 4's range; a star lighter than a ladder's lightest aged star is locked away. Fresh primordial gas falls
in at $(A/\tau_\mathrm{in})\,e^{-t/\tau_\mathrm{in}}$, τ~in~ = 5 Gyr, A = 0, 1 or 3; gas leaves as it is at η times the
rate stars form, η = 0, 1 or 3. Mixing is instant.

**The stars.** Each star lives its aged life (Ledoux's edge, or Schwarzschild's as the band's other edge; the returns are
Ledoux's either way) and then returns what section 4 says it returns under the endings carried there: its core grown by
$g$ = 1, 1.25 or 1.5, and, if it doesn't explode, winds taking 3% or 30% of its core's ash. An exploding core's expansion
before it burns is held at 30 times ours (at 30–100 it burns 97–100% to equilibrium, and no galaxy moved between them).
Lives and returns between the ladder's masses are interpolated in ln m over 120 bins. A star born with metals returns its
primordial self's products from the hydrogen and helium it was born with, and its born metals as they were. Steps of
0.02 Gyr, to 60 Gyr.

**What is not in it.** The gas's metals in its own stars (above); the stars' lives after their hydrogen, so the time from
a star's central hydrogen running out to its return is taken as nothing; more than one zone, so no radial gradients and
no gas returned to a halo and back; and stars outside 0.25–2.5 M~Ch~. **Code:** `fusion/tools/galaxy4.mjs` →
`data/galaxy4.json` ({{gxRuns}} galaxies at each strength); figure 4, `figures/galaxy.mjs`.
