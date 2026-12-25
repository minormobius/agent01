import {chains} from './chains-data.mjs'
import {record,archiveParams} from './records.mjs'
import {testSite} from './chain-test.mjs'
import {lattice} from './lattice.mjs'
import {stripMap} from './archive.mjs'

const $=id=>document.getElementById(id)
const families=[1,2,3,4].map(i=>chains.filter(r=>r.group===i))
const label=(r,i)=>r.yes.includes(i)?'Locked':r.x[i]?'No lock found':'Vacant'
const fact=(i,j)=>'<div><strong>'+i+'</strong><span>'+j+'</span></div>'
export function openChains({modal,seed,choose,download}){
 let r=chains.find(v=>v.seed===seed)||families[3][0],site,G
 const cards=families.map((group,i)=>`<button data-family="${i+1}">
  <b>Family ${i+1}</b><span class="tinygrid">${stripMap(group[0])}</span>
  <small>${group.length} motifs · ${group[0].size} sites</small></button>`).join('')
 modal('Chain test',`
  <p class="lead">Can we interrupt the four-step chain by changing a finite patch of the hexagonal lattice? Pick the first site to change. The test tries every other star, including a vacancy when the site is occupied.</p>
  <div class="families" id="families">${cards}</div>
  <div class="chainbar"><select id="whichMotif" aria-label="Motif in selected family"></select><button class="line" id="seeCell">Base map</button><button class="tint" id="seeTrace">Trace in 3D</button></div>
  <div class="chain-legend"><b id="target"></b><div class="legendkey"><span class="amber">Locked</span><span class="aqua">No lock found</span><span class="empty">Vacant</span></div></div>
  <div id="sitePicker" aria-label="Sites grouped by layer"></div>
  <div class="totals checkboxes" id="outcomes" aria-live="polite"></div>
  <div class="finding" id="explain"></div>
  <details class="methods"><summary>Why one test rules out a finite edit</summary>
  <p>Use the integer coordinates of the lab. If two valid bases differ on finitely many sites, choose a changed site minimizing x + 2y + 4z. All sites with smaller score must still carry their original stars. The test fixes those earlier sites, forbids the original star at the center and leaves the other sites free. No periodicity is imposed on the replacement.</p>
  <p>At each lattice edge both stars must agree on its two incident triangles or both omit it. The test eliminates choices that have no match. An empty set at any site proves a contradiction. Surviving choices mean the test is undecided. Across all 36 motifs the counts of undecided centers were 266, 96 and 0 out of 1,368 at radii 1, 2 and 3.</p>
  <p>The radius counts steps in the full lattice. The test includes all 126 simple seven-cycles plus the empty label. It addresses edits on this fixed set of positions. Off-lattice motions are a separate question.</p></details>
  <details class="methods"><summary>What the all-height search established</summary>
  <p>For the lab’s close-packed model, 277 choices cover every horizontal period with at most 18 lattice positions per layer. A graph of legal successive layers tests every vertical repeat length, including shifted repeats. On each cycle the detector flags at least one third of occupied sites. Outside the isolated minimum cycles, at least five twelfths are flagged.</p>
  <p>Even without a vertical repeat, each occupied layer has a detected center within two layers, counting its own. Trial #10846 attains both the two-layer distance and the five-twelfths fraction. Its six layers contain 4, 10, 10, 10, 10 and 4 occupied sites. The middle two layers account for all 20 detected centers.</p>
  <button class="line" id="seeGap">Inspect #10846</button>
  <p>The 150 minimum cycles give 36 motifs after translations, including the 11 previously archived. They form four families under rotations by multiples of 60°, reflection in the layer and reversing height. Family 4 is new. Each motif is locked. These computer-assisted results await independent review. The infinite problem in 3D is open.</p>
  <button class="line" id="getchains">Download all 36 motifs</button></details>`)
 function check(){
  const result=testSite(r,site,G),hit=result.find(z=>!z.options)
  $('target').textContent='Site '+site+' · '+label(r,site)
  for(const b of $('sitePicker').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.site===site)
  $('outcomes').innerHTML=result.map(z=>fact(z.options?z.options+' left':'Blocked','Radius '+z.radius+' · '+z.volume+' sites')).join('')
  $('explain').innerHTML=hit?`<b>No replacement survives.</b> At radius ${hit.radius}, ${hit.fixed} earlier sites are fixed. Edge agreement rules out every option at relative position (${hit.conflict.join(', ')}). The first change cannot occur here.`:'Local choices remain. This check is inconclusive.'
 }
 function pick(next){
  r=next;G=lattice(r.word,r.a,r.b,r.skew,r.tx,r.ty)
  for(const b of $('families').children)b.setAttribute('aria-pressed',+b.dataset.family===r.group)
  $('whichMotif').innerHTML=families[r.group-1].map(v=>'<option value="'+v.seed+'">#'+v.seed+' · '+v.a+' × '+v.b+' × '+v.word.length+' · shift '+v.skew+'</option>').join('')
  $('whichMotif').value=r.seed
  const H=r.a*r.b
  $('sitePicker').innerHTML=[...r.word].map((letter,z)=>{
   const dots=r.x.slice(z*H,z*H+H).map((v,j)=>{
    const i=j+H*z,title='Site '+i+' · '+label(r,i)
    return '<button type="button" title="'+title+'" aria-label="'+title+'" data-site="'+i+'" class="'+(r.yes.includes(i)?'hot':v?'cool':'vacant')+'"></button>'
   }).join('')
   return '<div><small>'+letter+' · '+(z+1)+'</small><div class="layerdots" style="--cols:'+r.a+'">'+dots+'</div></div>'
  }).join('')
  site=r.seed===400010?29:r.yes[0]
  check()
 }
 $('families').onclick=e=>{const b=e.target.closest('button');if(b)pick(families[+b.dataset.family-1][0])}
 $('sitePicker').onclick=e=>{const b=e.target.closest('button');if(b){site=+b.dataset.site;check()}}
 $('whichMotif').onchange=()=>pick(chains.find(v=>v.seed===+$('whichMotif').value))
 $('seeCell').onclick=()=>choose(archiveParams(r),false)
 $('seeTrace').onclick=()=>choose(archiveParams(r),true)
 $('seeGap').onclick=()=>choose(archiveParams(record(10846)),false)
 $('getchains').onclick=()=>download('seven-chains.json',{motifs:chains})
 pick(r)
}
