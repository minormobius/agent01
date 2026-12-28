// Illustrative geometry. The outward interval proof lives in eleven.cpp.
const add=(a,b)=>a.map((x,i)=>x+b[i])
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
const scale=(a,k)=>a.map(x=>x*k)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const P=[0,0,0]
function fan(z,angle,left){
 const q=left?[1,0,0]:[-.5,Math.sqrt(.75),0]
 const k=left?[0,-1,0]:[-Math.sqrt(.75),-.5,0]
 const c=Math.cos(angle),s=Math.sin(angle),h=Math.sqrt(1-z*z)
 const vec=(a,b,f)=>add(add(scale(q,a),scale(k,c*f-s*b)),[0,0,-s*f-c*b])
 const m=vec(-z,-h,0),a=vec(.5,-(1+z)/(2*h),Math.sqrt((.5-z)/(1-z)))
 const d=Math.sqrt((.25-z*z)/(1-z*z))
 const e=vec(-.5-d,(d-.5+z*(d+.5))/h,z*Math.sqrt((.5+z)/(1+z))/(1-z))
 const b=add(a,e),end=scale(e,1-2*d),w=add(q,scale(e,2))
 return {m,a,b,w,faces:[[m,P,a],[m,a,b],[m,b,end],[b,end,w]]}
}
export function piercing(){
 const left=fan(.054888888888888904,1.0341949027666562,true)
 const right=fan(-.1646111111111111,.2930396711182375,false)
 const x=left.m,y=scale(add(left.a,scale(x,-.5)),1/Math.sqrt(.75)),n=cross(x,y)
 const local=v=>[dot(x,v),dot(y,v),dot(n,v)]
 const faces=[[P,left.m,right.m],...left.faces,...right.faces].map(f=>f.map(local))
 const a=local(right.b),b=local(right.w)
 const t=-a[2]/(b[2]-a[2])
 const hit=add(scale(a,1-t),scale(b,t))
 const v=hit[1]/Math.sqrt(.75),u=hit[0]-.5*v
 return {faces,a,b,t,hit,weights:[u,1-u-v,v]}
}

// Children shared by two parents occur at offsets 0,2,5,8,10.
export function terminalRuns(rows){
 const runs=[]
 for(const row of rows.slice(1)){
  for(let j=0;j<row.ids.length;j++){
   if(row.connected[j])continue
   let end=j+1
   while(row.connected[end])end++
   if(end-j!==11)continue
   const ids=row.ids.slice(j,end)
   const mask=row.parents.slice(j,end).map(p=>p.length).join('')
   if(mask==='21211211212')runs.push({ring:row.ring,ids})
  }
 }
 return runs
}
