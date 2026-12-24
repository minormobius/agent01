const byId=id=>document.getElementById(id)
const inputs=['X','Y','Z'].map(byId)
function number(x){
 return (x>0?'+':x<0?'−':'')+(Math.abs(x)/100000).toFixed(5)
}
function update(){
 const [x,y,z]=inputs.map(el=>{
  const value=el.valueAsNumber
  byId(el.id+'Val').textContent=(value/100).toFixed(2)
  el.setAttribute('aria-valuetext',(value/100).toFixed(2))
  return value
 })
 const top=473*(x+y)-70*Math.abs(x-y)
 const left=-473*x+Math.abs(70*x-40*z)
 const right=-473*y+Math.abs(70*y-40*z)
 const total=top+left+right
 for(const [name,value] of Object.entries({upper:top,left,right,sum:total})){
  const node=byId(name)
  node.textContent=number(value)
  node.style.fill=value<0?'#9b442b':'#126e69'
 }
 byId('comment').textContent='Top '+number(top)+', left '+number(left)+', right '+number(right)+'. '+
  (total===0?'The terms cancel exactly. The reserved margin remains.':'The three bounds leave an extra '+number(total).slice(1)+' above the reserved margin.')
}
for(const slider of inputs)slider.addEventListener('input',update)
byId('reset').addEventListener('click',()=>{
 for(const slider of inputs)slider.value=slider.defaultValue
 update()
})
update()
const anchors=[...document.querySelectorAll('.toc a')]
function scrollMark(){
 const visible=anchors.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<135)
 const active=visible.at(-1)||anchors[0]
 for(const a of anchors)a.classList.toggle('here',a===active)
}
addEventListener('scroll',scrollMark,{passive:true})
scrollMark()
