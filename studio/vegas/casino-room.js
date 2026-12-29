import * as T from './three.js'

export const tables=[
 {x:-3.05,z:5.5,game:'blackjack',name:'Blackjack',id:'01'},
 {x:3.05,z:5.5,game:'roulette',name:'Roulette',id:'02'},
 {x:-3.05,z:-4.7,game:'roulette',name:'Roulette',id:'03'},
 {x:3.05,z:-4.7,game:'blackjack',name:'Blackjack',id:'04'}
]
const pi=Math.PI,TAU=2*pi
const gold=0xe8ad5c,ebony=0x261321,oak=0x622b24,rose=0x9f2249,green=0x027464,cream=0xffdfab
export function makeRoom(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(67,1,.055,64)
 const scene=new T.Scene()
 scene.background=new T.Color(0x210f24)
 scene.fog=new T.FogExp2(0x300f2b,.023)
 const light=new T.HemisphereLight(0xffead5,0xec8199,1.65)
 scene.add(light)
 const daylight=new T.DirectionalLight(0xffe2c6,1.55)
 daylight.position.set(4,12,7)
 scene.add(daylight)
 const rim=new T.DirectionalLight(0xff78ad,1)
 rim.position.set(-4,3,-8);scene.add(rim)
 const lit=new T.MeshPhongMaterial({color:0xffffff,shininess:18,specular:0x160d08})
 const bright=new T.MeshBasicMaterial({color:0xffffff})
 const shapes={box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,24),
  cone:new T.CylinderGeometry(.56,1,1,16),ball:new T.SphereGeometry(1,12,9),gem:new T.OctahedronGeometry(1)}
 const batches=new Map(),helper=new T.Object3D(),walls=[],solids=[],hits=[]
 function part(shape,x,y,z,w,h,d,color,glow=false,ry=0,rz=0,rx=0){
  helper.rotation.set(rx,ry,rz,'YXZ')
  helper.position.set(x,y,z);helper.scale.set(w,h,d);helper.updateMatrix()
  const k=shape+(glow?'*':'')
  if(!batches.has(k))batches.set(k,{g:shapes[shape],m:glow?bright:lit,items:[]})
  batches.get(k).items.push([helper.matrix.clone(),new T.Color(color)])
 }
 const box=(...a)=>part('box',...a),ball=(...a)=>part('ball',...a),cyl=(...a)=>part('round',...a)
 const disk=(x,y,z,r,h,col,on)=>cyl(x,y,z,r,h,r,col,on)
 function ring(x,y,z,r,t,color,on=false){
  const k='ring'+t/r
  if(!shapes[k])shapes[k]=new T.TorusGeometry(1,t/r,6,56)
  part(k,x,y,z,r,r,r,color,on,0,0,pi/2)
 }
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 const planeGeo=new T.PlaneGeometry()
 function panel(tex,x,y,z,w,h,ry=0,rx=0,transparent=false){
  const m=new T.Mesh(planeGeo,new T.MeshBasicMaterial({map:tex,transparent,depthWrite:!transparent}))
  m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.set(rx,ry,0,'YXZ')
  scene.add(m);return m
 }
 const shade=paint(128,128,g=>{
  const r=g.createRadialGradient(64,64,0,64,64,64)
  r.addColorStop(0,'#09000ddd');r.addColorStop(.5,'#09000d88');r.addColorStop(1,'#09000d00')
  g.fillStyle=r;g.fillRect(0,0,128,128)
 })
 function shadow(x,z,w,d){panel(shade,x,.009,z,w,d,0,-pi/2,true)}
 const carpet=paint(512,512,(g,w,h)=>{
  g.fillStyle='#41102a';g.fillRect(0,0,w,h)
  for(let x=-256;x<=768;x+=256)for(let y=(x/256%2)*128-256;y<900;y+=256){
   g.save();g.translate(x,y)
   for(let j=0;j<8;j++){
    g.strokeStyle=['#bd7f4d','#651638','#a93058','#8d3454'][j%4]
    g.lineWidth=j===0?3:6
    g.beginPath();g.moveTo(0,-110+j*10);g.quadraticCurveTo(15,0,117-j*10,0);g.quadraticCurveTo(18,8,0,109-j*10)
    g.quadraticCurveTo(-18,8,-117+j*10,0);g.quadraticCurveTo(-15,0,0,-110+j*10);g.stroke()
   }
   g.fillStyle='#ffcd77';g.fillRect(-3,-4,6,8);g.restore()
  }
  for(let i=0;i<65000;i++){
   g.fillStyle=i%2?'#16051e35':'#ffa2aa1c';g.fillRect(Math.random()*512,Math.random()*512,1,2)
  }
 })
 carpet.wrapS=carpet.wrapT=T.RepeatWrapping;carpet.repeat.set(7,9)
 panel(carpet,0,0,0,28,36,0,-pi/2)
 for(const side of [-1,1]){
  for(const d of [1.26,1.34,1.55])box(d*side,.004,0,.025,.007,35,gold)
  box(side*1.45,.004,0,.17,.005,35,0x841536)
  for(let z=-17;z<=17;z++)box(side*1.45,.006,z,.115,.006,.115,gold,false,pi/4)
 }
 // Inlaid ceiling, stepped cornices, velvet wall panels and ribbed columns.
 box(0,5.9,0,28,.2,36,0x231424)
 for(let i=-12;i<=12;i+=4){
  box(i,5.74,0,.13,.16,36,0xaa6e48)
  box(i+.14,5.73,0,.022,.04,36,cream,true)
 }
 for(let i=-16;i<=16;i+=4)box(0,5.76,i,28,.12,.08,gold)
 for(const s of [-1,1]){
  box(13.95*s,2.9,0,.15,5.8,36,0x37102c)
  box(0,2.9,s*17.95,28,5.8,.15,0x37102c)
  for(const [y,h,c] of [[.15,.27,ebony],[.32,.055,gold],[3.3,.05,gold],[4.83,.33,ebony],[4.64,.05,0xff6297],[5.06,.07,cream],[5.44,.45,0x67233b]]){
   box(13.75*s,y,0,.36,h,36,c,h<.09)
   box(0,y,17.75*s,28,h,.36,c,h<.09)
  }
  for(let z=-17;z<=17;z+=1)box(13.76*s,2.5,z,.14,4.3,.05,gold)
  for(let x=-13;x<=13;x+=1)box(x,2.5,s*17.76,.05,4.3,.14,gold)
  for(let z=-12;z<16;z+=7.5){
   const x=s*6.65
   solids.push([x,z,.64,.64])
   shadow(x,z,2.4,2.4)
   disk(x,2.9,z,.41,5.8,0x481833)
   for(let i=0;i<14;i++){
    const a=TAU*i/14
    disk(x+.41*Math.cos(a),2.73,z+.41*Math.sin(a),.023,4.78,i%2?gold:0xffce86,true)
   }
   for(const [y,r,h,c] of [[.22,.56,.42,ebony],[.45,.55,.07,gold],[.51,.46,.04,cream],[4.51,.48,.12,gold],[4.82,.54,.36,0xffd49c],[5.08,.62,.08,gold],[5.22,.75,.13,rose],[5.51,.94,.38,ebony],[5.72,1.04,.09,gold]]){
    disk(x,y,z,r,h,c,c===cream||c===0xffd49c)
   }
  }
 }
 const halo=paint(128,128,g=>{
  const v=g.createRadialGradient(64,64,0,64,64,64)
  v.addColorStop(0,'#ffedbdcc');v.addColorStop(.21,'#ffbe6036');v.addColorStop(1,'#ff883300')
  g.fillStyle=v;g.fillRect(0,0,128,128)
 })
 function glint(x,y,z,w,h){
  const m=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false}))
  m.position.set(x,y,z);m.scale.set(w,h,1);scene.add(m)
 }
 function chandelier(x,z,r){
  disk(x,5.61,z,2.18*r,.23,0x431734)
  disk(x,5.45,z,1.86*r,.12,0x823d3b)
  disk(x,5.37,z,1.59*r,.08,0x491b2e)
  for(let k=0;k<4;k++){
   const rr=(1.9-k*.39)*r
   ring(x,5.44-k*.076,z,rr,.039,gold,true)
   ring(x,5.43-k*.076,z,rr-.1,.018,cream,true)
  }
  for(let t=0;t<3;t++){
   const rr=(1.12-.34*t)*r,y=4.91-.42*t
   disk(x,y,z,rr,.115,gold)
   ring(x,y-.056,z,rr,.03,cream,true)
   const n=40-9*t
   for(let i=0;i<n;i++){
    const a=i*TAU/n,u=x+Math.cos(a)*rr*.955,v=z+Math.sin(a)*rr*.955,h=.33+.18*Math.sin(a*6)**2
    disk(u,y-.24,v,.023,h,0xffd673,true)
    part('gem',u,y-.16-h*.64,v,.08,h*.46,.08,i%3?0xfff5cd:0xf29b87,true)
   }
  }
  ball(x,3.75,z,.26,.26,.26,cream,true)
  glint(x,4.15,z,r*3.4,2.6)
 }
 for(const z of [-11.5,-3,5.8,14.4])chandelier(0,z,1.18)
 for(const x of [-9,9])for(const z of [-7,4,11])chandelier(x,z,.74)
 function stool(x,z,angle){
  disk(x,.045,z,.295,.075,ebony)
  disk(x,.095,z,.23,.025,gold)
  disk(x,.39,z,.064,.65,gold);ring(x,.28,z,.238,.017,gold)
  disk(x,.705,z,.308,.09,gold)
  disk(x,.776,z,.322,.112,rose)
  const dx=Math.sin(angle)*.267,dz=Math.cos(angle)*.267
  box(x+dx,.986,z+dz,.51,.413,.088,rose,false,angle)
  box(x+dx,1.187,z+dz,.52,.034,.097,gold,false,angle)
 }
 // Sculpted croupiers, cocktail staff and patrons.
 function person(x,z,angle,seat,shirt,tone,hair,style){
  const s=Math.sin(angle),c=Math.cos(angle),dy=seat?-.35:0
  const piece=(shape,X,Y,Z,w,h,d,col,rz=0,rx=0)=>part(shape,x+X*c+Z*s,Y+dy,z-X*s+Z*c,w,h,d,col,false,angle,rz,rx)
  for(const side of [-1,1]){
   if(!seat)piece('round',side*.089,.454,0,.09,.91,.097,ebony)
   else piece('box',side*.11,.836,.185,.163,.15,.46,ebony)
   piece('round',side*.246,1.216,.068,.072,.414,.083,shirt,side*.22,-.35)
   piece('round',side*.261,1.041,.254,.063,.335,.073,shirt,0,-1.46)
   piece('ball',side*.24,1.045,.455,.071,.041,.1,tone)
  }
  piece('ball',0,1.158,0,.241,.368,.16,shirt)
  piece('round',0,1.494,0,.072,.14,.082,tone)
  piece('ball',0,1.671,.02,.14,.184,.151,tone)
  piece('ball',0,1.776,-.017,.149,.119,.155,hair)
  piece('ball',0,1.685,-.082,.146,.173,.085,hair)
  if(style===1)piece('ball',0,1.743,-.166,.11,.125,.113,hair)
  if(style===2)piece('ball',0,1.57,-.109,.17,.276,.125,hair)
  piece('ball',0,1.657,.167,.025,.027,.025,tone)
  for(const i of [-1,1])piece('ball',i*.057,1.69,.161,.015,.009,.011,ebony)
  if(!seat){
   piece('ball',0,1.24,.073,.218,.266,.132,ebony)
   piece('box',0,1.377,.183,.098,.105,.012,0xfff1d9)
   piece('box',0,1.43,.202,.125,.046,.028,rose)
   piece('box',.117,1.324,.19,.086,.034,.015,gold)
  }
 }
 const poster=(word,sub,color='#ff498f')=>paint(1024,300,(g,w,h)=>{
  g.fillStyle='#1e0e24';g.fillRect(0,0,w,h)
  g.strokeStyle='#c79156';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12)
  g.strokeStyle=color;g.lineWidth=2;g.strokeRect(16,16,w-32,h-32)
  g.shadowBlur=23;g.shadowColor=color;g.fillStyle=color
  g.textAlign='center';g.font='italic bold 158px Georgia,serif'
  g.fillText(word,512,174,880);g.fillStyle='#fff7cd';g.font='40px sans-serif';g.fillText(sub,512,252,930)
  for(const x of [67,957]){g.font='48px serif';g.fillText('✦',x,167)}
 })
 const gameSigns={blackjack:poster('Blackjack','✧    3   T O   2    ✧','#ff88aa'),roulette:poster('Roulette','✧    S I N G L E   Z E R O    ✧','#5cf5cc')}
 function gameTable(t,i){
  const {x,z,game}=t,bj=game==='blackjack'
  solids.push([x,z,1.98,1.66])
  shadow(x,z,5.1,4.25)
  cyl(x,.51,z,1.305,.95,.641,ebony)
  cyl(x,.12,z,1.356,.082,.68,gold)
  cyl(x,.82,z,1.481,.06,.808,gold)
  cyl(x,.92,z,1.669,.15,.923,oak)
  cyl(x,.951,z,1.684,.054,.931,gold,true)
  cyl(x,1.017,z,1.733,.121,.982,ebony)
  cyl(x,1.078,z,1.581,.022,.834,bj?green:0x086558)
  ring(x,1.096,z,.56,.005,gold)
  const m=new T.Mesh(new T.BoxGeometry(3.6,1.6,2.1),new T.MeshBasicMaterial())
  m.position.set(x,.86,z);m.userData.table=t;hits.push(m);m.updateMatrixWorld()
  for(let k=-2;k<=2;k++){
   const a=k*.61,xx=x+Math.sin(a)*1.97,zz=z+Math.cos(a)*1.397
   stool(xx,zz,a)
   if(Math.abs(k)===2&&((i+k+2)%3!==1||k<0))
    person(xx,zz,pi+a,true,[0x84365d,0x175375,0x354452,0x9e5239][i],k>0?0xf0b692:0x995c40,k>0?0xd48d47:0x211221,k>0?2:0)
  }
  person(x,z-1.06,0,false,0xfff8e2,i%2?0xae6648:0xe4a078,0x281822,i%2?0:1)
  for(let k=0;k<7;k++){
   const xx=x+(k-3)*.084
   for(let j=0;j<6;j++)disk(xx,1.098+j*.014,z-.47,.038,.013,[rose,cream,green,ebony][k%4])
  }
  if(bj){
   for(let k=-2;k<=2;k++){
    const a=k*.561,u=x+Math.sin(a)*1.28,v=z+Math.cos(a)*.625
    ring(u,1.099,v,.105,.006,cream)
    box(u,1.11,v-.21,.087,.01,.13,cream,false,a)
    box(u+.048,1.12,v-.19,.087,.01,.13,cream,false,a+.24)
   }
  }else{
   disk(x-.76,1.17,z,.463,.158,oak)
   ring(x-.76,1.25,z,.438,.02,gold)
   for(let j=0;j<37;j++){
    const a=j*TAU/37
    box(x-.76+.331*Math.sin(a),1.254,z+.331*Math.cos(a),.055,.022,.12,j===0?green:j%2?rose:ebony,false,a)
   }
   disk(x-.76,1.35,z,.048,.21,gold)
   for(let k=0;k<36;k++)box(x+.124+Math.floor(k/3)*.104,1.101,z+(k%3-1)*.11,.09,.013,.092,k%2?ebony:rose)
  }
  for(const j of [-1,1])disk(x+j*1.07,3.776,z,.014,3.92,gold)
  box(x,2.61,z,2.46,.779,.125,ebony)
  panel(gameSigns[game],x,2.61,z+.067,2.45,.754)
  panel(gameSigns[game],x,2.61,z-.067,2.45,.754,pi)
 }
 tables.forEach(gameTable)
 const slots=['#ff4979','#ffc653','#39def5','#b274ff'].map((ink,i)=>paint(256,336,g=>{
  const v=g.createLinearGradient(0,0,0,336)
  v.addColorStop(0,ink);v.addColorStop(.29,'#20133f');v.addColorStop(1,'#781434')
  g.fillStyle=v;g.fillRect(0,0,256,336)
  g.textAlign='center';g.fillStyle='white';g.font='bold italic 40px serif'
  g.fillText(['LUCKY 7','ROYAL','DIAMOND','QUEEN'][i],128,55,222)
  for(let k=0;k<3;k++){
   g.fillStyle='#ffeecf';g.fillRect(12+78*k,96,74,149)
   for(let j=0;j<3;j++){
    g.fillStyle=j===1?'#ce082e':'#673461';g.font='bold 46px serif'
    g.fillText(['7','✧','♥','♠'][(i+j+k)%4],48+78*k,137+j*46)
   }
  }
  g.fillStyle=ink;g.fillRect(16,268,224,5)
  g.font='bold 25px serif';g.fillText('✦   ✦   ✦',128,313)
 }))
 for(const s of [-1,1]){
  for(const x of [9.42,13])for(const z0 of [-11,-3,5,13]){
   const xx=x*s
   solids.push([xx-.35*s,z0,1,2.45])
   for(let j=-2;j<=2;j++){
    const z=z0+j*.91,k=(j+3+x|0)%4
    box(xx,1,z,.804,2,.861,ebony)
    box(xx-.45*s,.813,z,.49,.26,.79,oak)
    box(xx-.617*s,.977,z,.096,.05,.46,0xffbd56,true)
    for(const a of [-1,1])box(xx-.425*s,1.455,z+a*.382,.047,1.33,.028,[0xff4979,0xffc653,0x39def5,0xb274ff][k],true)
    panel(slots[k],xx-.444*s,1.516,z,.74,1.03,-s*pi/2)
    disk(xx,2.096,z,.25,.144,gold)
    ball(xx,2.209,z,.147,.127,.147,k%2?0xffd261:0xff62ae,true)
    stool(xx-1.07*s,z,-s*pi/2)
   }
  }
 }
 // The club entrance splits the back bar. Keep the centre aisle clear
 // all the way from the lobby, including the two rows of gaming tables.
 for(const d of [-1,1]){
  solids.push([d*4.27,-14.94,2.58,2.39])
  box(d*4.15,.54,-14.15,4.1,1.08,1.2,oak)
  for(let i=11;i<=29;i++)box(d*i*.205,.56,-13.54,.036,.93,.055,gold)
  box(d*4.15,1.092,-14.15,4.34,.091,1.47,ebony)
  box(d*4.15,1.028,-13.47,4.34,.034,.16,0xffcb6a,true)
  for(let i=2;i<=4;i++)stool(d*i*1.27,-12.94,0)
  box(d*1.88,1.7,-14.91,.3,3.4,1.26,ebony)
  for(let k=0;k<13;k++)cyl(d*(.12+.132*k),1.74,-14.73,.115,3.49,.105,k%2?0x981144:0x5c0b2b)
  for(let k=1;k<=14;k++)ball(d*1.86,.22*k,-14.25,.055,.055,.055,cream,true)
  box(d*1.73,.03,-12.73,.04,.05,3.54,gold,true)
 }
 box(0,.021,-12.72,3.42,.018,3.64,0x920937)
 box(0,1.73,-14.88,3.6,3.5,.05,ebony)
 const marquee=panel(poster('Knot Room','R O B O T   C A B A R E T'),0,3.85,-14.24,5.22,1.53)
 const door=new T.Mesh(new T.BoxGeometry(3.51,3.12,.1),new T.MeshBasicMaterial())
 door.position.set(0,1.56,-14.51);door.updateMatrixWorld()
 for(const m of [door,marquee]){
  m.userData.table={game:'club'}
  hits.push(m)
 }
 for(let y of [1.01,1.63,2.25]){
  box(0,y,-17.42,13,.048,.594,gold,true)
  for(let k=-22;k<=22;k++){
   const h=.23+.04*(k*k%5)
   disk(k*.279,y+h/2,-17.22,.068,h,[0x399f9d,0xb23449,0x954321,0xf4b82f][Math.abs(k)%4],true)
   disk(k*.279,y+h,-17.22,.029,.24,cream)
  }
 }
 panel(poster('The Strip','E X I T   T O   B O U L E V A R D'),0,3.83,17.37,5,1.41,pi)
 for(const a of [-1,1]){
  box(a*.83,1.46,17.55,1.6,2.92,.2,0x192d3b)
  for(const k of [-1,1])box(a*.83+k*.78,1.46,17.415,.041,2.92,.11,gold,true)
  box(a*.22,1.25,17.36,.046,.73,.11,gold)
 }
 for(const batch of batches.values()){
  const mesh=new T.InstancedMesh(batch.g,batch.m,batch.items.length)
  batch.items.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col)})
  scene.add(mesh)
 }
 const pose={x:0,z:12.55,yaw:0,pitch:-.067}
 function move(dx,dz){
  const ok=(x,z)=>Math.abs(x)<12.06&&Math.abs(z)<17.1&&!solids.some(([u,v,w,h])=>Math.abs(x-u)<w&&Math.abs(z-v)<h)
  if(ok(pose.x+dx,pose.z))pose.x+=dx
  if(ok(pose.x,pose.z+dz))pose.z+=dz
 }
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1800/Math.max(innerWidth,innerHeight)))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.fov=camera.aspect<.82?96:camera.aspect>2?64:69
  camera.updateProjectionMatrix()
 }
 function draw(x=pose.x,z=pose.z,yaw=pose.yaw,pitch=pose.pitch,h=1.61){
  camera.position.set(x,h,z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  renderer.render(scene,camera)
 }
 function pick(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
  return ray.intersectObjects(hits,false)[0]?.object.userData.table
 }
 function screen(table){
  const p=new T.Vector3(table.x,1.21,table.z).project(camera)
  return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,visible:p.z>=0&&p.z<1}
 }
 resize()
 return {pose,move,resize,draw,pick,screen,stats:renderer.info.render}
}
