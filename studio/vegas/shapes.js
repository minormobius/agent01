import * as T from './three.js'
import {frame,roadFrame,roadAngle,point,TAU} from './ribbon.js'

// Right-handed local coordinates. Facing down -Z, +X is starboard.
const direction=new T.Vector3(),normal=new T.Vector3(),across=new T.Vector3()
const rotation=new T.Matrix4(),axis=new T.Vector3(),up=new T.Vector3()
export function locate(object,s,x,h=0,yaw=0,pitch=0,roll=0,ground=false){
 const f=ground?roadFrame(s,x):frame(s)
 // Ease out of the local ground slope when lifting off a pad.
 if(ground&&h>.1){
  const t=Math.min(1,(h-.1)/17.9),a=frame(s)
  const theta=Math.acos(Math.min(1,f.up.reduce((v,n,i)=>v+n*a.up[i],0)))*(1-t)*Math.sign(x)
  f.up=a.up.map((n,i)=>n*Math.cos(theta)-a.forward[i]*Math.sin(theta))
  f.forward=a.forward.map((n,i)=>n*Math.cos(theta)+a.up[i]*Math.sin(theta))
  f.stretch+=(1-f.stretch)*t
 }
 object.position.set(...point(s,x,h+2.09))
 rotation.makeBasis(across.set(...f.right),up.set(...f.up),direction.set(...f.forward).negate())
 object.quaternion.setFromRotationMatrix(rotation)
 object.rotateY(-roadAngle(f,yaw));object.rotateX(pitch);object.rotateZ(roll)
 return object
}
export function shapes(){
 const pos=[],colors=[],parts=[]
 let part=0
 function tri(a,b,c,col,shade=1){
  for(const p of [a,b,c]){
   pos.push(...p);parts.push(part)
   if(typeof col==='number')colors.push((col>>16)*shade/255,((col>>8)&255)*shade/255,(col&255)*shade/255)
   else colors.push(col[0]*shade,col[1]*shade,col[2]*shade)
  }
 }
 function quad(a,b,c,d,col,k){tri(a,b,c,col,k);tri(a,c,d,col,k)}
 function box(x,y,z,w,h,l,col){
  const p=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*l/2]
  for(const i of [-1,1]){
   quad(p(-1,-1,i),p(-1,1,i),p(1,1,i),p(1,-1,i),col,.84-.05*i)
   quad(p(i,-1,-1),p(i,1,-1),p(i,1,1),p(i,-1,1),col,.73+.09*i)
   quad(p(-1,i,-1),p(1,i,-1),p(1,i,1),p(-1,i,1),col,.75+i*.25)
  }
 }
 function rod(a,b,r,col,end=r,n=7){
  direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  axis.set(0,1,0)
  if(Math.abs(direction.y)>.95)axis.set(1,0,0)
  normal.crossVectors(direction,axis).normalize()
  across.crossVectors(normal,direction)
  const vertex=(p,k,i)=>{
   const v=i*TAU/n
   return p.map((e,j)=>e+k*(normal.getComponent(j)*Math.cos(v)+across.getComponent(j)*Math.sin(v)))
  }
  for(let i=0;i<n;i++){
   const p=vertex(a,r,i),q=vertex(b,end,i),u=vertex(a,r,i+1),v=vertex(b,end,i+1)
   quad(p,q,v,u,col,.78+.21*Math.cos((i+.5)*TAU/n))
   tri(p,a,u,col,.7);tri(v,b,q,col)
  }
 }
 function oval(x,y,z,w,h,l,col,n=10,m=6){
  function p(i,j){
   const a=i*TAU/n,b=Math.PI*(j/m-.5)
   return [x+w*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+l*Math.sin(a)*Math.cos(b)]
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)
   quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),col,.53+.46*(j+.5)/m+.08*Math.cos(i*TAU/n))
 }
 function geometry(joints=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(joints)g.setAttribute('joint',new T.Float32BufferAttribute(parts,1))
  return g
 }
 function mesh(){return new T.Mesh(geometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))}
 return {tri,quad,box,rod,oval,geometry,mesh,joint:i=>{part=i}}
}
