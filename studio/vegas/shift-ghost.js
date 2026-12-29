import * as T from './three.js'
import {point,frame} from './ribbon.js'
import {echoAt} from './shift-race.js'

// A projected tape, independent of the physics body list.
export function projection(scene,record){
 const root=new T.Group(),hull=new T.Group()
 scene.add(root);root.add(hull)
 const shell=new T.MeshBasicMaterial({color:0xffad24,transparent:true,opacity:.24,depthWrite:false})
 const edge=new T.LineBasicMaterial({color:0xffef79,transparent:true,opacity:.94})
 function part(w,h,d,x,y,z){
  const g=new T.BoxGeometry(w,h,d),m=new T.Mesh(g,shell)
  m.add(new T.LineSegments(new T.EdgesGeometry(g),edge))
  m.position.set(x,y,z);hull.add(m)
 }
 part(2,.59,4.52,0,.63,0);part(1.72,.59,2.26,0,1.14,-.18)
 for(const x of [-.96,.96])for(const z of [-1.4,1.4])part(.27,.66,.7,x,.39,z)
 const v=a=>new T.Vector3(...a),basis=new T.Matrix4()
 return {
  draw(event){
   root.visible=event.phase==='running'&&event.time<=record.time
   if(!root.visible)return
   const c=event.ghost=echoAt(record.points,Math.max(0,event.time))
   root.position.set(...point(c.s,c.x,2.18+c.h))
   const f=frame(c.s)
   basis.makeBasis(v(f.right),v(f.up),v(f.forward).negate())
   root.quaternion.setFromRotationMatrix(basis)
   hull.rotation.set(c.pitch||0,-c.a,c.roll||0,'YXZ')
   hull.scale.z=1-.18*c.damage
  },
  dispose(){scene.remove(root);root.traverse(m=>m.geometry?.dispose());edge.dispose();shell.dispose()}
 }
}
