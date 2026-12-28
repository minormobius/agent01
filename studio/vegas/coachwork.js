import * as T from './three.js'
import {roadFrame,roadAngle,frame,point,TAU} from './ribbon.js'
import {clamp} from './motor.js'

// Chassis coordinates: right, up, forward. Use the same plastic displacement
// field on the shell, lights, glazing and wheels so seams stay attached.
export function deform(x,y,s,dents){
 let a=0,b=0,c=0,scar=0
 for(const d of dents){
  const u=x-d.x,v=s-d.s,depth=d.depth
  const reach=.58+depth*1.2
  const r=(u*u+v*v+(y-.57)**2*.45)/(reach*reach)
  if(r>4)continue
  const k=depth*Math.exp(-r*1.4)
  const buckle=Math.sin(8*(u*d.ds-v*d.dx)+y*5.9)*Math.cos(7*v+u*4+y*3)
  a+=k*(-d.dx*.59+.12*buckle)
  c+=k*(-d.ds+.14*buckle)
  b+=k*(.151*buckle+.28*Math.sin(y*2.85-.85)+.081)
  scar+=k*(1+.5*buckle)
 }
 return [x+clamp(a,-.6,.6),Math.max(.01,y+clamp(b,-.34,.75)),s+clamp(c,-1.15,1.15),Math.min(1,scar)]
}
const dark=[.036,.031,.065],rubber=[.019,.016,.029],steel=[.55,.55,.66],glass=[.033,.058,.112]
const red=[1.6,.016,.027],head=[1.22,1.61,1.92],flame=[.18,1.27,2.85]
const colors=[[.86,.92,1],[.62,.09,.23],[.16,.45,.82],[.86,.56,.11],[.075,.088,.17],[.15,.68,.68],[.63,.57,.8]]
const bodyVertex=`
 attribute vec3 tint;
 attribute vec2 axle;
 uniform float turn,steering;
 attribute float kind,scar;
 varying vec3 ink,world,local;
 varying float role,damage;
 void main(){
   vec3 p=position;
   if(axle.x>0.){
     float a=cos(turn),b=sin(turn);
     p.yz=mat2(a,b,-b,a)*(p.yz-axle)+axle;
     if(axle.y>0.){
       vec2 hub=vec2(sign(p.x)*.91,axle.y);
       float c=cos(steering),d=sin(steering);
       p.xz=mat2(c,-d,d,c)*(p.xz-hub)+hub;
     }
   }
   world=(modelMatrix*vec4(p,1.)).xyz;ink=tint;local=position;
   role=kind;damage=scar;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const bodyFragment=`
 varying vec3 ink,world,local;
 varying float role,damage;
 uniform float brake,nitro,station,tick;
 uniform vec3 up,right;
 void main(){
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  vec3 v=normalize(cameraPosition-world),r=reflect(-v,n);
  float sky=dot(r,up),rim=1.-max(0.,dot(n,v));
  float flank=dot(r,right),a=dot(n,up);
  float lamp=.5+.5*sin(station*.21+local.z*.48+flank*5.);
  vec3 neon=mix(vec3(.16,.73,1.),vec3(1.,.22,.46),smoothstep(-.2,.3,flank));
  float stripe=smoothstep(.51,.55,sky)*(1.-smoothstep(.58,.61,sky));
  vec3 spec=neon*(.04+.43*stripe+.3*pow(rim,3.)+.38*lamp*exp(-abs(sky-.12)*9.));
  spec+=vec3(.98,.81,.58)*pow(max(0.,dot(r,normalize(.31*right+up))),18.)*.48;
  vec3 col=ink*(.44+.43*a+.17*lamp)+spec;
  if(role>.5)col=ink*(.54+.38*a)+spec*.19;
  if(role>1.5)col=ink+spec*.85+vec3(.07,.093,.12)*max(0.,sky);
  if(role<.5||abs(role-2.)<.1){
   // Rows of light in the clear coat and the tinted glass. Reflections
   // move with the chassis even when the driver is orbiting a parked car.
   vec2 cell=vec2(flank*21.+station*.051+local.x*.32,sky*29.+local.y*.28);
   vec2 pane=abs(fract(cell)-.5);
   float windows=step(.26,sin(dot(floor(cell),vec2(13.4,72.1))));
   windows*=(1.-smoothstep(.19,.32,pane.x))*(1.-smoothstep(.2,.37,pane.y));
   col+=windows*neon*(1.-smoothstep(.0,.76,abs(sky-.22)))*(.055+.19*rim);
  }
  if(role>2.5)col=ink;
  if(role>3.5)col=ink*(.76+.64*brake);
  if(role>4.5)col=ink*(.58+.85*max(0.,a))+spec*.86;
  if(role>5.5){if(nitro<.5)discard;col=ink*(.82+.26*sin(tick*91.));}
  if(damage>.06){
   float crease=sin(local.x*73.+local.y*19.+local.z*24.+sin(local.x*57.+local.y*46.)*2.);
   float broke=step(.25,damage)*step(2.5,role)*(1.-step(4.5,role));
   col=mix(col,vec3(.06,.026,.048),.81*broke);
   col*=1.-damage*.52;
   col+=damage*step(.94,crease)*(.14+.12*a);
  }
  gl_FragColor=vec4(col,1.);
 }`
const poolVertex=`
 varying vec2 st;
 void main(){st=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const poolFragment=`
 varying vec2 st;
 uniform float brake,nitro;
 void main(){
  float x=abs(st.x),s=st.y;
  float shade=(1.-smoothstep(.81,1.35,x))*(1.-smoothstep(1.81,2.83,abs(s)));
  float tail=exp(-abs(x-.66)*3.-abs(s+2.63)*.61);
  float halo=exp(-abs(x-.65)*1.8-abs(s-2.4)*.18);
  float led=exp(-x*.86-abs(s)*.59);
  vec3 glow=tail*vec3(.61,.009,.044)*(.59+brake)+halo*vec3(.23,.25,.29)
     +nitro*vec3(.05,.4,1.)*(led+tail);
  gl_FragColor=vec4(glow,min(.94,shade*.87+tail*.63+halo*.37));
 }`
const layouts=new Map()
function shape(type,low,creased=false,taxi=false){
 const key=type+'-'+low+'-'+creased+'-'+taxi
 if(layouts.has(key))return layouts.get(key)
 const xyz=[],rgb=[],role=[],axles=[],indices=[]
 const unique=creased&&!low?new Map():null
 let rotating=0
 const hero=type===0,suv=type===2
 const paint=hero?[1.05,.53,.045]:[1,1,1],roof=hero?1.23:suv?1.83:1.47
 const scaleX=[1,.93,.98,.866][type],scaleZ=[1,1.03,1.12,.9][type],scaleY=suv?1.22:hero?1:1.065
 const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
 function tri(a,b,c,color,kind=1){
  // Tessellate long faces only where impacts need more vertices. A single
  // stretched bumper triangle would otherwise bridge the dent like a tent.
  if(creased&&!low&&!rotating){
   const ab=dist(a,b),bc=dist(b,c),ca=dist(c,a)
   const edge=Math.max(ab,bc,ca)
   if(edge>.054){
    if(edge===bc){const v=a;a=b;b=c;c=v}
    else if(edge===ca){const v=c;c=b;b=a;a=v}
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]
    tri(a,m,c,color,kind);tri(m,b,c,color,kind);return
   }
  }
  for(const p of [a,b,c]){
   // Reuse panel vertices. Only split normals/materials and movable
   // parts need separate copies of a point during a multi-hit pileup.
   if(unique){
    const key=p.join(',')+';'+kind+';'+color.join(',')+';'+rotating
    let idx=unique.get(key)
    if(idx!==undefined){indices.push(idx);continue}
    idx=role.length;unique.set(key,idx);indices.push(idx)
   }
   xyz.push(p[0]*scaleX,p[1]*scaleY,p[2]*scaleZ)
   rgb.push(...color);role.push(kind);axles.push(rotating?.362*scaleY:0,rotating*scaleZ)
  }
 }
 function quad(a,b,c,d,color,kind){tri(a,b,c,color,kind);tri(c,d,a,color,kind)}
 function block(x,y,s,w,h,l,color,kind=1){
  const p=(i,j,k)=>[x+w*i*.5,y+h*j*.5,s+l*k*.5]
  for(const z of [-1,1]){
   quad(p(-1,-1,z),p(1,-1,z),p(1,1,z),p(-1,1,z),color,kind)
   quad(p(z,-1,-1),p(z,1,-1),p(z,1,1),p(z,-1,1),color,kind)
   quad(p(-1,z,-1),p(-1,z,1),p(1,z,1),p(1,z,-1),color,kind)
  }
 }
 // Sections along the body. Each cross section includes the rocker,
 // belt, shoulder, fender and both stripes across the hood.
 const H=roof/scaleY
 const sections=hero?[
  [-2.29,.91,.84,.82,.74],[-2.12,1,.92,.92,.79],[-1.62,1.015,.96,.99,.83],
  [-1.13,.98,.95,.95,.87],[-.4,.945,.94,.9,.85],[.59,.94,.9,.87,.81],
  [1.03,.99,.84,.88,.79],[1.5,1.015,.787,.86,.748],[1.94,.97,.69,.73,.62],[2.29,.87,.536,.58,.48]
 ]:[[-2.29,.91,.89,.91,.76],[-2.05,.99,.965,.967,.8],[-1.33,1,.98,.982,.81],
  [-.19,.98,.98,.95,.8],[1,.99,.942,.94,.79],[1.98,.976,.83,.85,.765],[2.29,.9,.72,.74,.635]]
 function ring([z,w,h,t,b],k){
  return [[0,.13,z],[.91*w*k,.14,z],[w*k,.31,z],[w*k,b,z],[w*k*.91,t,z],[w*k*.65,h,z],
   [.22*k,h+.013,z],[.041*k,h+.018,z],[0,h+.019,z]]
 }
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 for(const k of [-1,1]){
  let prior
  for(let i=1;i<sections.length;i++){
   const n=low?1:hero?3:2
   for(let j=prior?1:0;j<=n;j++){
    const next=ring(mix(sections[i-1],sections[i],j/n),k)
    if(prior)for(let m=0;m<next.length-1;m++){
     const accent=m===0||hero&&m===6
     quad(prior[m],prior[m+1],next[m+1],next[m],accent?dark:paint,accent?1:0)
    }
    prior=next
   }
  }
  for(const v of [sections[0],sections.at(-1)]){
   const r=ring(v,k)
   for(let i=1;i<r.length-1;i++)tri([0,.42,v[0]],r[i],r[i+1],paint,0)
  }
 }
 // Glasshouse and pillars.
 const rear=suv?-2.02:hero?-1.6:-1.72,top=suv?-1.89:hero?-.61:-.84
 const front=hero?1.01:1.06,peak=hero?.27:.38
 for(const k of [-1,1]){
  const a=[.806*k,hero?.895:.929,rear],b=[.655*k,H,top],c=[.65*k,H,peak],d=[.823*k,hero?.792:.888,front]
  const A=[0,a[1]+.058,rear],B=[0,H+.044,top],C=[0,H+.043,peak],D=[0,d[1]+.062,front]
  for(let j=0;j<5;j++){
   const t=j/5,u=(j+1)/5
   quad(mix(A,B,t),mix(a,b,t),mix(a,b,u),mix(A,B,u),glass,2)
   quad(mix(b,c,t),mix(B,C,t),mix(B,C,u),mix(b,c,u),hero?dark:paint,hero?2:0)
   quad(mix(C,D,t),mix(c,d,t),mix(c,d,u),mix(C,D,u),glass,2)
  }
  quad(a,b,c,d,glass,2)
  const offset=p=>[p[0]+.012*k,p[1]+.01,p[2]]
  quad(offset(a),offset(b),offset(mix(b,c,.13)),offset(mix(a,d,hero?.314:.13)),paint,0)
  quad(offset(d),offset(c),offset(mix(c,b,.071)),offset(mix(d,a,.045)),paint,0)
  if(!hero)quad(offset(mix(a,d,.435)),offset(mix(a,d,.47)),offset(mix(b,c,.54)),offset(mix(b,c,.49)),dark)
  if(!low){
   // Separate mirror arm, housing, silver glass and amber repeater.
   block(.932*k,.865,.616,.23,.045,.091,dark)
   block(1.032*k,.916,.61,.234,.112,.156,paint,0)
   block(1.043*k,.921,.526,.179,.082,.019,steel,5)
   block(1.056*k,.908,.693,.143,.019,.012,[1.4,.55,.072],3)
   block(.996*k,.687,1.078,.026,.048,.17,[1.2,.41,.063],3)
   block(k*.615,.775,-2.366,.356,.009,.01,steel,5)
   if(!hero){
    for(const z of [-.78,.18])block(.992*k,.747,z,.034,.039,.161,steel,5)
    for(const z of [-.994,-.047,.948])block(.992*k,.554,z,.021,.424,.016,dark)
    block(.988*k,.318,0,.031,.061,1.97,steel,5)
   }else{
    block(.963*k,.786,-.616,.029,.029,.168,dark)
    for(let i=0;i<4;i++)block(.496*k,.854-i*.009,1.084+i*.077,.32,.018,.037,dark)
   }
  }
  if(suv){
   block(.586*k,H+.095,-.759,.05,.053,2.11,steel,5)
   for(const z of [-1.61,.12])block(.586*k,H+.051,z,.071,.112,.139,dark)
   block(.829*k,.833,-2.291,.105,.229,.102,red,4)
  }
  block(.965*k,.173,0,.072,.11,2.64,dark)
  if(hero){
   quad([.99*k,.27,-.95],[.975*k,.76,-.96],[.955*k,.65,.21],[.966*k,.47,-.41],dark)
   block(.971*k,.215,.02,.041,.026,1.83,paint,0)
  }
 }
 if(taxi){
  block(0,H+.051,-.218,.79,.063,.389,dark)
  block(0,H+.149,-.218,.706,.167,.317,[1.52,1.21,.39],3)
  for(const k of [-1,1]){
   for(let j=0;j<20;j++){
    const z=-.924+j*.096,x=k*(.984+Math.abs(z)*.011)
    for(let i=0;i<2;i++)block(x,.518+i*.088,z,.027,.09,.097,(i+j)%2?dark:steel)
   }
   if(!low){
    const taxiSign=['111010010010010','010101111101101','101101010101101','111010010010111']
    taxiSign.forEach((letter,i)=>{
     for(let j=0;j<15;j++)if(+letter[j]){
      const x=-k*(i*4+j%3-7)*.035,y=H+.148+(2-Math.floor(j/3))*.023,z=-.218+k*.162
      quad([x-.018,y-.012,z],[x+.018,y-.012,z],[x+.018,y+.012,z],[x-.018,y+.012,z],dark)
     }
    })
   }
  }
 }
 if(suv||type===3){
  block(0,H+.025,top,1.47,.058,.25,paint,0)
  block(0,H+.013,top-.131,.48,.025,.038,red,4)
 }
 // Bumpers, diffuser, LED blades, plate, exhaust.
 for(const k of [-1,1]){
  block(0,.212,2.236*k,1.934,.113,.22,dark)
  block(0,.426,2.285*k,1.721,.227,.052,dark)
  block(.668*k,.586,2.241,.516,.073,.16,head,3)
  if(!low){
   block(.884*k,.532,2.297,.032,.145,.057,head,3)
   block(.709*k,.331,2.317,.204,.031,.013,head,3)
   for(let j=0;j<3;j++)block(k*.463,.346+j*.067,2.319,.754,.012,.021,steel,5)
   block(.814*k,.323,-2.337,.097,.033,.064,red,4)
   for(let j=0;j<4;j++)block(k*(.319+j*.09),.444,-2.328,.016,.16,.027,[.18,.17,.24],5)
  }
  block(.652*k,.707,-2.286,.516,.166,.088,dark)
  block(.659*k,.736,-2.34,.468,.056,.026,red,4)
  if(hero){
   for(let i=0;i<5;i++)block(k*(.448+i*.093),.659,-2.34,.061,.032,.028,red,4)
   block(k*.68,.965,-2.046,.058,.295,.135,dark)
   block(k*.935,1.104,-2.031,.049,.144,.336,dark)
  }
 }
 block(0,.697,-2.316,.86,.095,.042,dark)
 block(0,.738,-2.344,.93,.018,.032,red,4)
 block(0,.447,-2.331,.456,.175,.026,[.91,.835,.70],3)
 if(hero){
  const glyphs=['101111111101101','111101101101111','110101110101110','111010010010111','101101101101111','111100111001111']
  glyphs.forEach((letter,i)=>{
   for(let j=0;j<15;j++)if(+letter[j]){
    const x=(i*4+j%3-11)*.0175,y=.444+(2-Math.floor(j/3))*.022
    quad([x-.009,y-.011,-2.348],[x+.009,y-.011,-2.348],[x+.009,y+.011,-2.348],[x-.009,y+.011,-2.348],dark)
   }
  })
  for(let j=0;j<6;j++)block((j-2.5)*.203,.177,-2.22,.035,.188,.36,dark)
  for(const k of [-1,1]){
   block(.741*k,.253,-2.344,.366,.019,.022,paint,0)
   block(.823*k,1.127,-2.162,.168,.016,.017,red,4)
   block(.431*k,.92,-2.126,.326,.029,.023,steel,5)
   for(let j=0;j<4;j++)block(k*.685,.946+j*.021,-1.968+j*.08,.274,.024,.04,dark)
  }
  block(0,1.104,-2.179,.55,.031,.022,red,4)
  block(0,.584,-2.344,.238,.021,.013,steel,5)
  for(let j=0;j<5;j++)block(0,.983+j*.066,-1.58+j*.207,1.45-j*.065,.041,.102,dark)
  for(let j=0;j<10;j++)block((j-4.5)*.186,1.106,-2.045,.186,.071,.23,dark)
  block(0,1.105,-2.16,1.852,.021,.017,paint,0)
 }
 const wheelSteps=low?8:hero?28:16
 for(const k of [-1,1]){
  rotating=0
  if(!low)for(let i=0;i<14;i++){
   const exhaust=(angle,r,z)=>[k*.672+Math.cos(angle)*r,.363+Math.sin(angle)*r,z]
   const a=i*TAU/14,b=(i+1)*TAU/14
   quad(exhaust(a,.102,-2.388),exhaust(b,.102,-2.388),exhaust(b,.077,-2.388),exhaust(a,.077,-2.388),steel,5)
   tri(exhaust(a,.078,-2.385),exhaust(b,.078,-2.385),exhaust(a,0,-2.386),rubber)
   if(hero)tri(exhaust(a,.083,-2.411),exhaust(b,.083,-2.411),exhaust(0,0,-3.21),flame,6)
  }
  for(const z of [-1.445,1.405]){
   rotating=z
   const wheel=(theta,r,x)=>[x*k,.362+r*Math.sin(theta),z+r*Math.cos(theta)]
   for(let j=0;j<wheelSteps;j++){
    const a=j*TAU/wheelSteps,b=(j+1)*TAU/wheelSteps
    quad(wheel(a,.361,.79),wheel(b,.361,.79),wheel(b,.361,1.03),wheel(a,.361,1.03),rubber)
    quad(wheel(a,.36,1.03),wheel(b,.36,1.03),wheel(b,.257,1.039),wheel(a,.257,1.039),rubber)
    tri(wheel(a,.258,1.039),wheel(b,.258,1.039),wheel(a,0,1.039),dark)
    if(!low){
     quad(wheel(a,.206,1.041),wheel(b,.206,1.041),wheel(b,.129,1.041),wheel(a,.129,1.041),[.25,.24,.31],5)
     if(j%4===0)quad(wheel(a,.063,1.059),wheel(a+.38,.063,1.059),wheel(a+.38,.039,1.059),wheel(a,.039,1.059),steel,5)
     if(hero&&j%2===0)quad(wheel(a,.344,1.032),wheel(a+.138,.344,1.032),wheel(a+.138,.328,1.032),wheel(a,.328,1.032),[.13,.12,.15])
     tri(wheel(a,.038,1.058),wheel(b,.038,1.058),wheel(0,0,1.058),paint,0)
     quad(wheel(a,.261,1.043),wheel(b,.261,1.043),wheel(b,.236,1.043),wheel(a,.236,1.043),steel,5)
     if(j%(hero?4:2)===0)quad(wheel(a,.25,1.044),wheel(a+.151,.25,1.044),wheel(a+.55,.04,1.056),wheel(a-.51,.04,1.056),steel,5)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 if(unique)g.setIndex(indices)
 g.setAttribute('axle',new T.Float32BufferAttribute(axles,2))
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('kind',new T.Float32BufferAttribute(role,1))
 g.setAttribute('scar',new T.Float32BufferAttribute(new Float32Array(role.length),1))
 layouts.set(key,g)
 return g
}
const pool=new T.PlaneGeometry(5.7,15).rotateX(-Math.PI/2)
// Build the denser collision meshes between frames, outside the impact itself.
let warm=0
export function warmBodies(){
 if(warm>=4)return
 shape(warm++,false,true)
 if(warm<4&&typeof requestIdleCallback==='function')requestIdleCallback(warmBodies)
}
export function fleet(scene){
 const drawn=new Map(),basis=new T.Matrix4(),up=new T.Vector3(),r=new T.Vector3(),f=new T.Vector3()
 function remove(o){
  scene.remove(o.group)
  if(o.custom)o.mesh.geometry.dispose()
  o.mesh.material.dispose();o.light.material.dispose()
 }
 function add(c,low){
  const uniforms={steering:{value:0},turn:{value:0},brake:{value:0},nitro:{value:0},station:{value:0},tick:{value:0},up:{value:new T.Vector3()},right:{value:new T.Vector3()}}
  const group=new T.Group()
  const mesh=new T.Mesh(shape(c.type,low),new T.ShaderMaterial({vertexShader:bodyVertex,fragmentShader:bodyFragment,side:T.DoubleSide,uniforms}))
  const light=new T.Mesh(pool,new T.ShaderMaterial({vertexShader:poolVertex,fragmentShader:poolFragment,uniforms,
   side:T.DoubleSide,transparent:true,depthWrite:false}))
  light.position.y=.046
  group.add(mesh,light)
  scene.add(group)
  const o={mesh,light,group,uniforms,low,version:null}
  drawn.set(c,o)
  return o
 }
 function sync(c,o){
  const taxi=c.type===1&&(c.paint===3||c.paint===6)
  const original=shape(c.type,o.low,c.dents.length>0,taxi)
  if(o.custom)o.mesh.geometry.dispose()
  o.custom=!!(c.dents.length||c.type||c.livery)
  const g=o.mesh.geometry=o.custom?original.clone():original
  if(c.type||c.livery){
   const {kind,tint}=g.attributes,color=c.livery||(taxi?[1.13,.706,.039]:colors[c.paint])
   for(let i=0;i<kind.count;i++)if(!kind.getX(i))tint.setXYZ(i,...color)
  }
  if(c.dents.length){
   const {position:p,scar}=g.attributes
   for(let i=0;i<p.count;i++){
    const [x,y,s,d]=deform(p.getX(i),p.getY(i),p.getZ(i),c.dents)
    p.setXYZ(i,x,y,s);scar.setX(i,d)
   }
   g.computeBoundingSphere()
  }
  o.version=c.dents.at(-1)
 }
 return function render(sim,hood=false){
  const visible=new Set()
  if(sim)for(const c of sim.cars){
   const dist=Math.abs(c.s-sim.car.s)
   if(c.finished||dist>400||hood&&c===sim.car)continue
   visible.add(c)
   const low=dist>65
   let o=drawn.get(c)
   if(o&&o.low!==low){remove(o);o=null}
   if(!o)o=add(c,low)
   if(o.version!==c.dents.at(-1))sync(c,o)
   const {mesh,group,uniforms:u}=o
   const base=c.ramp||c.air||c.roof?frame(c.s):roadFrame(c.s,c.x)
   const angle=roadAngle(base,c.a),a=Math.cos(angle),b=Math.sin(angle)
   up.set(...base.up);r.set(...base.right);f.set(...base.forward)
   u.up.value.copy(up);u.right.value.copy(r)
   u.steering.value=(c.steer||0)*.405/(1+Math.abs(c.vs||0)*.027)
   u.turn.value=c.damage?0:(c.travel??c.s*(c.dir||1))/.362;u.tick.value=sim.time;u.station.value=c.s;u.nitro.value=+!!c.boosting;u.brake.value=+!!c.brake
   basis.makeBasis(r.clone().multiplyScalar(a).addScaledVector(f,-b),up,f.clone().multiplyScalar(-a).addScaledVector(r,-b))
   group.quaternion.setFromRotationMatrix(basis)
   group.scale.z=-1
   group.position.set(...point(c.s,c.x,2.085+(c.h||0)))
   if(c.space){
    group.position.copy(c.space.p)
    group.quaternion.copy(c.space.q)
    group.rotateZ(c.space.bank)
    u.up.value.set(0,1,0).applyQuaternion(group.quaternion)
    u.right.value.set(1,0,0).applyQuaternion(group.quaternion)
    u.station.value=group.position.x+group.position.z
   }
   mesh.rotation.set(-c.pitch,0,c.roll)
   o.light.visible=dist<105&&!c.air&&!c.ramp
  }
  for(const [c,o] of drawn)if(!visible.has(c)){remove(o);drawn.delete(c)}
 }
}

// Keep the same road and full-size car bodies on foot. Near a parked
// car the crash scene is preserved, including all the other vehicles.
export function roadFleet(scene){
 const draw=fleet(scene),cars=[]
 for(let i=0;i<10;i++){
  const dir=i<5?-1:1,x=dir*(3.85+(i%5)*3.7)
  for(let j=0;j<5;j++)cars.push({type:(i+j)%3+1,dir,x,a:dir<0?Math.PI:0,dents:[],
   pitch:0,roll:0,paint:(i+3*j)%7,s:0,offset:j*132+i*43.7,rate:12+2*(4-i%5)})
 }
 return (state,parked)=>{
  if(!state){draw(null);return}
  if(parked){draw(parked);return}
  for(const c of cars){
   const offset=c.offset+state.time*c.rate*c.dir-state.s+330
   c.s=state.s+offset-660*Math.floor(offset/660)-330
  }
  draw({time:state.time,car:state,cars})
 }
}
