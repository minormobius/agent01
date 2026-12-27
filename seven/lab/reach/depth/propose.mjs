import {V,F,T,D,P,set,face,incident,follow,old,ends,plus,minus,mul,dot,cross,sq,unit,xyz} from './sheet.mjs'

function tri(ids){
  let p=ids.map(P),lo=[],hi=[];
  for(let i=0;i<3;i++){lo[i]=Math.min(p[0][i],p[1][i],p[2][i]);hi[i]=Math.max(p[0][i],p[1][i],p[2][i])}
  return {ids,p,lo,hi,n:cross(minus(p[1],p[0]),minus(p[2],p[0]))}
}
function cuts(a,b){
  const [p,q,r]=a.p, [i,j,k]=a.ids, ids=b.ids
  const o=b.p[0], n=b.n
  const f=dot(minus(p,o),n), g=dot(minus(q,o),n), h=dot(minus(r,o),n)
  if((f>0&&g>0&&h>0)||(f<0&&g<0&&h<0))return false
  function hit(p,q,x,y,i,j){
    if(x*y>1e-22||Math.abs(x-y)<1e-14||ids.includes(i)||ids.includes(j))return false
    const w=plus(p,mul(minus(q,p),x/(x-y)))
    for(let m=0;m<3;m++){
      let a=b.p[m],c=b.p[(m+1)%3]
      if(dot(cross(minus(c,a),minus(w,a)),n)<-1e-9)return false
    }
    return true
  }
  return hit(p,q,f,g,i,j)||hit(q,r,g,h,j,k)||hit(r,p,h,f,k,i)
}
function conflict(a,b){
  for(let i=0;i<3;i++)if(a.lo[i]>b.hi[i]+1e-9||b.lo[i]>a.hi[i]+1e-9)return false
  return cuts(a,b)||cuts(b,a)||Math.abs(dot(a.n,b.n))>.74999999999999
}
function fits(a,near){
 for(let k=0;k<near.length;k++)if(conflict(a,near[k])){
  if(k>0){let t=near[k];near[k]=near[0];near[0]=t}
  return false
 }
 return true
}
function nearAt(o,ignore){
  let out=[]
  for(let i=0;i<F;i++){
    let j=T[3*i]*3, dx=xyz[j]-o[0]
    if(Math.abs(dx)>2.01)continue
    let dy=xyz[j+1]-o[1],dz=xyz[j+2]-o[2]
    if(dx*dx+dy*dy+dz*dz<4.02&&!ignore.has(i))out.push(tri(face(i)))
  }
  return out
}
function circle(a,b,c){
  let o=mul(plus(a,b),.5),d=minus(b,a),z=unit(d),r=Math.sqrt(1-.25*sq(d))
  let m=mul(unit(cross(cross(z,minus(c,o)),z)),r),n=cross(z,m)
  return t=>plus(o,plus(mul(m,Math.cos(t)),mul(n,Math.sin(t))))
}
function both(a,b,c){
  let x=minus(b,a),y=minus(c,a),z=cross(x,y)
  let m=mul(plus(mul(cross(y,z),sq(x)),mul(cross(z,x),sq(y))),.5/sq(z)),s=1-sq(m)
  if(!(s>1e-12))return []
  let u=mul(unit(z),Math.sqrt(s)),o=plus(a,m)
  return [plus(o,u),minus(o,u)]
}
function fan(v,i,j,k,id,near,steps){
  let o=P(v),line=circle(o,P(i),P(j))
  for(let m=0;m<(k===2?1:steps);m++){
    let y=i,first=[],tmp=near
    if(k===3){
      y=id;set(y,line(m*2*Math.PI/steps))
      let h=tri([v,i,y])
      if(!fits(h,near))continue
      first.push(h);tmp=[h,...near]
    }
    let q=id+k-2
    for(let w of both(o,P(y),P(j))){
      set(q,w)
      let a=tri([v,y,q]),b=tri([v,q,j])
      if(!conflict(a,b)&&fits(a,tmp)&&fits(b,tmp))return [...first,a,b]
    }
  }
  return null
}
function attempt(v,id,roots,loops,steps,seed=1){
  let o=P(v),[i,j]=ends(v),k=7-D[v]
  let list=follow(roots),save=list.map(P)
  let affected=new Set(list.flatMap(incident)),stay=nearAt(o,affected)
  const restore=()=>list.forEach((v,t)=>set(v,save[t]))
  let prev=list.map(old)
  let rings=roots.map(v=>circle(...old(v).map(P),P(v)))
  let cuts=list.map((v,m)=>[...affected].filter(a=>face(a).includes(v)&&face(a).every(b=>list.indexOf(b)<=m)))
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let t=0;t<loops;t++){
    let stayNow=[...stay],failed=false
    let amount=t<3*loops/4 ? .0001*Math.pow(30000,t/(.75*loops)):Math.PI
    for(let l=0;l<list.length;l++){
      let x=list[l],r=roots.indexOf(x),par=prev[l].map(P)
      if(r>=0)set(x,rings[r](amount*(rand()*2-1)))
      else if(par.length===3){
        let a=both(...par)
        if(a.length===0){failed=true;break}
        if(sq(minus(a[0],save[l]))>sq(minus(a[1],save[l])))a.reverse()
        set(x,a[rand()<.3/list.length ? 1 : 0])
      }else set(x,circle(...par,save[l])(0))
      for(let f of cuts[l]){
        let a=tri(face(f));if(!fits(a,stayNow)){failed=true;break}
        stayNow.unshift(a)
      }
      if(failed)break
    }
    if(failed)continue
    let h=fan(v,i,j,k,id,stayNow,steps)
    if(h){
      let extra=h.map(a=>a.ids),point=[...list,...Array.from({length:k-1},(_,n)=>id+n)].map(v=>[v,P(v)])
      let answer={v,extra,point,t}
      restore();return answer
    }
  }
  restore();return null
}

// The loop limits are part of the proposal schedule. Angles grow with t/loops.
function propose(){
  const points=[],faces=[]
  let id=V
  const plan=[
    [692528,[719957],1000,36],
    [726956,[],1,1200],
    [717459,[],1,1200],
    [726566,[759095],1000,36]
  ]
  for(const [v,roots,rounds,steps] of plan){
    const win=attempt(v,id,roots,rounds,steps)
    if(!win)throw Error('No candidate at '+v)
    points.push(...win.point)
    faces.push(...win.extra)
    id+=6-D[v]
  }
  return {points,faces}
}
console.log(JSON.stringify(propose(),null,2))
