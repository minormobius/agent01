import {catalog} from './catalog.mjs'
import {archiveParams,names} from './records.mjs'
import {family} from './lattice.mjs'
import {icon} from './icons.mjs'

const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-US')
const ratio=r=>r.locked/r.sites
const filters={text:'',rank:'',type:'',sort:'locks',page:0}
const size=11
export function selectRows({text,rank,type,sort}){
 const query=text.trim().replace(/^#/,'').toUpperCase()
 const cmp={
  locks:(a,b)=>ratio(a)-ratio(b)||a.size-b.size,
  size:(a,b)=>a.size-b.size||ratio(a)-ratio(b),
  runs:(a,b)=>b.runs-a.runs,
  layers:(a,b)=>a.word.length-b.word.length||a.word.localeCompare(b.word)
 }
 return catalog.rows.filter(r=>
  (!query||String(r.seed).includes(query)||r.word.includes(query))&&
  (!rank||r.rank===Number(rank))&&
  (!type||(type==='escape'?r.locked===0:family(r.word)===type))
 ).sort(cmp[sort])
}
// Each block of dots is a single layer. Left-to-right follows x then y.
export function stripMap(r){
 const locks=new Set(r.yes),A=r.a*r.b
 const pitch=Math.min(6.4,40/(r.b+1))
 const gap=Math.min(8,280/r.word.length/2)
 let W=r.word.length*(r.a*pitch+gap),H=(r.b+1.2)*pitch
 let img='<svg aria-hidden="true" viewBox="0 0 '+W+' '+H+'">'
 for(let i=0;i<r.x.length;i++){
  const x=(Math.floor(i/A)*(r.a*pitch+gap)+(i%r.a+.6)*pitch)
  const y=(Math.floor(i/r.a)%r.b+1.1)*pitch
  const c=locks.has(i)?'#ffb36c':r.x[i]?'#53d8d0':'#434a60'
  img+='<circle cx="'+x+'" cy="'+y+'" r="'+pitch*(r.x[i] ? .37 : .24)+'" fill="'+c+'"/>'
 }
 return img+'</svg>'
}
export function openArchive({modal,download,chainPanel,choose,current}){
 const {rows,batches}=catalog,sum=k=>batches.reduce((s,b)=>s+(b[k]||0),0)
 const free=rows.filter(r=>!r.locked).length
 const data=batches.map(b=>'<tr><td>'+names[b.batch]+'</td><td>'+fmt(b.trials)+'</td><td>'+fmt(b.solved||0)+'</td><td>'+fmt(b.budget||0)+'</td><td>'+fmt((b.absent||b.closed||0))+'</td></tr>').join('')
 const stats=[[sum('trials'),'Searches'],[sum('solved'),'Bases incl. repeats'],[rows.length,'Motifs'],[free,'Escapes']]
 modal('Scan archive',`
  <div class="totals">${stats.map(([n,label])=>'<div><strong>'+fmt(n)+'</strong><span>'+label+'</span></div>').join('')}</div>
  <p class="lead">${free?'Escapes passed the wheel detector. They still need stronger tests.':'Every solved base triggered the detector. These are locked examples for comparison.'} Open a motif to rotate its lock map and try growing a sheet.</p>
  <div class="finding" id="extra"><span><b>Can the four-step chain break?</b><br>A separate search covering all repeat heights found 36 minimum motifs in four families.</span><button id="openChains" class="tint">Test a break</button></div>
  <details class="methods"><summary>Search coverage and limits</summary>
   <div class="methodtable"><table><thead><tr><th>Pass</th><th>Searches</th><th>Bases</th><th>Limit</th><th>Closed</th></tr></thead><tbody>${data}</tbody></table></div>
   <p>The first pass tested 115 cyclic words of length 2–12 and 100 horizontal cells per word. Then 614 productive cells got 48 more seeds each. Both passes allowed 1,200 nodes. The next passes skipped branches containing a known locked wheel and tried up to 6,000 nodes per original cell or 1,000 per shifted stack.</p>
   <p>For each of the 115 words, the 3 × 3 passes covered three horizontal shifts and nine vertical offsets at every inequivalent starting layer under translation. The second 3 × 3 pass also ran without early pruning. Every one of its 29,484 completed assignments contained a previously verified lock. That cross-check is excluded from the totals.</p>
   <p>Limit counts unfinished searches. Closed counts exhausted searches at the selected origin with no retained assignment, including pruned branches. The 3 × 3 hexagonal pass kept every solution, so one search can yield many bases. Its trial numbers start at 200001 and identify stored assignments.</p>
   <p>Each motif groups connected surfaces that agree after translation, including copies in larger cells. Rotations and reflections can still appear separately. Counts describe this search, which deliberately revisited promising cells. A detector miss at one site says nothing about larger obstructions or infinite growth.</p>
  </details>
  <div class="archivefilters">
   <input id="match" type="search" placeholder="Stack or trial #" aria-label="Filter by layer sequence or trial number">
   <select id="familyFilter" aria-label="Stack or outcome"><option value="">All stacks</option><option value="HCP">Hexagonal</option><option value="FCC">Cubic</option><option value="Mixed">Mixed</option><option value="escape">Escapes only</option></select>
   <select id="rankFilter" aria-label="Translation rank"><option value="">All ranks</option><option value="3">Rank 3</option><option value="2">Rank 2</option></select>
   <select id="sortBy" aria-label="Sort motifs"><option value="locks">Lowest lock %</option><option value="size">Smallest motif</option><option value="runs">Most frequent</option><option value="layers">Fewest layers</option></select>
  </div>
  <div class="listtop"><div class="legendkey"><span class="amber">Locked</span><span class="aqua">No lock found</span><span class="empty">Empty</span></div><button id="getdata"><i>${icon('download')}</i>JSON</button></div>
  <div class="pager"><span id="resultcount" role="status"></span><button class="line" id="backpage" aria-label="Previous page">Previous</button><button class="line" id="nextpage" aria-label="Next page">Next</button></div>
  <div id="motifs"></div>`)
 $('openChains').onclick=()=>chainPanel()
 function render(){
  const list=selectRows(filters),start=filters.page*size
  $('backpage').disabled=!start;$('nextpage').disabled=start+size>=list.length
  $('resultcount').textContent=list.length?(start+1)+'–'+Math.min(start+size,list.length)+' of '+list.length+' motifs':'No matches'
  $('motifs').replaceChildren()
  if(!list.length){
   $('motifs').innerHTML='<p>'+(filters.type==='escape'&&!free?'No solved base escaped the detector.':'Try changing a filter.')+'</p>'
   return
  }
  for(let r of list.slice(start,start+size)){
   let b=document.createElement('button')
   b.className='motif'+(current?.archive&&current.seed===r.seed?' selected':'')
   const shift=(r.tx||r.ty)?' · stack shift ('+r.tx+', '+r.ty+')':''
   b.title=r.word+' · '+r.a+' × '+r.b+' · shift '+r.skew+shift+' · '+names[r.batch]
   b.innerHTML=`<span class="trial"><strong>${r.word}</strong> #${r.seed}<small>${r.a} × ${r.b} · rank ${r.rank} · ${r.size} sites</small></span>
    <span class="tinygrid" title="Layers from left to right, one dot per site">${stripMap(r)}</span>
    <span class="fraction"><strong>${r.locked?+(100*ratio(r)).toFixed(1)+'%':'Escape'}</strong> ${r.locked}/${r.sites}<small>${fmt(r.runs)} ${r.runs===1?'run':'runs'}</small></span>
    <i>${icon('next')}</i>`
   b.onclick=()=>choose(archiveParams(r))
   $('motifs').append(b)
  }
 }
 for(let [id,k] of [['match','text'],['familyFilter','type'],['rankFilter','rank'],['sortBy','sort']]){
  const field=$(id);field.value=filters[k]
  field.oninput=()=>{filters[k]=field.value;filters.page=0;render()}
 }
 $('getdata').onclick=()=>download('seven-scan-archive.json',{format:'seven-scan-archive-1',...catalog})
 $('backpage').onclick=()=>{filters.page--;render()}
 $('nextpage').onclick=()=>{filters.page++;render()}
 render()
}
