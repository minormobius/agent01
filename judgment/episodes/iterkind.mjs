// iterkind.mjs — what kind of work a commit was, from its subject and the shape of its diff.
//
// Every commit to a site after it launched is a return to it, and returns differ in kind: building
// it out (expand), making what exists work as it should (fix), making it nicer to use (polish), or
// the plumbing of deploys, ownership and catalogues (plumbing). A commit that changes four lines or
// fewer in the site is a "touch": the real work was elsewhere (a link, a nav entry, a catalogue row).
//
// The subjects in this repo are written as prose by the agent ("orb: the Klein bottle as the classic
// bottle", "orb: fix the guess counter"), so keywords carry most of the signal. The order of the
// rules is the precedence: a commit that "fixes the slider on iOS" is a fix, not polish.
export const KINDS = ['expand', 'fix', 'polish', 'plumbing', 'touch'];

const PLUMBING = /take ownership|\bdeploy|wrangler|workflow|\bregistry\b|\bcatalogu|\bregister\b|\bmigrat|\brename|\bmove[sd]? (to|into|under)|claude\.md|instruction file|\breadme|\boauth\b|asset bundle|\broute\b|custom domain|\bdns\b|preflight|regenerat|\bsync\b|\bmerge\b|\bci\b|selftest|\bredirect/i;
const FIX = /\bfix|\bbug|\bbroke|crash|\bthrows?\b|\bthrew\b|no longer|regress|\bwrong\b|was missing|\bmissing\b|overstated|understated|correct(ed|ion|s)?\b|\brestore|\brevert|\bstale\b|\bagain\b|glitch|\bhang|\bleak|flicker|off[- ]by[- ]one|\bstuck\b|\bblank\b|failing silently|fail(s|ed)? to (load|run|build|render|start)|\berror|\bguard|\bhonou?r|said "|backwards|\bso (that )?(it|the|a|an) [\w-]+( [\w-]+)? (works|populates|loads|shows|appears|renders)|the audit findings|the fixes it found/i;
// Not fix words here, though they look like it: "failed", "audit", "actually", "instead of". In this
// repo they mostly mark research reporting a negative result or a revision ("search v2 failed",
// "the literature audit's revisions"), which is building, not repair.
const POLISH = /faster|\bspeed|\bperf\b|performance|\bquicker|\bmobile|\bphone|\bios\b|android|\btouch\b|\btap\b|\blayout|spacing|contrast|dark mode|\ba11y|accessib|readab|legib|font size|tooltip|\bscroll|\bzoom|resiz|\balign|overflow|wording|\bcopy edit|\btidy|clean(er|ed|s)? up|\bpolish|\bsmooth|\bseams?\b|even out|strip(ped|s)? back|simplif|sits under|consisten|keeps up|shareable|\bnicer|\bclearer|\bkeyboard|shortcut|\bfocus\b|\bcontrols?\b|\bsettings?\b|\bcompact|\btighten|\blighter|\bcrisper|\bresponsive|\blegend|\blabels?\b|\bhover/i;

export function kindOf({ subject = '', lines = 0 }) {
  if ((lines ?? 0) <= 4) return 'touch';
  if (PLUMBING.test(subject)) return 'plumbing';
  if (FIX.test(subject)) return 'fix';
  if (POLISH.test(subject)) return 'polish';
  return 'expand';
}

// Known answers, from this repo's own history. `node iterkind.mjs` checks them.
export const CASES = [
  ['orb: the Klein bottle as the classic bottle, with a sliding skin', 120, 'expand'],
  ['orb: fix the guess counter; add a fastest-pure-clears leaderboard', 80, 'fix'],
  ['orb: even out the walls — none under a quarter of the median', 40, 'polish'],
  ['/orb: strip back to "just an orb" + fix the missing-slider on iOS', 64, 'fix'],
  ['clef: 1.5x faster piano renders, from measuring where the time goes', 94, 'polish'],
  ['games: take ownership of the games deploy surface', 3, 'touch'],
  ['bisk: daily collage of the day\'s images; take ownership of the surface', 810, 'plumbing'],
  ['kata/pull: the squeeze from fibre to fibre was overstated; corrected', 20, 'fix'],
  ['jev/swarm: the strafe term was missing, and it is the dominant one', 21, 'fix'],
  ['wormhole: serpents get skeletons — simulated bodies wrapped round the tree', 14, 'expand'],
  ['bismuth lab: the grains slider sits under the shape chips, and stays on the icosahedral tiling, disabled', 8, 'polish'],
  ['torus donut: a press on Strand\'s nanotorus dots no longer throws', 12, 'fix'],
  ['Add folders, wiki-links, and in-app image viewer to Notes', 353, 'expand'],
  ['lab: minomobi.com/miniphim/ redirects to miniphim.minomobi.com until 2027-01-04', 12, 'plumbing'],
  ['lab: the handle is live, and the account-creation ordering was backwards', 30, 'fix'],
  ['/orb: walk into quote embeds so a quote-archive thread populates', 25, 'fix'],
  ['jev plans: search v2 failed (published); v3 registered (market-neutral books, funding)', 200, 'expand'],
  ['four/p1: the literature audit\'s revisions, and Hartree–Fock as a second method (§5.12, §6.6)', 300, 'expand'],
  ['perp: new surface — what a perpetual future actually costs', 400, 'expand'],
  ['lab: poly.pizza 403s the runner — retry, and stop failing silently', 40, 'fix'],
  ['Fix TORUS_R/TORUS_r temporal dead zone — hoist before gravity LUT', 10, 'fix'],
  ['ana/mandelbract: Tan Lei\'s twist; zoom that keeps up; shareable views', 30, 'polish'],
];

if (import.meta.url === `file://${process.argv[1]}`) {
  let bad = 0;
  for (const [subject, lines, want] of CASES) { const got = kindOf({ subject, lines }); if (got !== want) { bad++; console.log('MISS', want, '->', got, '|', subject); } }
  console.log(bad ? `iterkind: ${bad} of ${CASES.length} wrong` : `iterkind: ${CASES.length} known answers ok`);
  process.exit(bad ? 1 : 0);
}
