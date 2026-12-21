/* Terms a general reader may want explained, each linked to its Wikipedia article at its first appearance on a page
   (build.mjs, after pandoc; outside links, code, maths, headings and the references). [pattern, article title]. Longer
   patterns first where one contains another. The pattern of kata's wire paper (kata/papers/w1/glossary.mjs). Every title
   here answered 200 on 2026-12-02; check a new one before adding it. Left out because the article isn't the sense meant:
   Ledoux_criterion (redirects to Paul Ledoux); not found: Semiconvection, Nuclear_statistical_equilibrium. */
export const TERMS = [
  ["four (?:dimensions of space|spatial dimensions)", "Four-dimensional_space"], ["periodic table", "Periodic_table"],
  ["Gauss's law", "Gauss's_law"], ["fine-structure constant", "Fine-structure_constant"],
  ["strong force", "Strong_interaction"], ["weak force", "Weak_interaction"], ["Fermi's constant", "Fermi's_interaction"],
  ["diprotons?", "Diproton"], ["deuterons?", "Deuterium"], ["first minutes", "Big_Bang_nucleosynthesis"],
  ["proton–proton chains?", "Proton–proton_chain"], ["CNO cycle", "CNO_cycle"], ["Hoyle state", "Hoyle_state"],
  ["helium burning", "Triple-alpha_process"], ["Coulomb barriers?", "Coulomb_barrier"], ["Gamow (?:window|factor)", "Gamow_factor"],
  ["tunnell?ing", "Quantum_tunnelling"], ["Chandrasekhar mass(?:es)?", "Chandrasekhar_limit"],
  ["exploding white dwarfs?", "Type_Ia_supernova"], ["white dwarfs?", "White_dwarf"], ["main sequence", "Main_sequence"],
  ["red giant", "Red_giant"], ["helium flash", "Helium_flash"], ["convective cores?", "Convection_zone"],
  ["Schwarzschild's criterion", "Schwarzschild_criterion"], ["overshoot", "Convective_overshoot"],
  ["Rosseland mean", "Rosseland_mean_opacity"], ["Kramers(?:'s)? (?:opacity )?law", "Kramers'_opacity_law"], ["opacity", "Opacity"],
  ["Debye–Hückel", "Debye–Hückel_theory"], ["Saha", "Saha_ionization_equation"], ["standard solar models?", "Standard_solar_model"],
  ["nuclear statistical equilibrium", "Silicon-burning_process"], ["liquid[- ]drop", "Liquid_drop_model"],
  ["binding per nucleon", "Nuclear_binding_energy"], ["β decays?|beta decays?", "Beta_decay"], ["positron", "Positron_emission"],
  ["electron captures?", "Electron_capture"], ["slow (?:neutron )?capture", "S-process"], ["neutron captures?", "Neutron_capture"],
  ["fission", "Nuclear_fission"], ["spallation", "Cosmic_ray_spallation"], ["iron peak", "Iron_peak"], ["nickel-56", "Nickel-56"],
  ["mass function", "Initial_mass_function"], ["metallicity|metals", "Metallicity"], ["diffusion Monte Carlo", "Diffusion_Monte_Carlo"],
  ["energy of contraction", "Kelvin–Helmholtz_mechanism"], ["polytropes?", "Polytrope"], ["Lane–Emden", "Lane–Emden_equation"],
  ["Fermi–Dirac", "Fermi–Dirac_statistics"], ["Hartree–Fock", "Hartree–Fock_method"], ["degenera(?:te|cy)", "Electron_degeneracy_pressure"],
  ["neutrinos?", "Neutrino"], ["stellar evolution", "Stellar_evolution"], ["nucleosynthesis", "Nucleosynthesis"],
];

/* link each term once per page, at its first appearance, in HTML text not inside a link, code, maths, a heading or the
   references */
export function linkTerms(html) {
  const seen = new Set(), links = [], SKIP = /^<(a|code|math|h[1-6]|pre|script|style)\b/, END = /^<\/(a|code|math|h[1-6]|pre|script|style)>/;
  const cut = html.indexOf('<div id="refs"'), head = cut < 0 ? html : html.slice(0, cut), tail = cut < 0 ? "" : html.slice(cut);
  let depth = 0;
  // a match becomes a numbered placeholder (no letters in it), so a later term can never match inside an earlier link
  const out = head.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith("<")) { if (SKIP.test(part) && !/\/>$/.test(part)) depth++; else if (END.test(part)) depth = Math.max(0, depth - 1); return part; }
    if (depth) return part;
    for (const [pat, title] of TERMS) { if (seen.has(title)) continue; const re = new RegExp("(^|[^A-Za-z-])(" + pat + ")(?![A-Za-z])");
      if (re.test(part)) { seen.add(title); part = part.replace(re, (m, a, b) => `${a}\u0000${links.push([title, b]) - 1}\u0001`); } }
    return part; }).join("");
  return out.replace(/\u0000(\d+)\u0001/g, (m, k) => { const [title, text] = links[+k]; return `<a class="wk" href="https://en.wikipedia.org/wiki/${encodeURI(title)}" title="Wikipedia: ${title.replace(/_/g, " ")}">${text}</a>`; }) + tail;
}
