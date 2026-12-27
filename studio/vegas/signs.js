import * as T from './three.js'
import {point,length as L,TAU} from './ribbon.js'
import {uniforms} from './materials.js'

// Original roadside marquees share a single canvas atlas and a single draw call.
const signs=[
 [0,108,7.6,'WELCOME','#ffc150'],
 [-34,1060,31,'MANDALAY BAY','#ffae4a'],[-32,1540,28,'LUXOR','#6cd6ff'],
 [-32,1910,24,'EXCALIBUR','#ef6173'],[-35,2230,27,'NEW YORK','#89defc'],
 [34,2320,31,'MGM GRAND','#3ce6a4'],[-32,2595,22,'PARK MGM','#9ef1a4'],
 [-32,2840,24,'ARIA','#9dddff'],[32,2992,26,'MIRACLE MILE','#fc6652'],
 [-32,3170,23,'COSMOPOLITAN','#d3a9ff'],[33,3261,22,'PLANET HOLLYWOOD','#ff4394'],
 [-34,3400,25,'BELLAGIO','#ffc56c'],[34,3488,29,'Paris','#f34573'],
 [34,3682,22,'HORSESHOE','#ffb161'],[-34,3800,26,'CAESARS PALACE','#ffbe55'],
 [32,3898,26,'Flamingo','#ff399f'],[33,4100,25,'LINQ','#5fdcff'],[-33,4238,22,'MIRAGE','#ffc771'],
 [32,4401,23,'THE VENETIAN','#ff9864'],[-34,4650,29,'TREASURE ISLAND','#e24e65'],
 [33,4870,28,'PALAZZO','#fcb378'],[33,5242,26,'Wynn','#ff926b'],
 [32,5545,28,'Encore','#ffc95f'],[-33,5980,30,'RESORTS WORLD','#ff3148'],
 [-34,6300,24,'CIRCUS CIRCUS','#fb48b8'],[32,6550,30,'FONTAINEBLEAU','#70beff'],
 [32,7060,22,'SAHARA','#d689ff'],[-32,7630,30,'THE STRAT','#ff577f']
]
export function marquees(scene,rod,dot){
 const tex=document.createElement('canvas')
 tex.width=2048;tex.height=2048
 const g=tex.getContext('2d'), positions=[],uv=[],idx=[]
 const text=(s,y,font,color,w=455)=>{
  g.fillStyle=color;g.font=font;g.textAlign='center';g.textBaseline='middle'
  g.fillText(s,256,y,w)
 }
 const circle=(x,y,r,color)=>{
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
 }
 signs.forEach(([x,s,h,label,col],i)=>{
  const u=i%4,v=Math.floor(i/4)
  g.save();g.translate(u*512,v*256)
  if(!i){
   g.strokeStyle='#ffac0b';g.lineWidth=19;g.lineJoin='round';g.fillStyle='#fff7e2'
   g.beginPath();g.moveTo(16,136);g.lineTo(256,40);g.lineTo(496,136);g.lineTo(256,240)
   g.closePath();g.fill();g.stroke()
   for(let k=0;k<7;k++){
    const a=118+k*46
    circle(a,50,24,'#ed543d');circle(a,50,20,'white')
    g.fillStyle='#dd2046';g.font='bold 32px sans-serif';g.textAlign='center'
    g.fillText(label[k],a,61)
   }
   text('to Fabulous',98,'italic bold 40px serif','#0d619b')
   text('LAS VEGAS',145,'bold 68px sans-serif','#ea1d2b',373)
   text('N E V A D A',192,'bold 28px sans-serif','#075e99')
  }else{
   const grad=g.createLinearGradient(0,0,0,256)
   grad.addColorStop(0,col);grad.addColorStop(.26,'#201329');grad.addColorStop(.69,'#0c0b29');grad.addColorStop(1,col)
   g.fillStyle=grad;g.fillRect(0,0,512,256);g.lineWidth=7;g.strokeStyle=col;g.strokeRect(12,12,488,232)
   for(let k=0;k<25;k++)for(let y of [13,243])circle(16+20*k,y,4,'#fffae7')
   g.shadowBlur=17;g.shadowColor=col
   text('✧  ✦  ✧',60,'32px serif',col)
   text(label,130,(label[1]===label[1].toLowerCase()?'italic 108px serif':i%3===0?'bold 76px sans-serif':'83px serif'),'#fff7df')
   text('L A S   V E G A S',205,'22px sans-serif',col)
  }
  g.restore()
  const color=new T.Color(col).toArray().map(x=>Math.sqrt(x))
  for(const base of [0,L]){
   const P=(a,y,z=0)=>point(base+s+z+Math.sign(x)*.42*a,x+a,2+y)
   const w=i?8.8:3.8,y=h-w
   for(let k of [-1,1]){
    rod(P(k*w*.68,0),P(k*w*.68,h),i?.46:.1,i?[.16,.12,.24]:[.08,.7,.79])
    if(i){
     rod(P(k*w*.65,0),P(k*w*.65,h),.19,color)
     for(let d of [y,h])dot(P(k*w,d),color,3)
    }
    const n=positions.length/3
    for(let [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
     positions.push(...P(k*(1-2*a)*w,h-w*b,k*(i?.53:.12)))
     uv.push((u+.004+.992*a)/4,(v+.007+.986*b)/8)
    }
    idx.push(n,n+1,n+2,n+2,n+3,n)
   }
   if(!i){
    for(let k=0;k<4;k++){
     const a=k*Math.PI/4
     rod(P(-2+Math.cos(a),h+Math.sin(a)),P(-2-Math.cos(a),h-Math.sin(a)),.073,[1,.19,.05])
    }
    dot(P(-2,h),[1,.08,.05],.8)
   }
  }
 })
 const map=new T.CanvasTexture(tex);map.flipY=false;map.anisotropy=4
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.2,side:T.DoubleSide})))
}
// A soft column of scattered light above the pyramid, fading toward space.
export function beam(scene,origin,top){
 const a=new T.Vector3(...origin),b=new T.Vector3(...top)
 const axis=b.clone().sub(a).normalize()
 const object=new T.Mesh(new T.CylinderGeometry(18,2.8,650,10,1,true),
  new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms,side:T.DoubleSide,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;uniform float sun;
   void main(){gl_FragColor=vec4(.62,.8,1.,.31*pow(1.-st.y,3.)*(1.-sun));}`}))
 object.position.copy(b).addScaledVector(axis,325)
 object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
 scene.add(object)
}
