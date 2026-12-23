import test from 'node:test'
import assert from 'node:assert/strict'
import {R,phases,site,phase,time,fraction,distance,camera,localClock,ejecta,dot} from '../chicxulub/model.js'
const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)

test('chapter markers and inverse time map',()=>{
 phases.forEach(([,t],i)=>{near(time(fraction(t)),t);assert.equal(phase(t),i)})
 for(let i=0;i<=1000;i++){
  near(fraction(time(i/1000)),i/1000)
  if(i>0)assert.ok(time(i/1000)>time((i-1)/1000))
 }
})
test('spherical distances and horizon',()=>{
 near(distance(site),0,.0002)
 near(distance([-26,108]),Math.PI*R,.0002)
 near(distance([0,180]),distance([0,-180]))
 near(localClock(site).minimum,0)
 assert.ok(localClock([28.3,-73.8]).minimum>5)
 assert.equal(localClock([-26,108]).minimum,Infinity)
})
test('flight-time estimates agree with numerical two-body integration',()=>{
 const mu=398600.44,r=R+100,dt=.2
 for(const km of [300,3200,8000,17000,Math.PI*R]){
  let {seconds,speed}=ejecta(km)
  let x=r,y=0,vx=.5*speed,vy=Math.sqrt(.75)*speed,t=0
  while(t<seconds+1){
   let g=mu/Math.hypot(x,y)**3
   vx-=.5*dt*x*g;vy-=.5*dt*y*g
   x+=dt*vx;y+=dt*vy
   g=mu/Math.hypot(x,y)**3
   vx-=.5*dt*x*g;vy-=.5*dt*y*g
   t+=dt
   if(Math.hypot(x,y)<=r)break
  }
  near(seconds,t,dt+.001)
  near(km,R*Math.abs(Math.atan2(y,x)),2)
 }
})
test('camera remains orthonormal at poles and across chapters',()=>{
 for(const ll of [[90,50],[-90,0],site,[0,180],[-26,108]])
 for(const orbit of [true,false])for(const [,t] of phases){
  const {forward:f,vertical:v,right:r,alt}=camera({t,ll,orbit,tilt:18,yaw:142,zoom:1},1.6)
  for(const a of [f,v,r])near(dot(a,a),1)
  near(dot(f,r),0);near(dot(v,r),0);near(dot(f,v),0);assert.ok(alt>0)
 }
})
