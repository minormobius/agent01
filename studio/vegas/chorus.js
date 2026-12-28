import {Vector3 as V,Matrix4,Quaternion} from './three.js'
import {tau,center,acts} from './knot.js'

export const pairs=5
export const swimmers=2*pairs
const {sin,cos,PI:pi}=Math
const ease=(t,a,b)=>{
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return x*x*x*(10+x*(6*x-15))
}
const windowed=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d)
const basis=new Matrix4()

// Everything, including the wake, is a function of the show clock.
// One phrase is eight counts at 120 bpm. Row B answers row A, and a
// travelling delay can fan one accent out along all five pairs.
export function routine(curve){
 const {act,t,turn}=curve,p=t/tau
 const count=acts[act].seconds/4*t
 const normal=new V(0,1,0).applyQuaternion(turn)
 const cast=[]
 for(let i=0;i<swimmers;i++){
  const j=i%pairs,d=i<pairs?1:-1
  const slot=j*tau/pairs
  const answer=d===1?0:pi
  const wave=act===2?sin(4*t-slot):sin(3*t-slot)
  const ripple=act===2?sin(2*t)**2:windowed(p,.12,.22,.76,.89)
  const stroke=count+ripple*(.93*wave+(act===2?0:.3*answer))
  const reach=cos(stroke),kick=sin(2*stroke)
  let X,Y,Z,position,lean,roll,tuck=0,grip=null
  if(act===2){
   // Each pair starts one circuit apart. The very same moving frame
   // inverts after one lap, so both rows exchange places halfway through.
   const u=curve.u+i*tau/pairs
   const f=curve.frame(u)
   const out=.72+.28*cos(2*t)+.1*wave
   position=f.c.clone().addScaledVector(f.X,out).addScaledVector(f.N,1.27+.08*kick)
   X=f.T;Y=f.X.negate();Z=f.N
   lean=.4*sin(2*stroke)+2*t-.88*sin(2*t)
   roll=.24*reach
  }else{
   let r,a,h
   if(act===0){
    // Five matched pairs. The coral line takes hold of the five high
    // crossings, then releases into a ten-spoke wheel and a second star.
    const wheel=windowed(p,.08,.23,.38,.49)
    const align=windowed(p,.24,.32,.38,.455)+windowed(p,.63,.70,.75,.82)
    const switchRows=windowed(p,.41,.52,.77,.9)
    const spin=tau*ease(p,.085,.90)
    const travel=.09*sin(3*t)
    a=slot+pi/10+d*pi/10*(1-align)+spin+travel
    r=3.19+.12*reach-d*(.76+.35*wheel+.12*align-1.52*switchRows)
    r+=align*(3.02+.08*reach-d*1.15*(1-2*switchRows)-r)
    h=2.56+.16*wave+.16*reach+.1*d
    lean=.18*reach+d*(.47*wheel+.16*align)+tau*ease(p,.45,.64)
    roll=.17*sin(stroke)
    const grab=1-windowed(p,.035,.116,.90,.968)
    if(d===1&&grab>0){
     const u=pi/10+3*slot+travel*.5
     grip={amount:grab,point:curve.frame(u).rail}
    }
   }else{
    // Break the counter-rotating rings apart. The inner row folds its
    // arms alongside the body and dives through the opening of the torus.
    const swap=windowed(p,.275,.40,.80,.935)
    const inside=d===1?1-swap:swap
    const dive=d===1?windowed(p,.02,.12,.19,.265):windowed(p,.475,.58,.66,.775)
    const turnBack=ease(p,.035,.27)+ease(p,.43,.79)
    a=slot+(d===1?pi/5:0)+.15*sin(2*t)+d*pi*turnBack
    const fold=1-(1-dive)**3
    r=3.58-1.88*inside+.12*reach-.78*fold
    h=2.98+.25*d*sin(pi*swap)+.13*wave+.14*reach-.06*inside-dive*(3.82+.4*wave)
    lean=(1-fold)*(.38*reach+.53*d)
    roll=(1-dive)*.13*sin(stroke)+dive*pi/2
    tuck=fold
   }
   X=new V(cos(a),0,-sin(a)).applyQuaternion(turn)
   Y=new V(-sin(a),0,-cos(a)).applyQuaternion(turn)
   Z=normal.clone()
   position=center.clone().addScaledVector(Y,-r).addScaledVector(Z,h)
  }
  X.applyAxisAngle(Z,lean);Y.applyAxisAngle(Z,lean)
  Y.applyAxisAngle(X,roll);Z.applyAxisAngle(X,roll)
  const orientation=new Quaternion().setFromRotationMatrix(basis.makeBasis(X,Y,Z))
  const arms=[],feet=[]
  for(const side of [-1,1]){
   // A two-handed scull, a wide ballet split, then a bent recovery.
   const sweep=.12+.92*reach+side*d*.36*sin(stroke)
   const b=sweep*(1-tuck)-1.30*tuck
   const extension=.51+.05*cos(2*stroke)
   const hand=new V(side*(.205+extension*cos(b)),.272+extension*sin(b),.095*sin(stroke*2+side))
   const open=.52+.43*cos(2*stroke)+side*d*.29*sin(stroke)
   const delta=open*(1-tuck)+.035*tuck
   const length=.63+.073*side*d*kick
   const foot=new V(side*(.102+length*sin(delta)),-.144-length*cos(delta),.098*side*kick)
   arms.push(hand);feet.push(foot)
  }
  if(grip){
   arms[0].lerp(new V(-.26,.23,-.54),grip.amount)
   position.lerp(grip.point.clone().sub(arms[0].clone().applyQuaternion(orientation)),grip.amount)
  }
  cast.push({position,X,Y,Z,orientation,arms,feet,stroke,grip,cool:d<0})
 }
 return cast
}
