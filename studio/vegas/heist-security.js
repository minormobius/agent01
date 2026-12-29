// Fictional hazards are local to the game, independent of the source data.
// A device emits one contact event on entry and must clear before rearming.
export function devices(map,risk,rand,cases,start,exit){
 const {l,w,open,canal}=map,hazards=[]
 const safe=[...cases,start,exit]
 function curtain(z,channel){
  const offsets=Array.from({length:Math.floor(l*4)},(_,i)=>(i%2?1:-1)*Math.ceil(i/2)*.5)
  for(const off of offsets){
   const line=Math.round((z+off)*2)/2,spans=[]
   if(Math.abs(line)>l-2||safe.some(v=>Math.abs(v.z-line)<2.1)||
    hazards.some(h=>Math.abs(h.z-line)<4))continue
   let left=null
   for(let x=-Math.ceil(w);x<=w+1;x+=.25){
    if(open(x,line)&&(!channel||channel*x>0)){left??=x;continue}
    if(left!==null&&x-left>=.75)spans.push([left,x-.25])
    left=null
   }
   if(!spans.length)continue
   hazards.push({type:'pulse',spans,z:line,period:5.8-risk*.42,offset:rand()*4})
   return
  }
 }
 curtain(canal?10:l*.24,canal&&risk<2?(rand()>.5?1:-1):0)
 if(risk>0)curtain(canal?-12:-l*.46,0)
 if(risk>0){
  // Place the sentry on an uninterrupted patrol segment and keep drops clear.
  const choices=[]
  for(let x=-Math.floor(w-1);x<w;x+=.5){
   if(canal&&Math.abs(x)<4.5)continue
   let a=null
   for(let z=-Math.floor(l)+1;z<=l;z+=.5){
    if(open(x,z)&&safe.every(v=>Math.hypot(v.x-x,v.z-z)>2.75)){a??=z;continue}
    if(a!==null&&z-a>4.5)choices.push({x,a,b:z-.5,score:z-a-1.7*Math.abs(x)+(rand()*4)})
    a=null
   }
  }
  if(choices.length){
   const {x,a,b}=choices.sort((u,v)=>v.score-u.score)[0]
   hazards.push({type:'eye',x,a,b,offset:rand()*6,radius:2.1})
  }
 }
 return hazards
}

// One simulation for both views. A new sensor supplies its pose and an
// exposure test. The controller handles all consequences of detection.
const sensors={
 pulse:{
  label:'Laser contact',
  sample(h,time,carrying){
   const phase=(time+h.offset)%h.period,cut=h.period*(carrying?.56:.44)
   return {hot:phase<cut,remaining:phase<cut?cut-phase:h.period-phase}
  },
  contact(h,v,p){
   const touching=Math.abs(p.z-h.z)<.28&&h.spans.some(([a,b])=>p.x>=a-.24&&p.x<=b+.24)
   return {inside:touching,trigger:touching&&v.hot}
  }
 },
 eye:{
  label:'Sentry contact',
  sample(h,time){
   return {x:h.x,z:h.a+(h.b-h.a)*(.5+.5*Math.cos(h.offset+time*3.8/(h.b-h.a)))}
  },
  contact(h,v,p,clear,dt){
   const seen=Math.hypot(v.x-p.x,v.z-p.z)<h.radius&&clear(v,p)
   h.exposure=seen?(h.exposure||0)+dt:0
   return {inside:seen,trigger:h.exposure>.33}
  }
 }
}
export function sample(h,time,carrying){
 if(h.type==='pulse'&&h.until>time)return {hot:false,remaining:h.until-time}
 return sensors[h.type].sample(h,time,carrying)
}
export function detect(h,state,dt){
 if(h.until>state.time){h.exposure=0;return}
 const sensor=sensors[h.type]
 const v=sample(h,state.time,state.phase==='carry')
 const {inside,trigger}=sensor.contact(h,v,state.p,state.leg.nav.clear,dt)
 if(!inside)h.tripped=false
 else if(trigger&&!h.tripped){
  h.tripped=true
  return sensor.label
 }
}
