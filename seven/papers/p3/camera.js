function camera(id,render,tap){
 const cv=el(id)
 let view,start,buffer,req=0,timer
 const change=(quick=false)=>{
  clearTimeout(timer)
  cancelAnimationFrame(req)
  req=requestAnimationFrame(()=>{buffer=render(cv,view,quick)})
  if(quick)timer=setTimeout(()=>change(),130)
 }
 const home=(theta=.93,phi=-1.08)=>{view={theta,phi,zoom:1,dx:0,dy:0};change()}
 for(const target of [cv,el('oldmesh')]){
 target.addEventListener('pointerdown',e=>{
  target.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,{...view}];cv.style.cursor='grabbing'
 })
 target.addEventListener('pointermove',e=>{
  if(!start)return
  const [x,y,v]=start,dx=e.clientX-x,dy=e.clientY-y
  if(e.shiftKey){view.dx=v.dx+dx/cv.clientWidth;view.dy=v.dy+dy/cv.clientHeight}
  else {view.theta=v.theta+dx*.009;view.phi=v.phi+dy*.009}
  change(true)
 })
 target.addEventListener('pointerup',e=>{
  if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<4&&buffer&&tap&&target===cv){
   const b=cv.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*buffer.px),y=Math.floor((e.clientY-b.top)*buffer.px)
   tap(buffer.faces[y*buffer.w+x])
  }
  start=null;cv.style.cursor='grab';change()
 })
 target.onpointercancel=()=>{start=null;cv.style.cursor='grab';change()}
 function zoom(k){view.zoom=clamp(view.zoom*k,.42,7);change(true)}
 target.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.001*e.deltaY))}
 target.onkeydown=e=>{
  const keys={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}
  if(keys[e.key]){e.preventDefault();const [x,y]=keys[e.key];view.theta+=x;view.phi+=y;change(true)}
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.83:1.2)
  else if(e.key==='Home')home()
 }
 }
 new ResizeObserver(()=>change()).observe(cv);home()
 return {home,change}
}
function label(cv,r,items,obstacles=[]){
 const {p,px,w,h}=r,ctx=cv.getContext('2d'),boxes=obstacles.slice()
 ctx.save();ctx.scale(px,px);ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [i,txt,color] of items){
  const x=p[i][0]/px,y=p[i][1]/px
  if(x<0||y<0||x>w/px||y>h/px)continue
  let X,Y,l=ctx.measureText(txt).width/2+6
  for(let a=0;a<42;a++){
   const ang=-.8+2.4*a,d=27+3*a
   X=clamp(x+Math.cos(ang)*d,l+3,w/px-l-3);Y=clamp(y+Math.sin(ang)*d,12,h/px-16)
   if(boxes.every(([u,v,L])=>Math.abs(Y-v)>25||Math.abs(X-u)>L+l+5))break
  }
  boxes.push([X,Y,l]);ctx.lineWidth=1.4;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.stroke()
  ctx.fillRect(X-l,Y-10,2*l,20);ctx.fillStyle='white';ctx.fillText(txt,X,Y)
 }
 ctx.restore()
}
function model(coords,faces,colors,extra=[]){
 const ids=new Set([...faces.flat(),...extra]),center=mul(Array.from(ids).reduce((a,i)=>add(a,coords[i]),[0,0,0]),1/ids.size)
 return {P:coords.map((p,i)=>ids.has(i)?p:center),T:faces,center,colors}
}
