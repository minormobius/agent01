import * as T from './three.js'
import {locate,shapes} from './shapes.js'
import {length as L,wrap} from './ribbon.js'

// Joint numbers identify hip, knee and shoulder. The sign identifies the
// side of the body. All visitors of one style share a single draw call.
const gait=new T.ShaderMaterial({
 vertexColors:true,side:T.DoubleSide,
 vertexShader:`
 attribute float joint,phase;
 varying vec3 ink;
 void bend(inout vec3 p,float angle,float pivot){
  float c=cos(angle),s=sin(angle);
  p.y-=pivot;
  p.yz=mat2(c,s,-s,c)*p.yz;
  p.y+=pivot;
 }
 void main(){
  vec3 p=position;
  float j=abs(joint),stepAngle=sign(joint)*sin(phase);
  if(j==2.)bend(p,-.54*max(0.,sign(joint)*cos(phase)),.47);
  if(j==1.||j==2.)bend(p,.385*stepAngle,.9);
  if(j==3.)bend(p,-.31*stepAngle,1.38);
  if(j!=4.)p.y+=.023*cos(phase*2.)-.016;
  ink=color+vec3(.07,.018,.054)*smoothstep(.25,1.6,p.y);
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}`
})
const outfits=[
 [0x249ac8,0x1d2345,0xd89167,0x2b1825],[0xef346b,0x431239,0x975238,0x170d21],
 [0xefe5c9,0x17667b,0xb57452,0x562c1c],[0x268a82,0x232035,0xf2b589,0x562b31],
 [0xe59123,0x313960,0x753b29,0x181221],[0x8e5cce,0x262239,0xe2a374,0xe0a957],
 [0xc23440,0xd6b684,0xb56541,0x211824],[0x232448,0x443568,0xf4b78d,0x962e1a]
]
function figure(i){
 const g=shapes(),{rod,box,oval,joint}=g
 const [top,pants,skin,hair]=outfits[i],shoes=i%2?0x21142c:0xded7e4
 const cap=i%3===0,long=i%2&&!cap
 joint(4);oval(0,.003,.03,.29,.003,.43,0x1e172b,9,2)
 joint(0)
 rod([0,.88,0],[0,1.04,0],.147,pants,.143)
 rod([0,.96,0],[0,1.38,-.015],.154,top,.19)
 oval(0,1.38,-.016,.244,.105,.157,top,9,4)
 rod([0,1.4,-.015],[0,1.56,-.03],.075,skin)
 oval(0,1.62,-.045,.116,.153,.125,skin,9,6)
 oval(0,1.711,-.02,.126,.094,.14,hair,9,5)
 oval(0,1.64,.033,.119,long?.217:.093,.096,hair,9,5)
 oval(0,1.597,-.164,.024,.028,.023,skin,6,4)
 box(0,1.551,-.145,.055,.008,.012,0x8c3f40)
 if(cap){
  oval(0,1.74,-.03,.143,.094,.149,pants)
  box(0,1.713,-.165,.216,.015,.151,pants)
 }
 if(i===2||i===5||i===0){
  oval(0,1.21,.156,.164,.231,.118,0x281e35)
  box(0,1.17,.239,.22,.149,.054,top)
  box(0,1.221,.269,.176,.014,.01,0xe3cb98)
  for(const k of [-1,1])rod([k*.13,1.456,0],[k*.089,1.11,-.175],.025,0x302337)
 }else if(i%2)rod([-.161,1.434,-.084],[.167,.92,-.136],.029,0xfbd482)
 else box(0,1.293,-.198,.148,.061,.013,0xffdf97)
 for(const k of [-1,1]){
  if(i%3===1)box(.049*k,1.643,-.16,.098,.052,.032,0x161225)
  else oval(.045*k,1.636,-.159,.011,.014,.009,0x21172c,5,3)
  oval(.117*k,1.615,-.022,.019,.033,.022,skin,5,3)
  joint(k)
  rod([.087*k,.94,0],[.099*k,.46,-.013],.092,pants,.073)
  joint(2*k)
  rod([.099*k,.492,-.013],[.106*k,.092,0],.073,i===6?skin:pants,.05)
  oval(.105*k,.085,-.062,.074,.067,.14,shoes,7,4)
  box(.105*k,.042,-.064,.139,.035,.242,0xe7dbd3)
  joint(3*k)
  rod([.199*k,1.389,0],[.246*k,1.095,.011],.071,skin,.052)
  rod([.198*k,1.397,0],[.23*k,1.222,.01],.084,top,.076)
  rod([.246*k,1.117,.011],[.252*k,.863,-.086],.054,skin,.035)
  oval(.252*k,.83,-.097,.042,.068,.051,skin,6,4)
  if(k===1&&i%3===1){
   for(const a of [-1,1])rod([.266,.826,-.097],[.282,.674,-.097+.107*a],.012,0xffde90)
   box(.284,.514,-.097,.163,.329,.338,0xf69230)
  }
 }
 const geo=g.geometry(true)
 geo.setAttribute('phase',new T.InstancedBufferAttribute(new Float32Array(48),1))
 const mesh=new T.InstancedMesh(geo,gait,48)
 mesh.frustumCulled=false
 return mesh
}

// Split sidewalks at junctions and obstructions. Each group walks a
// continuous circuit: out on one side, round the end and back on the other.
export function sidewalks(streets){
 const paths=[]
 function trace(s,x,ds,dx,len,main){
  let start=null
  const interval=main?1.25:2
  for(let d=0;d<=len+interval;d+=interval){
   const z=s+d*ds,u=x+d*dx
   const ok=d<=len&&z>0&&z<L&&(main||Math.abs(u)>30)&&
    !streets.road(z,u,.64)&&!streets.solid(z,u)&&!streets.obstacle(z,u,.85)
   if(ok){if(start===null)start=d;continue}
   if(start===null)continue
   const run=d-start-interval-2
   if(run>(main?7:12)){
    const a=start+1
    paths.push({s:s+a*ds,x:x+a*dx,ds,dx,len:run,main,
     count:Math.ceil(run/(main?(z>990&&z<6200?7:23):33))})
   }
   start=null
  }
 }
 for(const x of [-23.3,23.3])trace(0,x,1,0,L,true)
 for(const {d,w} of streets.paths){
  if(d<7)continue
  for(let i=2;i<w.length;i+=2){
   const x=w[i-2],s=w[i-1],dx=w[i]-x,ds=w[i+1]-s,len=Math.hypot(dx,ds)
   if(len<17)continue
   const side=(i%4?1:-1)*(d/2+1.63)
   trace(s-dx/len*side,x+ds/len*side,ds/len,dx/len,len,false)
  }
 }
 return paths
}
export function pedestrians(scene,streets){
 const paths=sidewalks(streets),stand=new T.Object3D()
 const batch=outfits.map((_,i)=>figure(i))
 scene.add(...batch)
 return (t,at)=>{
  for(const m of batch)m.count=0
  if(at&&(at.h||at.eye||0)<133)for(let i=0;i<paths.length;i++){
   const p=paths[i],{ds,dx,len}=p
   const s0=at.s+wrap(p.s-at.s+L/2)-L/2
   if(Math.abs(s0-at.s)>len+118||Math.abs(p.x-at.x)>len+118)continue
   const radius=p.main?.64:.44,turn=Math.PI*radius,half=len+turn
   const speed=1.09+(i%11)*.037
   for(let j=0;j<p.count;j++){
    const id=i*31+j*11
    const d=wrap((j+(i*.37%1))*2*half/p.count+speed*t+id%4,2*half)
    const back=d>=half,u=d%half,angle=Math.max(0,(u-len)/radius)
    const along=Math.min(len,u)+radius*Math.sin(angle)
    const offset=radius*Math.cos(angle)*(back?-1:1)
    const v=back?len-along:along
    const s=s0+v*ds-offset*dx,x=p.x+v*dx+offset*ds
    const dist=Math.hypot(at.s-s,at.x-x)
    if(dist>118)continue
    const yaw=Math.atan2(dx,ds)+(back?Math.PI:0)-angle
    const pair=p.main&&id%5===0
    for(let k=0;k<=(pair?1:0);k++){
     const style=(id+k*3)%batch.length,m=batch[style]
     if(m.count===m.instanceMatrix.count)continue
     const shift=k*.75
     let px=x+shift*Math.cos(yaw),ps=s-shift*Math.sin(yaw)
     // Leave room for the player on foot, or a car pulling onto the curb.
     const safe=at.mass?3.7:1.25
     if(dist<safe&&!(at.h>2))px+=Math.sign(px-at.x||1)*(safe-dist)*.78
     const size=.91+((id+7*k)%13)*.012
     stand.scale.set(size,size,size*.85)
     locate(stand,ps,px,p.main?0:-.045,yaw,0,0,true).updateMatrix()
     m.geometry.attributes.phase.setX(m.count,t*speed*4.53+id+k*2)
     m.setMatrixAt(m.count++,stand.matrix)
    }
   }
  }
  for(const m of batch)if(m.count){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.phase.needsUpdate=true}
 }
}
