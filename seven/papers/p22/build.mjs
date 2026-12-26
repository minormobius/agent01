import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import temml from '../p2/vendor/temml.mjs'

const root=dirname(fileURLToPath(import.meta.url))
const read=k=>readFileSync(join(root,k),'utf8')
const tex=read('paper.tex')
const title=tex.match(/\\huge (.*?)\\par/)[1].replace('\\\\[2pt]', '')
const abstract=tex.split('\\begin{abstract}')[1].split('\\end{abstract}')[0].trim()
const macros={'\\R':'\\mathbb{R}','\\eps':'\\varepsilon','\\norm':'\\lVert #1\\rVert'}
const math=(s,displayMode=false)=>temml.renderToString(s,{displayMode,macros,strict:true,throwOnError:true})
const inline=s=>s.split(/\$([^$]+)\$/).map((t,i)=>i%2 ? math(t) :
 t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\\emph\{([^}]+)\}/g,'<em>$1</em>')
  .replace(/\\href\{([^}]+)\}\{([^}]+)\}/g,'<a href="$1">$2</a>')).join('')
const lines=tex.split('\\end{abstract}')[1].split('% END BODY')[0].split('\n')
const toc=['Pins and returns','D130 motion','Finite sweep','More pins','Local rigidity','Certificates','Three poses','Four visits','Nine choices','Excursion scale','Ring four','All children','Five rings','Blocked edge','Ring six','42 changes']
let html='',heading='',num=0,section=0
for(let i=0;i<lines.length;i++){
 const s=lines[i].trim()
 if(!s||s==='\\clearpage')continue
 const sec=s.match(/^\\secname\{(.*)\}$/)
 const env=s.match(/^\\begin\{(\w+)\}(?:\[(.*)\])?$/)
 const para=s.match(/^\\paragraph\{(.*)\}$/)
 if(sec){
  if(section)html+='</section>\n'
  const id='s'+(++section)
  html+='<section id="'+id+'"><h2><a href="#'+id+'">'+section+'. '+inline(sec[1])+'</a></h2>\n'
  if(section===15||section===16)html+='<p class="jump"><a href="../../explore/#rim">Explore the partial sixth ring</a></p>'
  if(section===12||section===13||section===14)html+='<p class="jump"><a href="../../explore/#five">Explore all five rings</a></p>'
  if(section===11)html+='<p class="jump"><a href="../../explore/#fourth">Test the fourth-ring radii</a></p>'
  if(section===9)html+='<p class="jump"><a href="../../explore/#nine">Compare the nine paths</a></p>'
  if(section===8)html+='<p class="jump"><a href="../../explore/#four">Play the four-visit sweep</a></p>'
  if(section===7)html+='<p class="jump"><a href="../../explore/#triple">Compare the three poses</a></p>'
  if(section===3)html+='<p class="jump"><a href="#figure">Explore the figure ↑</a></p>'
 }else if(para)heading='<strong>'+inline(para[1])+'</strong> '
 else if(env){
  const type=env[1]
  if(type==='proof'){
   html+='<div class="proof">'
   heading='<em>'+(env[2]||'Proof')+'.</em> '
  }else{
   if(!['theorem','corollary','lemma'].includes(type))throw Error(s)
   html+='<div class="claim '+(type==='theorem'?'thm':'lem')+'" id="result'+(++num)+'">'
   heading='<strong>'+type[0].toUpperCase()+type.slice(1)+' '+num+'.</strong> '
  }
 }else if(s.startsWith('\\end{')){
  if(s==='\\end{proof}')html=html.replace(/<\/p>\s*$/,' <span aria-label="End of proof">□</span></p>')
  html+='</div>\n'
 }else if(s==='\\['){
  const f=[]
  while(++i<lines.length&&lines[i].trim()!=='\\]')f.push(lines[i])
  if(i===lines.length)throw Error('Open display')
  html+='<div class="equation"><div class="display">'+math(f.join('\n'),true)+'</div></div>\n'
 }else{
  if(s.startsWith('\\')&&!s.startsWith('\\emph'))throw Error(s)
  html+='<p>'+heading+inline(s)+'</p>\n'
  heading=''
 }
}
if(section!==toc.length||num!==14||heading)throw Error('Check numbering')
const results=JSON.parse(read('view.json'))
if(results.length!==2||results.some(r=>r.P.length!==81||r.T.length!==112))throw Error('Check view.json')
const pieces={DATA:JSON.stringify(results),PANEL:read("panel.in"),TITLE:title,ABSTRACT:inline(abstract),BODY:html+'</section>',
 NAV:toc.map((name,i)=>'<a href="#s'+(i+1)+'"><span>'+(i+1)+'</span>'+name+'</a>').join('\n'),
 LOGO:read('../p2/mark.svg').replace('<svg ','<svg width="32" height="32" aria-hidden="true" '),
 STYLE:read('../p2/paper.css')+'\n'+read('extra.css'),FIGURE:read('figure.js').replace('/* DRAW */',read('../p3/draw.js').replace('...rotated,turn(s.u)]:rotated','...rotated,turn(s.u)]:(s.stable||s.P).map(turn)'))}
const built=read('reader.html.in').replace(/@([A-Z]+)@/g,(_,k)=>pieces[k])
if(process.argv.includes('--check')){
 if(read('paper.html')!==built)throw Error('Rebuild the reader')
}else writeFileSync(join(root,'paper.html'),built)
console.log(section+' sections, '+num+' results, '+(built.match(/<math[ >]/g)||[]).length+' formulas')
