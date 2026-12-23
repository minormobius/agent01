// Distances in km, times in seconds. The boundary map uses paleo coordinates.
export const R=6371, site=[26,-72], rad=Math.PI/180
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b))
export const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,k)=>a.map(x=>x*k)
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
export const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
export function unit(a){return mul(a,1/(Math.hypot(...a)||1))}
export function pos([lat,lon]){
 const p=lat*rad,l=lon*rad
 return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)]
}
export const up=pos(site),east=unit(cross([0,1,0],up)),north=cross(up,east)
export const distance=ll=>Math.acos(clamp(dot(up,pos(ll)),-1,1))*R
export const phases=[
 ['Approach',-60,'A 12 km asteroid closes in from the northeast at 20 km/s.'],
 ['Entry',-5.77,'The asteroid compresses the air ahead of it into a glowing shock layer.'],
 ['Impact',0,'A white-hot plume of vaporized rock rises above the Yucatán.'],
 ['Excavation',60,'Rock surges outward as a vast cavity opens and begins to collapse.'],
 ['Reentry',1200,'Molten droplets return through the upper atmosphere, heating the sky.'],
 ['Aftermath',5400,'Ejecta settles as the tsunami spreads beyond the Gulf of Mexico.']
]
export const end=10800
// Fraction of editor timeline, physical seconds. Extra knots sustain the contact shot.
const keys=[[0,-60],[.085,-15],[.16,-5.77],[.31,0],[.355,2],[.45,28],[.51,60],[.592,240],[.68,1200],[.84,5400],[1,end]]
function interpolate(value,i){
 const k=Math.max(1,keys.findIndex(p=>p[i]>=value))
 const a=keys[k-1],b=keys[k],f=clamp((value-a[i])/(b[i]-a[i]))
 return a[1-i]+(b[1-i]-a[1-i])*f
}
export const time=f=>interpolate(clamp(f),0),fraction=t=>interpolate(clamp(t,-60,end),1)
export const phase=t=>phases.findLastIndex(x=>t>=x[1]-1e-7)
export function camera(s,aspect){
 let {t,ll,orbit,yaw,tilt,zoom}=s
 const u=pos(ll),e=unit(cross([0,1,0],u)),n=cross(u,e)
 const a=yaw*rad
 let origin,forward,right,vertical,fov,alt
 if(orbit){
  const dir=add(mul(e,Math.sin(a)),mul(n,Math.cos(a)))
  const el=tilt*rad
  const scale=clamp((t-35)/220,0,2.7)
  const followRock=distance(ll)<5
  const approach=followRock?Math.max(-t-5,0):0
  const track=1-Math.exp(-approach*.17)
  const range=(680+scale*1100+clamp((t-5200)/5600)*2600-612*track)*zoom
  origin=add(mul(u,R+range*Math.sin(el)),mul(dir,range*Math.cos(el)))
  let follow=mul(u,R+12+Math.min(110,scale*95))
  if(followRock&&approach){
   const offset=add(mul(u,-t*17.320508-6),mul(add(north,east),-t*7.071068))
   follow=add(follow,mul(offset,track+.37*track*(1-track)))
   origin=add(origin,mul(offset,track))
  }
  forward=unit(add(follow,mul(origin,-1)))
  right=unit(cross(forward,u))
  vertical=cross(right,forward)
  const roll=.13*clamp(aspect-.42,.4,1)
  right=add(mul(right,Math.cos(roll)),mul(vertical,Math.sin(roll)))
  vertical=cross(right,forward)
  alt=Math.hypot(...origin)-R
  fov=.84
 }else{
  alt=.03
  origin=mul(u,R+alt)
  let aim=Math.abs(dot(up,u))>1-1e-13?n:unit(add(up,mul(u,-dot(up,u))))
  let dir=add(mul(aim,Math.cos(a)),mul(cross(aim,u),Math.sin(a)))
  forward=add(mul(dir,Math.cos(tilt*rad)),mul(u,Math.sin(tilt*rad)))
  right=unit(cross(dir,u));vertical=cross(right,forward)
  fov=.92*zoom
 }
 return {origin,forward,right,vertical,alt,fov:fov*Math.max(1,1/Math.pow(aspect,.42))}
}

// Illustrative vacuum flight between two crossings of the 100 km shell.
// The apogee bisects the arc. At departure, p/r = 1 - e cos(delta/2),
// and tan(elevation) = e sin(delta/2) / (p/r). Kepler's equation gives
// time from the ascending crossing to apogee, doubled by symmetry.
export function ejecta(d,angle=30){
 const radius=R+100,mu=398600.44
 const half=clamp(d/R*.5,.000001,Math.PI/2)
 const slope=Math.tan(angle*rad)
 const x=Math.sin(half)/(Math.sin(half)+slope*Math.cos(half))
 const e=Math.hypot(1-x,x*slope)
 const a=radius/(2-x*(1+slope*slope))
 const E=Math.acos(clamp((1-radius/a)/e,-1,1))
 const seconds=2*(Math.PI-E+e*Math.sin(E))*Math.sqrt(a**3/mu)
 return {seconds,speed:Math.sqrt(mu/radius*x*(1+slope*slope)),apogee:a*(1+e)-R}
}
export function localClock(ll){
 const km=distance(ll)
 const arc=Math.max(0,km/R-Math.acos(R/(R+.03)))
 const minimum=arc>=Math.PI/2?Infinity:R*(1/Math.cos(arc)-1)
 // Launch at T+60, retaining a gradual near-field shower in the first minutes.
 const flight=ejecta(km)
 const shower=60+flight.seconds
 return {km,minimum,shower,flight}
}
