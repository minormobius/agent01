// Coordinates in metres. One period returns to the same centre with the
// normal and right vector reversed. The oriented traveller repeats after two.
export const TAU=2*Math.PI, length=7890, radius=length/TAU
export const wrap=(s,l=length)=>((s%l)+l)%l
export function width(s,side=1){
 const v=wrap(s)
 // East apron at Harry Reid, tapered back to the original rim at both ends.
 const apron=side>0&&v<1700?330*Math.sin(Math.PI*v/1700)**2:0
 return 530+apron+70*Math.exp(-(((v-3400)/1020)**2))+(side>0?408:0)*Math.exp(-(((v-4810)/544)**2))
}
export function frame(s){
 const a=s/radius, c=Math.cos(a),d=Math.sin(a),q=a*.5-.18
 const b=Math.sin(q),k=Math.cos(q)
 return {
  origin:[radius*c,0,-radius*d],
  forward:[-d,0,-c],
  right:[c*k,b,-d*k],
  up:[-b*c,k,b*d]
 }
}
export function point(s,x=0,y=0){
 const a=s/radius,q=.5*a-.18
 const r=radius+x*Math.cos(q)-y*Math.sin(q)
 return [r*Math.cos(a),x*Math.sin(q)+y*Math.cos(q),-r*Math.sin(a)]
}

// Off the centreline, the half-twist gives the road a longitudinal grade.
// Use the actual tangent plane for wheels, sightlines and the walking view.
export function roadFrame(s,x){
 const f=frame(s),q=s/(2*radius)-.18
 const rise=x/(2*radius),run=1+(x*Math.cos(q)-2.07*Math.sin(q))/radius
 const stretch=Math.hypot(rise,run)
 const up=f.up.map((v,i)=>(run*v-rise*f.forward[i])/stretch)
 const forward=f.forward.map((v,i)=>(run*v+rise*f.up[i])/stretch)
 return {...f,up,forward,stretch}
}
export const roadAngle=(f,a)=>f.stretch?Math.atan2(Math.sin(a),Math.cos(a)*f.stretch):a
