import * as T from './three.js'
import {TAU,length as L,wrap,point} from './ribbon.js'
import {shapes,locate} from './shapes.js'

const cream=0xfff1ce,metal=0x777e99,charcoal=0x131222,teal=0x133855
const red=[2,.032,.105],green=[.06,1.75,.88],light=[1.9,1.75,1.39]
const models=new Map()
function helicopter(paint){
 const g=shapes(),{box,rod,oval,quad}=g
 // Bubble canopy, separate windscreen halves, sills, belly and engine.
 oval(0,1.5,-.24,1.06,1.11,2.07,paint,18,11)
 oval(0,1.79,-.72,1.046,.913,1.69,teal,20,10)
 oval(0,1.03,-.4,.95,.56,1.84,charcoal,16,7)
 oval(0,2.48,.49,.72,.47,1.53,paint,14,9)
 rod([0,1.45,-2.33],[0,2.67,-1.03],.048,cream)
 for(const k of [-1,1]){
  const X=x=>k*x
  for(const z of [-.57,.49]){
   const x=z<0?1.027:.965
   quad([X(x),1.45,z-.44],[X(x),1.45,z+.42],[X(.82),2.32,z+.37],[X(.82),2.32,z-.39],teal)
   rod([X(x),1.45,z-.44],[X(.82),2.34,z-.39],.043,cream)
   rod([X(x+.02),1.32,z+.1],[X(x+.02),1.32,z+.32],.026,metal)
  }
  rod([X(.94),1.22,-1.22],[X(1.04),1.22,.89],.072,paint)
  for(const z of [-.85,.78])rod([X(.54),.94,z],[X(1.1),.13,z],.072,metal)
  rod([X(1.1),.09,-1.64],[X(1.1),.09,1.66],.078,charcoal)
  rod([X(1.1),.09,-1.64],[X(1.1),.32,-2.07],.078,metal)
  rod([X(.38),2.61,1.18],[X(.38),2.72,1.99],.192,metal)
  oval(X(.38),2.72,2.0,.163,.164,.017,charcoal)
  oval(X(1.075),1.27,.74,.072,.065,.085,k>0?green:red)
  oval(X(.24),1,-2.03,.117,.084,.098,light)
 }
 rod([0,1.64,.84],[0,2.02,6.14],.59,paint,.12,12)
 rod([0,1.76,2.56],[0,1.8,3.11],.46,cream,.414,12)
 rod([0,1.47,5.53],[0,3.39,6.32],.31,paint,.139,6)
 box(0,2.04,4.53,2.45,.071,.42,cream)
 box(0,2.05,4.65,2.55,.076,.14,paint)
 box(0,3.43,6.32,.22,.137,.24,red)
 rod([0,2.66,0],[0,3.37,0],.102,metal)
 rod([-.39,2.25,5.88],[.29,2.25,5.88],.094,metal)
 for(const k of [-1,1])rod([k*.28,2.84,0],[k*.58,3.32,0],.038,charcoal)
 return g.mesh()
}
function rotor(radius,count){
 const g=shapes()
 for(let j=0;j<count;j++){
  const a=j*TAU/count
  function p(d,w){return [d*Math.cos(a)-w*Math.sin(a),0,d*Math.sin(a)+w*Math.cos(a)]}
  for(const [i,k,c] of [[.025,.16,metal],[.16,.91,charcoal],[.91,1,cream]])
   g.quad(p(i*radius,-.14),p(k*radius,-.11),p(k*radius,.11),p(i*radius,.14),c)
 }
 g.oval(0,.02,0,.27,.1,.27,metal,8,4)
 return g.mesh()
}
function downwash(){
 const g=new T.PlaneGeometry(9,11).rotateX(-Math.PI/2)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 st;
   void main(){st=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;
   void main(){
    vec2 q=st*vec2(.58,.33);
    float halo=exp(-dot(q,q));
    float boom=exp(-abs(st.x)*3.-abs(st.y-2.7)*.89);
    gl_FragColor=vec4(.026,.018,.055,min(.76,.79*halo+.42*boom));
   }`})
 return new T.Mesh(g,m)
}
function jet(paint){
 const g=shapes(),{box,rod,oval,quad}=g
 const glass=0x17253d
 oval(0,2.86,-.2,1.85,1.93,16.86,cream,20,22)
 oval(0,2.61,-10.83,1.57,1.55,6.66,cream,20,12)
 oval(0,3.41,-14.64,1.17,.39,1.81,glass,14,8)
 for(const k of [-1,1]){
  quad([k*.4,2.1,-2.8],[17*k,3.2,5.6],[17*k,3.3,6.9],[k*.4,2.2,4.44],0xb8c2d4)
  quad([k*17,3.2,5.6],[k*17.61,5.12,6.45],[k*17.61,5.12,7.16],[k*17,3.3,6.9],paint)
  rod([k*1.63,2.03,-2.19],[k*17,3.18,5.6],.227,metal,.081)
  quad([0,3,10.42],[6.65*k,4.34,15.21],[6.65*k,4.4,16.24],[0,3,14.77],cream)
  box(k*5.73,2.06,.17,.46,1.2,2.45,metal)
  rod([k*5.73,1.42,-2.14],[k*5.73,1.42,1.94],1.12,paint,.83,18)
  rod([k*5.73,1.42,-2.15],[k*5.73,1.42,-2.31],1.14,cream,1.14,18)
  rod([k*5.73,1.42,-2.33],[k*5.73,1.42,-2.36],.984,charcoal,.984,18)
  oval(k*5.73,1.42,-2.4,.21,.21,.29,metal)
  for(let i=-16;i<=17;i++){
   const z=.64*i
   oval(k*(1.84*Math.sqrt(1-((z+.2)/16.86)**2)),3.27,z,.07,.19,.128,i%7?light:glass,6,4)
  }
  oval(17.02*k,3.26,6.3,.21,.18,.2,k>0?green:red)
  rod([k*1.77,2.2,-2],[k*1.37,2.14,10.56],.125,paint)
  rod([k*2,2.09,2],[k*2,.41,2],.09,metal)
  rod([k*1.8,.4,2],[k*2.22,.4,2],.39,charcoal)
 }
 quad([0,3.35,8],[0,9.53,14.74],[0,9.53,16.38],[0,2.87,15.76],paint)
 rod([0,9.5,14.7],[0,9.5,16.4],.12,cream)
 rod([0,1.75,-11],[0,.36,-11],.119,metal)
 rod([-.3,.36,-11],[.3,.36,-11],.36,charcoal)
 oval(0,4.86,-.8,.14,.16,.14,red)
 return g.mesh()
}
function model(key,make){
 if(!models.has(key))models.set(key,make())
 return models.get(key).clone()
}
export function aircraft(scene,paint=0xff4d47,isJet=false){
 const root=new T.Group()
 const body=model((isJet?'jet':'heli')+paint,()=>isJet?jet(paint):helicopter(paint))
 root.add(body);scene.add(root)
 let main,tail
 if(!isJet){
  main=model('blades',()=>rotor(5.38,4))
  tail=model('tail',()=>rotor(.98,3))
  main.position.y=3.36;tail.position.set(-.4,2.25,5.88)
  tail.rotation.z=Math.PI/2;tail.scale.setScalar(.88)
  const trail=model('rotor-trail',()=>{
   const m=new T.Mesh(new T.RingGeometry(.41,5.38,64,1,0,.58),new T.MeshBasicMaterial({
    color:0xbba2cd,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.089
   }))
   const fan=new T.Group()
   for(let i=0;i<4;i++){
    const blade=m.clone()
    blade.rotation.set(-Math.PI/2,0,i*Math.PI/2-.58)
    fan.add(blade)
   }
   return fan
  })
  main.add(trail)
  root.add(main,tail)
 }
 const shadow=model('rotor-shadow',downwash)
 if(isJet)shadow.scale.set(4,1,6)
 root.add(shadow)
 const strobe=model('flash',()=>{
  const g=shapes();g.oval(0,0,0,.16,.14,.16,[3.1,.27,.16],6,4)
  return g.mesh()
 })
 strobe.position.set(0,isJet?4.85:3.47,isJet?0:6.32);root.add(strobe)
 return {root,pose(s,x,h,yaw,pitch,roll,time,spinning=true,space=null){
  if(space){
   root.position.copy(space.p)
   root.quaternion.copy(space.q)
   root.rotateZ(space.bank)
  }else locate(root,s,x,h,yaw,pitch,roll,h<18)
  shadow.visible=!space&&h<.11
  shadow.position.y=.12/root.scale.y
  strobe.visible=spinning&&time%1.35<.136
  if(main){
   main.children[0].visible=spinning
   main.rotation.y=spinning?time*23:.28
   tail.rotation.x=spinning?time*51:.13
  }
 },dispose(){scene.remove(root)}}
}

// Aircraft are kinematic scenery. Heights follow the local sky, with
// a complete oriented circuit taking two trips around the ribbon.
export function airTraffic(scene,field){
 const moving=[],parked=[]
 for(const base of [0,L]){
  for(const [n,x,s] of field.pads){
   if(![2,5,12,15,19,23,26].includes(n))continue
   const heli=aircraft(scene,[0x47c6e7,0xf49f2b,0xec427a][n%3])
   heli.pose(s+base,x,.034,-.36,0,0,0,false);parked.push(heli.root)
  }
  for(const [i,[x,s]] of field.stands.entries()){
   if(i<2)continue
   const plane=aircraft(scene,i%2?0x217db4:0xe04855,true)
   plane.root.scale.setScalar(.53)
   plane.pose(s+base+17,x,.029,.2,0,0,0,false);parked.push(plane.root)
  }
 }
 for(let i=0;i<12;i++){
  const plane=i%3===2
  const craft=aircraft(scene,[0xeb4840,0x4bd3c2,0x5248d4,0xffb424,0x1688d0][i%5],plane)
  if(!plane)craft.root.scale.setScalar(1.14)
  moving.push({craft,plane,i})
 }
 return function update(t,camera){
  for(const obj of parked)obj.visible=obj.position.distanceToSquared(camera.position)<1300**2
  for(const {craft,plane,i} of moving){
   const dir=i%2?-1:1,rate=plane?112:41
   let s=i*L/6+dir*t*rate+470,x=Math.sin(s/403+i)*35
   let h=132+23*Math.cos(i+s/271),yaw=Math.atan(.087*Math.cos(s/403+i))
   if(plane){x=149*Math.sin(s/780);h=382+65*Math.cos(s/581);yaw=.19*Math.cos(s/780)}
   if(i===4||i===10){
    s=3366+(i===10?L:0)+t*29
    x=9*Math.sin(s/105)
    h=45+12*Math.cos(s/155)
    yaw=Math.atan(.086*Math.cos(s/105))
   }
   if(i===0||i===6){
    // The local sightseeing shuttle climbs clear before crossing the city.
    const phase=wrap(t+(i===6?61:0),128)
    const u=Math.max(0,Math.min(1,(phase-7)/114)),a=u*TAU
    const lift=Math.min(1,Math.max(0,Math.min(phase-3,125-phase)/10))
    h=.024+218*lift*lift*(3-2*lift)
    s=831.6+i*L/6+1280*(1-Math.cos(a))
    x=476-205*(1-Math.cos(a))-106*Math.sin(a)
    yaw=Math.atan2(-205*Math.sin(a)-106*Math.cos(a),1280*Math.sin(a))
   }
   const airborne=Math.min(1,h/8)
   craft.pose(s,x,h,yaw+(dir<0?Math.PI:0),airborne*(plane?.035:-.051),airborne*.09*Math.sin(t*.34+i),t+i)
   craft.root.visible=craft.root.position.distanceToSquared(camera.position)<(plane?3900:2200)**2
  }
 }
}

export function helipads(data,base,quad,dot){
 for(const [number,x,s,r] of data.pads){
  const P=(a,b,h=.12)=>point(s+base+b,x+a,2+h)
  const R=Math.max(4.9,r*1.32)
  function ring(radius,i,y){return P(Math.cos(i*TAU/48)*radius,Math.sin(i*TAU/48)*radius,y)}
  for(let i=0;i<48;i++){
   quad(P(0,0),ring(R+.52,i,.12),ring(R+.52,i+1,.12),P(0,0),[.09,.105,.155])
   quad(ring(R,i,.17),ring(R+.29,i,.17),ring(R+.29,i+1,.17),ring(R,i+1,.17),[1,.72,.17])
   if(i%6===0)dot(ring(R+.44,i,.26),[.09,1.6,1.25],1.45)
  }
  // Paint the mapped pad reference under the H. The unnumbered pad
  // has no invented identifier.
  if(number){
   const digits=String(number)
   const bars=[[0,.51,1,0],[.38,.26,0,1],[.38,-.26,0,1],[0,-.51,1,0],[-.38,-.26,0,1],[-.38,.26,0,1],[0,0,1,0]]
   for(let j=0;j<digits.length;j++)for(let i=0;i<7;i++){
    if(!([63,6,91,79,102,109,125,7,127,111][digits[j]]&(1<<i)))continue
    const [u,v,h,k]=bars[i],a=u+(j-(digits.length-1)/2)*1.22,b=v-3.11,w=.078+h*.34,d=.078+k*.19
    quad(P(a-w,b-d,.19),P(a+w,b-d,.19),P(a+w,b+d,.19),P(a-w,b+d,.19),[1,.77,.36])
   }
  }
  for(const k of [-1,1])quad(P(k*1.3,-2,.18),P(k*1.87,-2,.18),P(k*1.87,2,.18),P(k*1.3,2,.18),light)
  quad(P(-1.3,-.245,.18),P(1.3,-.245,.18),P(1.3,.245,.18),P(-1.3,.245,.18),light)
 }
 for(const [d,w] of data.lanes)if(d>=7)for(let i=2;i<w.length;i+=2){
  const x=w[i-2],s=w[i-1],dx=w[i]-x,ds=w[i+1]-s,len=Math.hypot(dx,ds)
  for(let j=0;j<len;j+=16)for(const k of [-1,1])
   dot(point(s+base+(j*ds+k*dx*d/2)/len,x+(j*dx-k*ds*d/2)/len,2.39),[.06,.42,1.56],1.64)
 }
}
