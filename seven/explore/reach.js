import {decode} from './reach-mesh.js'
const el=id=>document.getElementById(id)
const num=n=>n.toLocaleString('en-US')
const canvas=el('mesh')
let data,mode='all',layer=43,timer,frame,drag,renderer
let yaw=.48,pitch=.32,zoom=1
const bars=[]
const inside=new Map()
function interior(){
 if(inside.has(layer))return inside.get(layer)
 const {steps,faces}=data
 const step=steps[layer-7],d=new Uint8Array(step.vertices),out=[]
 const n=step.faces*3
 for(let j=0;j<n;j++)d[faces[j]]++
 for(let j=0;j<n;j+=3){
  const a=faces[j],b=faces[j+1],c=faces[j+2]
  if(d[a]===7&&d[b]===7&&d[c]===7)out.push(a,b,c)
 }
 const batch=new Uint32Array(out)
 if(inside.size>=2)inside.delete(inside.keys().next().value)
 inside.set(layer,batch)
 return batch
}
function setupGPU(gl){
 const prog=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(prog,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 p;
 uniform vec2 angle;
 uniform vec3 scale;
 out vec3 pos;
 void main(){
  float c=cos(angle.x),s=sin(angle.x);
  float x=c*p.x+s*p.z,z=c*p.z-s*p.x;
  c=cos(angle.y);s=sin(angle.y);
  pos=vec3(x,c*p.y-s*z,c*z+s*p.y);
  gl_Position=vec4(pos*scale,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 pos;
 uniform vec3 color;
 out vec4 frag;
 void main(){
  vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
  float light=.26+.8*abs(dot(normal,normalize(vec3(-.44,.68,.82))));
  float haze=smoothstep(.0,.98,gl_FragCoord.z);
  frag=vec4(mix(color*light+vec3(.035),vec3(.055,.134,.19),haze*.55),1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 gl.enable(gl.DEPTH_TEST)
 const v=gl.createBuffer(),indices=gl.createBuffer(),core=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,v)
 gl.bufferData(gl.ARRAY_BUFFER,data.xyz,gl.STATIC_DRAW)
 gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0)
 gl.enableVertexAttribArray(0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.faces,gl.STATIC_DRAW)
 const loc=k=>gl.getUniformLocation(prog,k)
 const scale=loc('scale'),angle=loc('angle'),color=loc('color')
 let coreAt
 function paint(start,count,red){
  gl.uniform3fv(color,red?[1,.52,.16]:[.38,.87,.93])
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4)
 }
 return (step,old,k,rad)=>{
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
  gl.uniform2f(angle,yaw,pitch)
  gl.uniform3f(scale,2*k/canvas.width,2*k/canvas.height,-.96/rad)
  if(mode==='inside'){
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,core)
   const part=interior()
   if(coreAt!==layer){gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,part,gl.DYNAMIC_DRAW);coreAt=layer}
   paint(0,part.length,false)
  }else{
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
   if(mode==='all')paint(0,old*3,false)
   paint(old*3,(step.faces-old)*3,true)
  }
 }
}
function setup2D(){
 el('fallback').textContent='On this device, a sample of face centers represents the geometry.'
 const ctx=canvas.getContext('2d')
 const {xyz,faces}=data
 return (step,old,k)=>{
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  const [a,b,c,d]=[Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch)]
  function batch(f,u,v,color){
   ctx.fillStyle=color
   const r=Math.max(1.5,Math.min(7,300*k))
   for(let i=u;i<v;i+=3*Math.max(1,Math.ceil((v-u)/240000))){
    let x=0,y=0,z=0
    for(let j=i;j<i+3;j++){const t=f[j]*3;x+=xyz[t];y+=xyz[t+1];z+=xyz[t+2]}
    ctx.fillRect(w/2+(a*x+b*z)*k/3,h/2-(c*y-d*(a*z-b*x))*k/3,r,r)
   }
  }
  if(mode==='inside')batch(interior(),0,interior().length,'#80dbea')
  else{
   if(mode==='all')batch(faces,0,old*3,'#68cddc88')
   batch(faces,old*3,step.faces*3,'#ff9f4bc0')
  }
 }
}
function draw(){
 if(frame||!renderer)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const step=data.steps[layer-7],old=data.steps[layer-8]?.faces||0
  const dpr=Math.min(1.6,window.devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  renderer(step,old,.475*Math.min(w,h)*zoom/step.radius,step.radius)
 })
}
function update(){
 if(!data)return
 const s=data.steps[layer-7]
 el('level').textContent=el('stage').value=layer
 el('scope').textContent='Ring '+layer+(layer===7?' · complete':' · partial')
 el('count').textContent=num(s.faces)
 el('stars').textContent=num(s.stars)
 el('yield').textContent=layer>=9?'+'+num(s.won):'Seed'
 const explain=mode==='inside'?num(interior().length/3)+' triangles with complete stars at all three vertices.':mode==='latest'?'Only the orange faces added in this pass.':layer===7?'The original seven complete rings.':'Orange marks new faces. Blue marks the earlier sheet.'
 el('explain').textContent=explain
 for(const b of bars){
  b.classList.toggle('past',+b.dataset.go<layer)
  b.setAttribute('aria-current',+b.dataset.go===layer)
 }
 el('result').textContent=layer===7?'Every ring is complete through this point.':num(s.won)+' of '+num(s.eligible)+' eligible stars closed ('+(100*s.won/s.eligible).toFixed(1)+'%).'
 el('meter').firstElementChild.style.width=(layer===7?100:100*s.won/s.eligible)+'%'
 el('arcs').textContent=layer===7?'The rim is one closed loop of 2,639 edges.':num(s.arcs)+' arcs in the newest ring. The longest spans '+s.longest+' edges.'
 draw()
}
function stop(){clearInterval(timer);timer=null;el('go').textContent=layer===43?'Replay':'Play'}
function choose(n){layer=+n;stop();update()}
function zoomBy(f){zoom=Math.max(.65,Math.min(8,zoom*f));draw()}
function start(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 renderer=gl?setupGPU(gl):setup2D()
 el('notice').hidden=true
 for(const s of data.steps.slice(2)){
  const b=document.createElement('button'),i=document.createElement('i')
  b.dataset.go=s.layer
  b.title='Ring '+s.layer+' · '+num(s.won)+' new stars'
  b.setAttribute('aria-label',b.title)
  i.style.height=100*s.won/Math.max(...data.steps.slice(2).map(d=>d.won))+'%'
  b.append(i);el('plot').append(b)
 }
 document.querySelectorAll('[data-go]').forEach(b=>{bars.push(b);b.onclick=()=>choose(b.dataset.go)})
 const modes=document.querySelectorAll('[data-mode]')
 modes.forEach(b=>b.onclick=()=>{
  mode=b.dataset.mode
  modes.forEach(v=>v.setAttribute('aria-pressed',v===b))
  update()
 })
 el('stage').oninput=e=>choose(e.target.value)
 el('minus').onclick=()=>zoomBy(.8)
 el('plus').onclick=()=>zoomBy(1.25)
 el('home').onclick=()=>{yaw=.48;pitch=.32;zoom=1;draw()}
 el('go').onclick=()=>{
  if(timer){stop();return}
  if(layer>=43)layer=7
  update()
  el('go').textContent='Pause'
  timer=setInterval(()=>{layer++;update();if(layer===43)stop()},380)
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+.009*(e.clientX-drag[0]);pitch=drag[3]+.009*(e.clientY-drag[1]);draw()
 }
 canvas.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')zoomBy(1.25)
  if(e.key==='-')zoomBy(.8)
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  yaw+=e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0
  pitch+=e.key==='ArrowDown'?-.13:e.key==='ArrowUp'?.13:0
  draw()
 }
 new ResizeObserver(draw).observe(canvas)
 choose(el('stage').value)
}
Promise.all([fetch('reach.bin').then(r=>r.arrayBuffer()),fetch('reach.json').then(r=>r.json())])
 .then(([bytes,stats])=>{data=decode(bytes,stats);start()})
 .catch(e=>{el('notice').hidden=false;el('notice').textContent='Could not draw the sheet. Reload to retry.';console.error(e)})
