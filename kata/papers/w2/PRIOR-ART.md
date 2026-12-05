# W2 — prior art

What a web search found on 2026-12-04, before any claim of novelty. It was run by a search agent for kata (about 35
queries, English and Japanese) and **is not a literature review**: it did not reach paywalled papers, most
pre-1980 work, or the Russian and German literature. "Opened" means the primary text was read; otherwise only an
abstract or a search summary was seen. Astra should be asked to search independently, as for W1, where the audit
found two papers our search missed.

## What is already published, and must be cited, not claimed

- **Induced drag as an added mass, in our world.** Munk, *The minimum induced drag of aerofoils*, NACA Report 121
  (1921), and *Elements of the wing section theory and of the wing theory*, NACA Report 191 (1924) (both opened).
  Report 191: "The magnitude of the minimum induced drag of a system of wings is easily found from the apparent mass
  ρK of their longitudinal projection in the two-dimensional transverse flow", with D = L² / (4 (ρV²/2) K), which
  is our L² / (2U²M′) with M′ = ρK. Report 121 already treats lift distributed over areas of the front view.
  **So P1's form is Munk's. What W2 adds is the dimension: the transverse flow is three-dimensional, the projection
  is a plate, and its added mass is a disc's.**
- **The disc's added mass**, (8/3)ρa³: Lamb, *Hydrodynamics* (not re-read by the search; ana's solver and ours both
  return it).
- **The operator** with kernel 1/|x − x′|³ on a plane region is classical in crack and screen problems (Sneddon;
  Martin, *Q. Appl. Math.* 54, 1996; snippets only).

## Closest things to W2 itself

- **wxyhly ("Hqak"), "4D World (IX): Aircraft Design"** (2023, updated 2024; opened),
  https://wxyhly-en.github.io/archives/aircraft4d. Qualitative design of a 4D aeroplane: three wings at 120° or a
  revolved wing, three horizontal and "exactly three vertical stabilizers", three engines; says outright that no fluid
  computation was done; suggests a revolved wing "might significantly suppress wingtip vortices". The same author's
  Tesserxel flight simulator (opened) uses hand-tuned lift and drag per component. **This is prior art for the
  aeroplane (ana's P6, P7), and its count of fins differs from the plan's guess of two: that is now a question P7
  must settle, not assume.** ana's pencil count (2026-12-04, `ana/wing4/P7-FINS.md`): two fins suffice for
  stability, three surfaces are needed to command the three rotation planes a fin can act in; P6 will confirm.
- Physics Forums threads by "Hornbein" (2023–24; opened): scaling arguments for 4D flight, "surfaces are 3D", and a
  claim that induced drag would not matter. No wing theory.
- Shashikanth, *Vortex dynamics in R⁴* (J. Math. Phys. 2012) and Khesin, *Symplectic structures and dynamics on
  vortex membranes* (2012): vorticity in 4D lives on two-dimensional membranes. No bodies, no lift (summaries only).
- Kawamura's 4D sphere in a duct (2022; opened): pressure drag only, no incidence, no lift. The 2024 hypercube
  paper could not be found online, so whether it has incidence is unknown.
- ten Bosch, *N-dimensional rigid body dynamics* (SIGGRAPH 2020): rigid bodies only (summary).

## Not found

A lifting-line or lifting-surface theory, or a Kutta–Joukowski statement, above three dimensions. Munk's theorem
stated for a transverse flow of more than two dimensions. An induced-drag formula for a wing with a
two-dimensional span. The crack analogy used for a wing (Mangler's 1951 RAE report on finite-part integrals and
Fabrikant's work were not reached and are the likely places).

## What this does to the plan

- P1 is **Munk's theorem one dimension up**, and the paper says so in its first paragraph on it.
- The novelty claim, if any survives a better search, is narrow: the wing's span is two-dimensional, its least
  induced drag is a disc's added mass, the round planform is best, and (P4) whether a computed flow agrees.
- kata's forecast "P0 finds no published 4D induced-drag formula" (70%) came out as forecast, on a weak search.
