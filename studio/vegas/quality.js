// Use a rolling window of actual renders. An idle tab or a menu is not a slow GPU.
export function governor(){
 const gaps=[],tiers=[1,.85,.7,.55]
 let level=0,since=0,previous=null,changedAt=-Infinity
 return (now,active=true)=>{
  const gap=now-previous
  if(!active){previous=null;gaps.length=0;since=0;return tiers[level]}
  if(previous!==null&&gap>0){
   gaps.push(gap)
   if(gaps.length>24)gaps.shift()
   since=gap<24?since+gap:0
   if(now-changedAt>1100){
    const slow=gaps.length>=5&&gaps.filter(v=>v>39).length>gaps.length*.52
    if(slow&&level<tiers.length-1||level&&since>3800){
     level+=slow?1:-1
     gaps.length=0;since=0;changedAt=now
    }
   }
  }
  previous=now
  return tiers[level]
 }
}
// Optional phone trace. No uploads. Export from the badge after a run.
export function monitor(){
 if(!new URLSearchParams(location.search).has('perf'))return ()=>{}
 const samples=[],tasks=[],inputs=[],events=[]
 const stamp=type=>events.push([type,performance.now()])
 for(const name of ['webglcontextlost','webglcontextrestored','visibilitychange','pagehide','pageshow']){
  window.addEventListener(name,()=>stamp(name+(document.hidden?' hidden':'')),true)
 }
 document.addEventListener('toggle',e=>{
  if(e.target instanceof HTMLDialogElement)stamp('dialog '+e.newState)
 },true)
 let last=0,pending
 const b=document.createElement('button')
 b.style.cssText='position:fixed;top:40%;left:0;z-index:350;background:#170f27;color:#80ffdc;padding:7px;font:11px monospace;height:32px'
 b.textContent='Trace ↓';document.body.append(b)
 if(PerformanceObserver.supportedEntryTypes?.includes('longtask'))new PerformanceObserver(l=>{
  for(const t of l.getEntries())tasks.push([t.startTime,t.duration])
 }).observe({type:'longtask',buffered:true})
 window.addEventListener('pointerdown',e=>{
  if(e.target===b)return
  if(!inputs.length)performance.mark('first-touch')
  pending=performance.now()
 },true)
 b.onclick=()=>{
  const a=document.createElement('a')
  a.download='vegas-frames.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify({samples,tasks,inputs,events,viewport:[innerWidth,innerHeight,devicePixelRatio],navigation:performance.getEntriesByType('navigation').map(({domInteractive,responseEnd})=>({domInteractive,responseEnd})),marks:performance.getEntriesByType('mark')})],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
 }
 return (mode,scale,info,simulation,paused=false)=>{
  if(!samples.length)performance.mark('first-render')
  const t=performance.now()
  if(pending){inputs.push([pending,t-pending]);pending=null}
  if(samples.length===36000)samples.splice(0,6000)
  samples.push({mode,t,gap:last?t-last:null,scale,simulation,paused,...info})
  last=t
  if(samples.length%10===1)b.textContent=mode+' '+Math.round(scale*100)+'% ↓'
 }
}
