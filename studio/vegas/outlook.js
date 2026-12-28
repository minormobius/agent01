import {point,frame,length as L} from './ribbon.js'
import {rng} from './hall-kit.js'

// Build a low-detail skyline in the local frame of the lift. Map distant
// points to a panorama while retaining their altitude and viewing angle.
export function outlook(k,site,level,lap,sites){
 const base=lap===2?L:0,s=(site.top?.s??site.s)+base,x=site.top?.x??site.x
 const height=(site.top?.h||site.levels*3.7)*(level-.5)/site.levels
 const eye=point(s,x,height+2.07),f=frame(s),side=-Math.sign(x)||1
 function project(u,v,h){
  const p=point(u,v,h+2.07)
  const d=p.map((n,i)=>n-eye[i])
  const radius=Math.hypot(...d),scale=85/(radius+25)
  const along=a=>(a[0]*d[0]+a[1]*d[1]+a[2]*d[2])*scale
  return [side*along(f.right),1.67+along(f.up),-side*along(f.forward)]
 }
 for(const stripe of [-1,1]){
  let last
  for(let j=0;j<=640;j++){
   const a=project(s-L+j*L/320,stripe*19,2)
   if(last&&Math.abs(a[0])>17&&Math.abs(last[0])>17&&a[0]*last[0]>0){
    k.rod(last,a,.19,stripe<0?0xfe528a:0xffc071,1.47)
   }
   last=a
  }
 }
 for(const v of sites){
  if(!v.top||v.key===site.key)continue
  for(const lap of [0,L]){
   const {s:u,x:z,h}=v.top
   const a=project(u+lap,z,0),b=project(u+lap,z,h)
   if(Math.min(Math.abs(a[0]),Math.abs(b[0]))<17||a[0]*b[0]<0)continue
   const H=Math.hypot(...b.map((n,i)=>n-a[i]))
   const rnd=rng(v.osm),width=Math.min(6,H*.3+.39)
   const c=rnd()<.45?0xffc473:0x76cbfd
   k.rod(a,b,width,0x211935,.7)
   k.orb(...b,width,.07,width,c,1.34)
   if(H>4)for(let j=0;j<Math.min(46,H*1.1);j++){
    const t=rnd()
    k.box(a[0]+(b[0]-a[0])*t-width*Math.sign(b[0]),a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+width*(rnd()-.5),.12,.12+.23*rnd(),width*(.2+rnd()),c,1.22)
   }
  }
 }
}
