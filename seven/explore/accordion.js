// Local coordinates in the R565-open physical map. Every angle is specified by
// the tangent of its half-angle so the new positions use the proof's formulas.
const spec={
 534:[1409,1410,869,535,868,1408,327,867],
 566:[1493,1494,921,567,920,1492,347,919]
}
export const sub=(a,b)=>a.map((x,i)=>x-b[i])
export const add=(a,b)=>a.map((x,i)=>x+b[i])
export const mul=(a,s)=>a.map(x=>x*s)
export const dot=(a,b)=>a.reduce((x,v,i)=>x+v*b[i],0)
export const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
export const norm=a=>Math.hypot(...a)
export const unit=a=>mul(a,1/norm(a))

function slope(o,p,a,b){
 const d=sub(b,a)
 return dot(cross(sub(p,o),sub(a,o)),d)/(1.5-dot(d,d)/2)
}
function rotate(o,p,a,t){
 const u=sub(p,o),v=sub(a,o)
 return add(a,mul(add(mul(cross(u,v),2),mul(sub(u,mul(v,2)),t)),t/(1+t*t)))
}
function third(o,p,q,sign){
 const a=sub(p,o),b=sub(q,o),h=1+dot(a,b)
 if(!(h>.5&&h<2))throw Error('Invalid three-sphere branch')
 return add(o,mul(add(add(a,b),mul(cross(a,b),sign*Math.sqrt((4*h-2)/(2-h)))),1/(2*h)))
}

export function accordion(sheet,frame,root,t,site=0){
 if(!spec[root]||t<=0||t>1||site&&(root!==566||t>1/16||![1494,921].includes(site)))throw RangeError('Outside certified range')
 const [a,b,c,d,w,v,u,h]=spec[root],o=root
 const x={}
 for(const id of [o,a,b,c,d,w,v,u,h,1495]){
  x[id]=frame[sheet.ids.indexOf(id)]
 }
 const left=slope(x[o],x[b],x[c],x[a]),right=slope(x[o],x[c],x[d],x[b])
 x[b]=rotate(x[o],x[c],x[d],right*t)
 x[a]=rotate(x[o],x[b],x[c],left*t)
 x[w]=third(x[o],x[u],x[a],1)
 x[v]=third(x[u],x[h],x[w],-1)
 const fold=[[o,a,b],[o,b,c],[o,c,d]]
 const back=[[o,w,a],[o,u,w],[u,w,v],[u,v,h]]
 let extra=[],join=[]
 if(site===1494){
  x[2421]=rotate(x[b],x[a],x[o],1.1)
  x[2422]=rotate(x[b],x[c],x[o],1.1)
  x[3922]=rotate(x[b],x[2421],x[a],-.1)
  x[3923]=third(x[b],x[3922],x[2422],1)
  extra=[[b,a,2421],[b,2421,3922],[b,3922,3923],[b,3923,2422],[b,2422,c]]
 }
 if(site===921){
  x[2422]=rotate(x[b],x[c],x[o],6.4)
  x[2423]=rotate(x[c],x[1495],x[d],1/160)
  x[3924]=third(x[c],x[2423],x[2422],1)
  join=[[c,d,1495]]
  extra=[[c,b,2422],[c,2422,3924],[c,3924,2423],[c,2423,1495]]
 }
 return {x,fold,back,join,extra,root,site,tip:[a,b,c,d],chords:[norm(sub(x[a],x[c])),norm(sub(x[b],x[d]))],
  bound:t*(site?1/6250:1/500)}
}

// A mixed pair of outer turns. Complete the middle unit triangle,
// then intersect its far edge with the plane of the first face.
export function crossingExample(sheet,frame,right,turn){
 const {x}=accordion(sheet,frame,566,1/16,921)
 const b=x[1494],a=x[1493],c=x[921],s=x[2422]
 const p=rotate(b,a,x[566],32/5)
 const [i,j,k]=right?[c,s,p]:[a,p,s]
 const m=rotate(b,j,i,Math.tan(-turn*Math.PI/360))
 const n=third(b,m,k,-1)
 const axis=unit(sub(j,i)),up=unit(sub(b,mul(add(i,j),.5)))
 const normal=unit(cross(axis,up))
 const z=v=>dot(sub(v,i),normal)
 const t=z(m)/(z(m)-z(n))
 const point=add(m,mul(sub(n,m),t))
 const offset=sub(point,i),h=dot(offset,up)*2/Math.sqrt(3)
 const w=dot(offset,axis)-h/2
 const face=right?[921,2422,1494]:[1493,2421,1494]
 const edge=right?[3923,3922]:[3922,3923]
 const y={...x,2421:p,[edge[0]]:m,[edge[1]]:n}
 return {x:y,face,edge,t,weights:[1-h-w,w,h],heights:[Math.abs(z(m)),Math.abs(z(n))]}
}

// Four continuations of R921 after deleting one old vertex.
// The removed edge is shown in its original position for comparison.
const releases={
 348:[-1336168,3168,-1,[213,348],[2422,3924,921],[348,567,568]],
 596:[-1336168,3168,1,[223,596],[2422,3924,921],[366,567,595,596]],
 219:[15512161,17307,-1,[219,584],[1494,2422,921],[358,359,567,584,585]],
 223:[-1054830,4739,1,[223,596],[1494,2422,921],[365,366,567,595,596]]
}
export function releaseExample(sheet,frame,drop){
 const [m,n,sign,edge,face,gaps]=releases[drop]
 const x={}
 for(const id of [566,567,1494,921,1495,...edge])x[id]=frame[sheet.ids.indexOf(id)]
 x[2422]=rotate(x[1494],x[921],x[566],m/1e6)
 x[2423]=rotate(x[921],x[1495],x[567],n/1e6)
 x[3924]=third(x[921],x[2423],x[2422],sign)
 const [i,j,c]=face.map(k=>x[k]),[a,b]=edge.map(k=>x[k])
 const u=sub(j,i),v=sub(c,i),normal=cross(u,v)
 const t=dot(normal,sub(i,a))/dot(normal,sub(b,a))
 const offset=add(sub(a,i),mul(sub(b,a),t))
 const w=(4*dot(u,offset)-2*dot(v,offset))/3
 const h=(4*dot(v,offset)-2*dot(u,offset))/3
 return {x,edge,face,weights:[1-w-h,w,h],gaps,t,sign}
}
