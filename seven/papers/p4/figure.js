const get=id=>document.getElementById(id)
const pi=Math.PI, rad=pi/180, turn=2*pi
const fmt=x=>(x/rad).toFixed(1)+'°'
const polar=(a,r)=>[128+r*Math.cos(a),116-r*Math.sin(a)]
const text=(p,s,c='#252524',size=14)=>'<text x="'+p[0]+'" y="'+p[1]+'" dy=".34em" font-size="'+size+'" font-weight="600" fill="'+c+'" text-anchor="middle">'+s+'</text>'
function sector(a,b,color){
 return '<path d="M128 116 L'+polar(a,94)+' A94 94 0 '+(b-a>pi?1:0)+' 0 '+polar(b,94)+' Z" fill="'+color+'" stroke="#fffdf9" stroke-width="2"/>'
}
function draw(){
 const t=+get('lat').value/1000,g=+get('gap').value*rad
 const A=Math.acos(Math.sqrt((1-t)/(3*(1+t))))
 const B=Math.acos(Math.sqrt((1+t)/(3*(1-t))))
 const L=A+B,S=turn-g,N=g-L,axis=(S+L/2-pi)/2
 // Go down the three flat faces, then up the opposite four.
 const places=[[1,0],[.5,0],[-.5,0],[-1,0],[-.5,S],[t,S+B],[.5,S+L]]
 const pts=places.map(([z,a])=>[128+99*Math.sqrt(1-z*z)*Math.cos(a-axis),117-99*z])
 const fill=['#91a3bc','#c7d1e0','#95aac1','#e8d7af','#419780','#18735f','#c66040']
 const fan=pts.map((p,i)=>'<polygon points="128,117 '+p+' '+pts[(i+1)%7]+'" fill="'+fill[i]+'" stroke="#40352f" stroke-width="1.3"/>').join('')
 const y=t>=0?-11:11
 get('side').innerHTML=fan+'<circle cx="128" cy="117" r="4" fill="#372921"/>'+
   '<circle cx="'+pts[5][0]+'" cy="'+pts[5][1]+'" r="4" fill="#0a4939"/>'+
   text([pts[5][0]-9,pts[5][1]+y],'t','#094639',16)+text([142,15],'N')+text([142,217],'S')
 get('plan').innerHTML=sector(0,S,fill[3])+sector(S,S+B,fill[4])+sector(S+B,S+L,fill[5])+sector(S+L,turn,fill[6])+
   text(polar(S/2,57),'S')+text(polar(S+L/2,57),fmt(L),'#fff',14)+text(polar(turn-N/2,57),'N','#fff')+
   '<circle cx="128" cy="116" r="4" fill="#372921"/>'
 get('inVal').textContent=fmt(g)
 get('outVal').textContent=fmt(N)
 get('loss').textContent=fmt(L)
 get('latVal').textContent=t.toFixed(3)
 get('gapVal').textContent=get('gap').value+'°'
}
for(const id of ['lat','gap'])get(id).oninput=draw
get('reset').onclick=()=>{get('lat').value=130;get('gap').value=230;draw()}
draw()
const anchors=[...document.querySelectorAll('.toc a')]
function scrollMark(){
 const visible=anchors.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<135)
 const active=visible.at(-1)||anchors[0]
 for(const a of anchors)a.classList.toggle('here',a===active)
}
addEventListener('scroll',scrollMark,{passive:true})
scrollMark()
