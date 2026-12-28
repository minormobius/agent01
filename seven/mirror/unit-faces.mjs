import assert from 'node:assert/strict'

// Check every frame without allocating three pairs and three difference
// vectors per triangle. The long runs exercise tens of millions of edges.
function unitEdge(a,b){
 const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2]
 assert.ok(Math.abs(Math.sqrt(x*x+y*y+z*z)-1)<1e-10)
}
export function unitFaces(frame,faces){
 for(const f of faces){
  const a=frame[f[0]],b=frame[f[1]],c=frame[f[2]]
  unitEdge(a,b)
  unitEdge(b,c)
  unitEdge(c,a)
 }
}
