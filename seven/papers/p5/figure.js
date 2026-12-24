const data=DATA_HERE
const get=id=>document.getElementById(id)
let active=0
const groups=[
 [['side_6','C'],['side_6b','D']],
 [['outward_5','5'],['outward_5_plain','Plain'],['outward_5_low','Low']],
 [['outward_4','4'],['outward_4_quarter','Quarter']]
]
const comments=[
 'The two embedded disks separate rapidly in the supplied motions. Try a smaller power to reduce the influence of the largest gaps.',
 'Claude’s five-step search allowed crossings. At power ¼, sample 5 stays below one at every displayed distance. All three placements have a transverse crossing within three rings.',
 'Both four-step samples have crossings. At power 1, sample 4 already stays below one at every displayed distance. The condition is necessary under the hypotheses of Theorem 1, and permits these false positives when applied alone.'
]
const colors=['#00695f','#aa441a','#5f51a0']
const sets=[...document.querySelectorAll('.sets button')]
function fmt(v){
 if(v>=1e6)return +(v/1e6).toPrecision(3)+'M'
 if(v>=1e3)return +(v/1e3).toPrecision(3)+'k'
 if(v>=10)return ''+(+v.toPrecision(3))
 return ''+(+v.toFixed(3))
}
function draw(){
 const s=get('power').value/100
 get('powerVal').textContent=s.toFixed(2)
 sets.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
 const series=groups[active].map(([key,name])=>[name,data[key].map(row=>row.reduce((a,b)=>a+b**s,0)/row.length)])
 const axis=series[0][1].map((_,i)=>i+1)
 const values=series.flatMap(([,row])=>row)
 const chart=get('plot'),W=chart.clientWidth,H=chart.clientHeight
 const lo=Math.min(-.08,Math.log10(Math.min(...values))-.06)
 const hi=Math.max(.12,Math.log10(Math.max(...values))+.08)
 const x=i=>46+i*(W-66)/(axis.length-1)
 const y=v=>14+(hi-Math.log10(v))*(H-42)/(hi-lo)
 const ticks=hi>3?[1,100,10000,1e6,1e8]:hi>1?[.5,1,3,10,30,100,300,1000]:hi>.41?[.25,.5,1,2,4,8]:[.25,.5,.75,1,1.25,1.5,2]
 let out=''
 for(const v of ticks){
  if(y(v)<9||y(v)>H-24)continue
  out+='<path stroke="'+(v===1?'#53473b':'#e1dbd0')+'" '+(v===1?'stroke-dasharray="5 4"':'')+' d="M40 '+y(v)+'H'+(W-9)+'"/><text x="33" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(v)+'</text>'
 }
 axis.forEach((v,i)=>out+='<text x="'+x(i)+'" y="'+(H-7)+'" text-anchor="middle">'+v+'</text>')
 let rows=''
 series.forEach(([name,row],j)=>{
  const color=colors[j]
  out+='<polyline stroke="'+color+'" stroke-width="2.2" fill="none" points="'+row.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'
  row.forEach((v,i)=>out+='<circle fill="'+color+'" stroke="#fffdf8" stroke-width="1.3" cx="'+x(i)+'" cy="'+y(v)+'" r="4.6"><title>'+name+' · '+(i+1)+' steps · '+v.toPrecision(5)+'</title></circle>')
  rows+='<tr><th scope="row" style="color:'+color+'"><i></i>'+name+'</th>'+row.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>'
 })
 chart.innerHTML=out
 get('values').tHead.innerHTML='<tr><th>Steps</th>'+axis.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr>'
 get('values').tBodies[0].innerHTML=rows
 get('comment').textContent=comments[active]
}
sets.forEach((b,i)=>b.onclick=()=>{active=i;draw()})
get('power').oninput=draw
get('reset').onclick=()=>{active=0;get('power').value=100;draw()}
new ResizeObserver(draw).observe(get('plot'))
draw()
const anchors=[...document.querySelectorAll('.toc a')]
function scrollMark(){
 const visible=anchors.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<135)
 const active=visible.at(-1)||anchors[0]
 for(const a of anchors)a.classList.toggle('here',a===active)
}
addEventListener('scroll',scrollMark,{passive:true})
scrollMark()
