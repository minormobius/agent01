import * as T from './three.js'
import {kit,brass,ink,ivory,rose,aqua,hot} from './club-kit.js'

const V=T.Vector3,pi=Math.PI
const {sin,cos}=Math
const black=0x0d0920

// Find the intermediate joint in the desired bend plane. Endpoints are
// specified in the moving rail frame, including the fixed gripping hand.
function joint(a,b,bend,l){
 const axis=new V().subVectors(b,a),reach=axis.length()/2
 axis.normalize()
 const offset=bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 return new V().lerpVectors(a,b,.5).addScaledVector(offset,Math.sqrt(Math.max(0,l*l-reach*reach)))
}

// Local corrections to the swing and cartwheel angles (radians).
// These periodic keyframes tuck the boots and free arm through tight
// bends. Interpolate on the same clock as the stage, even when scrubbing.
const moves=[
 [
  [0,0],[0,.06],[0,.15],[-.12,.15],[-.12,.21],[-.18,.3],[-.25,.3],[-.22,.3],[0,.3],[.12,.3],
  [.12,.3],[.32,.3],[.72,.33],[.75,.72],[.75,.75],[.75,.75],[.75,.75],[.82,.75],[1.47,1.02],[1.23,.9],
  [.7,.9],[.48,.81],[.18,.48],[-.08,.39],[-.12,.45],[-.12,.45],[-.12,.45],[-.12,.36],[-.12,.3],[-.15,.06],
  [-.28,-.24],[-.12,-.15],[-.12,0],[-.12,.15],[-.12,.15],[-.35,.15],[-.38,.15],[-.35,.15],[-.02,.15],[0,.15],
  [0,.15],[.38,.15],[.57,.6],[.38,.9],[.38,.81],[.38,.72],[.25,.45],[0,.3],[-.22,.37],[0,.15],
  [0,.15],[-.1,.15],[-.2,.15],[-.75,.42],[-1.12,.42],[-1.12,.3],[-1.12,.45],[-.85,.45],[-.35,.33],[0,.15]
 ],
 [
  [0,.12],[0,.57],[0,.72],[0,.75],[0,.75],[0,.75],[0,.75],[0,.54],[0,.45],[.02,.45],
  [.22,.45],[.2,.72],[.12,.84],[.12,.75],[.12,.75],[.12,.75],[0,.54],[0,.24],[0,.03],[0,0],
  [-.08,0],[-.38,-.09],[-.38,-.45],[-.15,-.36],[-.12,0],[-.12,0],[-.12,0],[-.12,0],[-.12,0],[-.12,.03],
  [-.12,.36],[-.12,.78],[-.12,1.11],[-.12,1.2],[-.12,1.2],[-.12,1.2],[-.12,1.02],[-.08,.78],[0,.33],[.18,.3],
  [.38,.3],[.38,.33],[.2,.6],[.12,.54],[.12,.24],[.12,.15],[.12,.15],[.12,.15],[.12,.15],[.12,.15],
  [.12,.15],[.12,.15],[.12,.15],[.05,.15],[0,.15],[0,.15],[0,.15],[0,.15],[0,.15],[0,.15]
 ]
]
function cue(track,phase,axis){
 if(!track)return 0
 const time=phase*track.length,i=Math.floor(time),u=time-i
 const at=k=>track[(i+k+track.length)%track.length][axis]
 const a=at(0),b=at(1),v=(b-at(-1))/2,w=(at(2)-a)/2
 return a+u*(v+u*(3*(b-a)-2*v-w+u*(2*(a-b)+v+w)))
}

const left=new V(-.59,.31,0)
export function showgirl(parent){
 const rig=new T.Group()
 parent.add(rig)
 const g=kit(rig,.78),matrix=new T.Matrix4()
 const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(matrix.makeBasis(x,y,z))
 function update(path){
  const {pose:{T:tangent,X:width,N,rail},t}=path
  const beat=sin(12*t),kick=.5+.5*sin(8*t),wave=sin(6*t)
  // Sweep around the brass rail. The body turns on a second bearing as
  // the carrier rocks, keeping the performer on the free side of the deck.
  const angle=1.55-(path.act===1?.55:.89)*cos(4*t)+.12*beat+cue(moves[path.act],t/(2*pi),0)
  const X=width.clone().multiplyScalar(cos(angle)).addScaledVector(N,sin(angle))
  const Y=tangent.clone()
  // Two full cartwheels around the locked palm, easing in and out.
  // Rotate the local basis before placing the wrist, never the wrist itself.
  const spin=2*t-.96*sin(2*t)+cue(moves[path.act],t/(2*pi),1)
  X.applyAxisAngle(N,spin)
  Y.applyAxisAngle(N,spin)
  const Z=new V().crossVectors(X,Y)
  rig.quaternion.copy(basis(X,Y,Z))
  rig.position.copy(rail).addScaledVector(X,-left.x).addScaledVector(Y,-left.y)
  g.begin()
  performer(g,t,beat,kick,wave,path.act)
  g.end()
  return {X,Y,Z,rail,position:rig.position}
 }
 return {rig,update}
}

// A single instanced set per primitive serves the entire company. In
// particular, changing the cast from one to ten doesn't multiply draw calls.
export function ensemble(parent){
 const rig=new T.Group(),frame=new T.Matrix4()
 const g=kit(rig,.87,true)
 parent.add(rig)
 function update(curve,cast){
  g.begin()
  for(const dancer of cast){
   const {orientation,position,stroke}=dancer
   frame.makeRotationFromQuaternion(orientation).setPosition(position)
   g.local(frame)
   performer(g,curve.t,sin(stroke*2),0,sin(stroke),curve.act,dancer)
  }
  g.end()
 }
 return {rig,update}
}

function performer(g,t,beat,kick,wave,act,dancer){
  const cool=dancer?.cool
  const enamel=cool?0x00c6cc:0xf33661,accent=cool?0x42edff:rose
  const ball=(x,y,z,w,h,d,c,f=.3,q)=>g.part('sphere',[x,y,z],[w,h,d],c,f,q)
  const torsoTurn=dancer?.23*wave:.48*sin(4*t)+.22*beat
  const swivel=new T.Quaternion().setFromAxisAngle(new V(0,1,0),torsoTurn)
  const core=(x,y,z)=>new V(x,y,z).applyQuaternion(swivel)
  // Enamel shell, wind-up belt, brass buttons and a rotating fan skirt.
  ball(0,-.085,0,.163,.15,.155,ink,.66)
  g.part('cyl',[0,.035,0],[.113,.205,.113],ink,.72)
  for(let i=0;i<4;i++)g.ring([0,-.01+.035*i,0],.118,.01,brass,1,undefined,28)
  g.part('cone',[0,.207,0],[.215,.256,.147],enamel,.35,[pi,torsoTurn,0])
  g.part('sphere',core(0,.279,0),[.216,.1,.15],enamel,.35,swivel)
  g.part('gem',core(0,.26,.15),[.056,.07,.024],0xffe5a2,2.35,swivel)
  for(let j=0;j<13;j++){
   const a=j*pi*2/13+2*t
   const r=.175+.016*sin(4*a+8*t)
   g.part('sphere',[r*sin(a),-.115,r*cos(a)],[.061,.137,.036],j%2?accent:brass,.58,[-.64,a,0])
  }
  g.ring([0,-.01,0],.151,.024,brass,.9,undefined,32)
  g.rod(core(0,.3,0),core(0,.468,0),.067,brass,.9,'cyl')
  // A porcelain bubble helmet with LED eyes and an asymmetrical wink.
  const q=new T.Quaternion().setFromEuler(new T.Euler(.13*wave,torsoTurn*.75+.43*sin(3*t)-.12,.17*beat-.12,'YXZ'))
  const head=(x,y,z)=>new V(x,y,z).applyQuaternion(q).add(new V(0,.568,0))
  const shell=(x,y,z,w,h,d,c,f=.35)=>g.part('sphere',head(x,y,z),[w,h,d],c,f,q)
  shell(0,0,0,.265,.222,.221,ivory)
  shell(0,-.012,.083,.252,.192,.179,brass,.94)
  shell(0,-.012,.098,.247,.183,.174,black,.1)
  for(const d of [-1,1]){
   shell(d*.253,0,0,.055,.11,.109,brass,1)
   shell(d*.291,0,0,.025,.07,.072,enamel,.32)
   g.ball(head(d*.306,0,0),.03,aqua,2.35)
   const wink=d===1?1-.92*Math.max(0,cos(7*t))**50:1
   shell(d*.09,.008,.257,.022,.049*wink,.013,aqua,2.55)
   shell(d*.142,-.04,.242,.028,.008,.011,hot,2.36)
   g.rod(head(d*.1,.083,.241),head(d*.142,.109,.224),.008,brass,1)
   g.rod(head(d*.24,-.075,0),head(d*.26,-.173,0),.008,brass,1)
   g.part('gem',head(d*.26,-.187,0),[.03,.05,.03],hot,2.15,q)
  }
  for(let j=-3;j<=3;j++)g.ball(head(j*.014,-.074+.002*j*j,.262),.009,aqua,2.5)
  // Cabaret headpiece. Each blade has a dark quill and a tiny lit tip.
  for(let j=-2;j<=2;j++){
   const a=.38*j+.21+.08*wave,dy=.313-.036*Math.abs(j)
   const tip=head(sin(a)*dy,.157+cos(a)*dy,-.14)
   const b=head(.035*j,.145,-.06)
   g.rod(b,tip,.061,j%2?enamel:cool?0x7afff9:0xff6689,.46,'cone')
   g.rod(b,tip,.009,brass,1)
   g.ball(tip,.021,0xffc650,2.46)
  }
  // The soloist has a fixed wrist bearing. The company sculls with both hands.
  for(const d of [-1,1]){
   const shoulder=core(d*.212,.27,0)
   const a=.73+.88*wave
   const hand=dancer?dancer.arms[d<0?0:1]:d===-1?left:new V(.247+.474*cos(a),.28+.474*sin(a),.12+.11*beat)
   const elbow=joint(shoulder,hand,new V(dancer?.36*d:.36,-1,-.62),.29)
   g.ball(shoulder,.086,brass,1)
   g.rod(shoulder,elbow,.056,ivory,.32,'cyl')
   g.ball(elbow,.062,ink,.8)
   g.rod(elbow,hand,.079,enamel,.48,'cone')
   g.ball(hand,.077,ivory,.48)
   if(d<0&&!dancer){
    g.ring(left,.084,.027,brass,.88,undefined,24)
    for(let k=-1;k<=1;k++)g.ball(new V(-.578,.31+.039*k,.071),.028,ivory,.27)
   }else{
    for(let k=-1;k<=2;k++){
     const finger=(dancer?Math.atan2(hand.y-shoulder.y,hand.x-shoulder.x):a)+.18*k+.1*beat
     const end=hand.clone().add(new V(cos(finger)*.124,sin(finger)*.124,.022))
     g.rod(hand,end,.019,ivory,.2)
     g.ball(end,.022,brass,.9)
    }
   }
   const hip=new V(d*.102,-.144,0)
   let ankle,angle
   if(dancer){
    ankle=dancer.feet[d<0?0:1]
    angle=Math.atan2(ankle.x-hip.x,hip.y-ankle.y)
   }else{
    angle=d===1?.14+1.42*kick:.03+.16*wave
    const tuck=act===0?Math.max(0,cos(t-4.36))**56:0
    const l=d===1?.69-.3*tuck:.45+.11*sin(6*t+.2)
    ankle=hip.clone().add(new V(l*sin(angle),-l*cos(angle),d===1?.06+.08*wave:-.19))
   }
   const knee=joint(hip,ankle,new V(.1,0,1),.36)
   g.rod(hip,knee,.093,ivory,.44,'cone')
   g.ball(knee,.075,brass,1)
   g.rod(knee,ankle,.087,enamel,.5,'cone')
   const boot=new V().lerpVectors(knee,ankle,.22)
   g.rod(knee,boot,.089,brass,.89,'cyl')
   const toe=ankle.clone().add(new V(.065*sin(angle),-.07*cos(angle),.115))
   g.rod(ankle,toe,.074,enamel,.52,'cyl')
   g.ball(toe,.074,ivory,.4)
   g.ball(ankle,.077,enamel,.51)
  }
}
