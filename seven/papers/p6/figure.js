const byId=id=>document.getElementById(id)
const power=byId('power'),ratio=byId('ratio')
const fmt=x=>Number(x.toPrecision(4)).toString()
function update(){
 const d=power.valueAsNumber/100, r=10**(ratio.valueAsNumber/100)
 const odds=r**d, fast=100/(1+odds), slow=100-fast
 const factor=fmt(r)+'×'
 byId('powerVal').textContent=d.toFixed(2)
 byId('ratioVal').textContent=factor
 power.setAttribute('aria-valuetext',d.toFixed(2))
 ratio.setAttribute('aria-valuetext',fmt(r)+' times')
 byId('fastLabel').textContent=factor
 byId('slowLabel').textContent=fmt(1/r)+'×'
 for(const [key,pct] of [['fast',fast],['slow',slow]]){
  byId(key).style.width=pct+'%'
  byId(key+'Pct').textContent=pct.toFixed(2)+'%'
 }
 byId('comment').textContent=d===0?'The two ratios have equal probability. Zero and infinite speeds fall outside this comparison.':
  'For every speedup by a factor of '+fmt(r)+', the law requires '+fmt(odds)+' reciprocal slowdowns on average. The factor is R raised to the power d.'
}
for(const slider of [power,ratio])slider.addEventListener('input',update)
byId('reset').addEventListener('click',()=>{
 power.value=power.defaultValue
 ratio.value=ratio.defaultValue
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
