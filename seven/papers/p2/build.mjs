// Seven, paper 2. Keep the argument in paper.tex. The reader and PDF share that source.
// node seven/papers/p2/build.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join} from 'node:path'
import temml from './vendor/temml.mjs'
const root=dirname(fileURLToPath(import.meta.url))
const read=name=>readFileSync(join(root,name),'utf8')
const tex=read('paper.tex')
const title=tex.match(/\\huge (.*?)\\par/)[1].replace('\\\\[2pt]','')
const abstract=tex.split('\\begin{abstract}')[1].split('\\end{abstract}')[0].trim()
const labels={}, sections=[], toc=['Main result','The local bound','Cancellation','Ordering patches','Periodic folds','The escape star','Certificate']
const macros={'\\R':'\\mathbb{R}','\\eps':'\\varepsilon','\\norm':'\\lVert #1\\rVert','\\ang':'\\operatorname{atan2}','\\sgn':'\\operatorname{sgn}'}
const math=(s,block=false)=>temml.renderToString(s.trim(),{displayMode:block,macros,throwOnError:true,strict:true})
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function inline(s){
 return s.split(/(\$[^$]+\$)/g).map((v,i)=>i%2?math(v.slice(1,-1)):safe(v)
   .replaceAll('~','&nbsp;')
   .replace(/\\texttt\{([^}]+)\}/g,'<code>$1</code>')
   .replace(/\\textbf\{([^}]+)\}/g,'<strong>$1</strong>')
   .replace(/\\emph\{([^}]+)\}/g,(_,t)=>t.startsWith('Seven triangles')?'<a href="../p1/paper.html"><em>'+t+'</em></a>':'<em>'+t+'</em>')
   .replace(/\\(eqref|ref)\{([^}]+)\}/g,(_,k,l)=>'<a class="xref" href="#'+l+'">'+(k==='ref'?labels[l]:'('+labels[l]+')')+'</a>')
  ).join('')
}
const lines=tex.split('\\end{abstract}')[1].split('\\end{document}')[0].trim().split('\n')
let theorem=0,eq=0
for(const line of lines){
 const sec=line.match(/^\\secname\{(.*?)\}/)
 if(sec)sections.push(sec[1])
 const tag=line.match(/\\label\{([^}]+)\}/)
 if(tag)labels[tag[1]]=sec?sections.length:line.startsWith('\\begin{equation}')?++eq:++theorem
}
if(theorem!==6||eq!==3||sections.length!==toc.length)throw Error('Check the paper numbering')
let html='',lead='',n=0
for(let i=0;i<lines.length;i++){
 const line=lines[i].trim().replace(/^\\medskip/,'').replace(/^\\noindent/,'')
 if(!line)continue
 const key=line.match(/\\label\{([^}]+)\}/)?.[1]
 const begin=line.match(/^\\begin\{([^}]+)\}/)?.[1]
 if(line.startsWith('\\secname')){
  if(n===5)html+='<p class="jump"><a href="#figure" data-scene="repeat">Explore the repeating surface in the figure</a></p>'
  if(n)html+='</section>\n'
  n++
  html+='<section id="s'+n+'"><h2'+(key?' id="'+key+'"':'')+'><a href="#s'+n+'">'+n+'. '+sections[n-1]+'</a></h2>\n'
  if(n===3)html+='<p class="jump"><a href="#figure" data-scene="disk">Watch the edge terms cancel on disk 1094</a></p>'
  if(n===6)html+='<p class="jump"><a href="#figure" data-scene="star">Inspect this star in the figure</a></p>'
  continue
 }
 if(begin==='thm'||begin==='lem'||begin==='cor'){
  const name={thm:'Theorem',lem:'Lemma',cor:'Corollary'}[begin]
  html+='<div class="claim '+begin+'" id="'+key+'">'
  lead='<strong>'+name+' '+labels[key]+'.</strong> '
  continue
 }
 if(begin==='proof'){
  html+='<div class="proof">'
  lead='<em>'+inline(line.match(/\[(.*?)\]/)?.[1]||'Proof')+'.</em> '
  continue
 }
 if(line.startsWith('\\end{')){
  if(line==='\\end{proof}')html=html.replace(/<\/p>\s*$/, ' <span class="qed" aria-label="End of proof">□</span></p>')
  html+='</div>\n'
  continue
 }
 if(begin==='equation'||begin==='align*'||line==='\\['){
  const end=begin?'\\end{'+begin+'}':'\\]'
  let formula=''
  while(++i<lines.length&&lines[i].trim()!==end)formula+=lines[i]+'\n'
  if(i===lines.length)throw Error('Unfinished formula')
  if(begin==='align*')formula='\\begin{aligned}'+formula+'\\end{aligned}'
  html+='<div class="equation"'+(key?' id="'+key+'"':'')+'><div class="display">'+math(formula,true)+'</div>'+(key?'<span>('+labels[key]+')</span>':'')+'</div>\n'
  continue
 }
 if(line.startsWith('\\paragraph')){html+='<h3>'+line.slice(11,-1)+'</h3>\n';continue}
 if(line.startsWith('\\')&&!line.startsWith('\\textbf{'))throw Error(line)
 html+='<p>'+lead+inline(line)+'</p>\n'
 lead=''
}
html+='</section>'
if(html.includes('undefined')||html.includes('tml-error')||html.includes('\\ref{'))throw Error('Unresolved reference or formula')
const nav=toc.map((s,k)=>'<a href="#s'+(k+1)+'"><span>'+(k+1)+'</span>'+s+'</a>').join('\n')
const view=read('reader.html.in').replaceAll('@TITLE@',title).replace('@ABSTRACT@',abstract).replace('@NAV@',nav).replace('@ARTICLE@',()=>html)
if(process.argv.includes('--check')){
 if(read('paper.html')!==view)throw Error('paper.html is stale. Run node seven/papers/p2/build.mjs')
}else writeFileSync(join(root,'paper.html'),view)
console.log('Seven paper 2 · '+n+' sections, '+theorem+' statements, '+view.match(/<math\b/g).length+' formulas')
