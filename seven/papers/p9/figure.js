const get=id=>document.getElementById(id)
const wheel=get('wheel')
const svg=wheel.querySelector('svg')
const labels=Array(7).fill(1)
const point=(i,r)=>[Math.sin(i*2*Math.PI/7)*r,-Math.cos(i*2*Math.PI/7)*r]
const controls=labels.map((_,i)=>{
 const button=document.createElement('button')
 button.textContent=String(i+1)
 button.type='button'
 button.setAttribute('aria-label','Ray '+(i+1))
 const [x,y]=point(i,118)
 button.style.left=(50+x/3)+'%'
 button.style.top=(50+y/3)+'%'
 button.addEventListener('click',()=>{labels[i]=1-labels[i]; render()})
 wheel.append(button)
 return button
})
function render(){
 const count=labels.reduce((a,b)=>a+b)
 let flips=0,html=''
 for(let i=0;i<7;i++){
  const a=labels[i],b=labels[(i+1)%7]
  flips+=Math.abs(a-b)
  controls[i].setAttribute('aria-pressed',a===1)
  const color=a!==b?'#f3dbcf':a?'#cde7df':'#f2eee4'
  const [x,y]=point(i+.5,67)
  html+='<path stroke="#897f71" stroke-width="1.1" fill="'+color+'" d="M0,0L'+point(i,118)+'L'+point(i+1,118)+'Z"/>'
  html+='<text x="'+x+'" y="'+(y+5)+'" font-size="14" text-anchor="middle" fill="#393228">'+(a!==b?'−2.5':a?'+1':'0')+'</text>'
 }
 svg.innerHTML=html+'<circle r="5" fill="#2f3330"/>'
 get('number').textContent=count+' / 7'
 get('changes').textContent=flips
 get('score').textContent=count-3*flips
 get('comment').textContent=count===7?'All seven marked. This pattern is impossible because the seven longitude increments would exceed a full turn.':count===6?'Six marked, two changes. The sum reaches zero. This explains the coefficient three.':count===0?'No marked rays. All seven terms vanish.':'The star sum is '+(count-3*flips)+'. Each sector between unlike labels contributes −2.5.'
}
function reset(){
 labels.fill(1);labels[0]=0;render()
}
get('reset').addEventListener('click',reset)
reset()
const anchors=[...document.querySelectorAll('.toc a')]
function scrollMark(){
 const visible=anchors.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<135)
 const active=visible.at(-1)||anchors[0]
 for(const a of anchors)a.classList.toggle('here',a===active)
}
addEventListener('scroll',scrollMark,{passive:true})
scrollMark()
