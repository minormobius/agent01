import {section,fan,returnBound} from './returns-scene.js'

const el=id=>document.getElementById(id)
const svg=(parent,name,attrs,text)=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg',name)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 if(text!==undefined)node.textContent=text
 parent.append(node)
}
const point=([cx,cy])=>({cx,cy})
const label=(s,x,y,value,fill='#cce0e9',size=16)=>svg(s,'text',{x,y,'text-anchor':'middle',fill,'font-size':size,'font-weight':600},value)
function selected(name,key){
 for(const b of document.querySelectorAll('[data-'+name+']'))b.setAttribute('aria-pressed',String(b.dataset[name]===key))
}
function render(){
 const split=+el('angle').value,width=+el('width').value,s=el('section')
 el('degrees').textContent=split+'°'
 el('offset').textContent=width+'°'
 selected('pattern',split===54&&width===10?'separate':split===0?'repeat':'')
 const {lines,cross}=section(split,width)
 s.replaceChildren()
 svg(s,'circle',{cx:260,cy:194,r:164,fill:'#122e40',stroke:'#638699','stroke-width':1.8})
 svg(s,'path',{d:'M96 194H424M260 30V358',stroke:'#496677','stroke-dasharray':'4 7'})
 label(s,54,42,'EXITS','#bdd5df',15)
 label(s,460,42,'SPINE','#bdd5df',15)
 for(const {start,end,index,copy} of lines){
  const color=index===0?'#51e3be':'#ffab6d'
  const d='M'+start.join(' ')+'L'+end.join(' ')
  svg(s,'path',{d,stroke:'#102a3b','stroke-width':8})
  svg(s,'path',{d,stroke:color,'stroke-width':3.6})
  for(const side of [start,end])svg(s,'circle',{...point(side),r:5.5,fill:color,stroke:'#122e40','stroke-width':1.4})
  label(s,start[0]+33,start[1]+6,copy+(index?'₃':'₀'),color,20)
 }
 if(cross){
  svg(s,'circle',{...point(cross),r:13,stroke:'#fff','stroke-width':2.5,fill:'#9e3949'})
  label(s,cross[0],cross[1]+6,'×','white',21)
 }
 const verdict=el('verdict')
 verdict.classList.toggle('blocked',!!cross)
 const title=document.createElement('strong')
 title.textContent=cross?(split===width?'The exits touch.':'A crossing is forced.'):'The order holds here.'
 verdict.replaceChildren(title,document.createTextNode(cross?'The later visit of P meets the first visit of R. Lower the separation to restore their order.':split===0?'Matching exits keep this order as the spacing shrinks. This is the three-step return.':'Decrease the offset. Any fixed positive separation forces a crossing as the offset tends to zero.'))
}
for(const id of ['angle','width'])el(id).oninput=render
for(const b of document.querySelectorAll('[data-pattern]'))b.onclick=()=>{
 el('angle').value=b.dataset.pattern==='repeat'?0:54
 el('width').value=10
 render()
}
function stars(on){
 selected('place',on?'on':'off')
 for(const reduced of [false,true]){
  const s=el(reduced?'after':'before')
  s.replaceChildren()
  for(const {label:name,central,p,q,text} of fan(reduced,on)){
   svg(s,'polygon',{points:'150,136 '+p.join(',')+' '+q.join(','),fill:central?'#087872':'#d5e5ed',stroke:'white','stroke-width':3})
   label(s,text[0],text[1]+9,name,central?'white':'#1d4053',26)
  }
  svg(s,'circle',{cx:150,cy:136,r:7,fill:'#14384b',stroke:'white','stroke-width':3})
 }
 el('degree').textContent=on?'Five sectors':'Seven sectors'
 el('starline').textContent=on?'Faces 1, 2 and 3 cover the same sector. The other four stay separate. Angles are schematic.':'No three-face sector collapses here. Other folds can still close. Angles are schematic.'
}
for(const b of document.querySelectorAll('[data-place]'))b.onclick=()=>stars(b.dataset.place==='on')
function magnitude(id,n){
 const a=String(n),exponent=document.createElement('sup')
 exponent.textContent=a.length-1
 el(id).replaceChildren('≈ '+a[0]+'.'+a.slice(1,5)+' × 10',exponent)
 el(id).title=n.toLocaleString('en-US')
}
function count(){
 const k=+el('radius').value,m=+el('jump').value
 const {cap,peak,perClass,ppm}=returnBound(k,m)
 el('size').textContent=k
 el('distance').textContent=(m/1000).toFixed(3)
 for(const b of document.querySelectorAll('[data-jump]'))b.setAttribute('aria-current',String(+b.dataset.jump===m))
 el('cohort').textContent=perClass.toLocaleString('en-US')
 magnitude('cap',cap)
 magnitude('required',peak)
 el('meter').firstElementChild.style.width=ppm/10000+'%'
 el('result').textContent=cap>=peak?'The bound leaves room for this fit throughout the required stack.':'At most '+(ppm/10000)+'% of this stack can have the selected fit. That’s at most '+ppm.toLocaleString('en-US')+' in a million.'
}
for(const id of ['jump','radius'])el(id).oninput=count
for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>{el('jump').value=b.dataset.jump;count()}
render()
stars(true)
count()
