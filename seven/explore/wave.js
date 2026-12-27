// Display arithmetic for the two contact tests and the local R297 fan.
// The integer enclosures in fanlimit/ripple.py and gate.py certify whole intervals.
const sub=(x,y)=>x.map((v,i)=>v-y[i])
const cross=(x,y)=>x.map((_,i)=>x[(i+1)%3]*y[(i+2)%3]-x[(i+2)%3]*y[(i+1)%3])
const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0)
export function proposal(P){
 const o=P[297]
 function rotate(b,u,t){
  const m=o.map((x,i)=>(x+P[b][i])/2)
  const d=sub(P[u],m),e=cross(sub(P[b],o),d)
  return m.map((v,i)=>v+((1-t*t)*d[i]+2*t*e[i])/(1+t*t))
 }
 const a=rotate(484,109,1.9250146753),b=rotate(485,181,3.0540702787)
 const p=sub(a,o),q=sub(b,o),n=cross(p,q),h=1+dot(p,q)
 const k=Math.sqrt((4*h-2)/(2-h))
 return [a,b,o.map((x,i)=>x+(p[i]+q[i]+k*n[i])/(2*h))]
}
export const jumps={
 jump469:{face:[470,1241,1242],other:[296,786,483],angle:[-1.779,-.047]},
 jump566:{face:[566,1493,1494],other:[366,596,969],angle:[-.471,-.891]},
 pass409:{face:[568,1499,1498],other:[409,1082,1083],angle:[2.355,-.1875]},
 fold415:{face:[415,1098,1097],other:[94,421,258],angle:[-.9943,1.125]},
 near468:{face:[468,1237,762],other:[466,758,1231],angle:[-2.983,-.9375]},
 far450:{face:[450,1189,1190],other:[127,560,344],angle:[-1.936,-.516]},
 pinch:{face:[326,864,1403],other:[764,1241,470],angle:[.45,.8]},
 long:{face:[328,535,870],other:[1213,1214,459],steps:11,pad:'0.020',angle:[-.15,1]},
 short:{face:[329,536,872],other:[855,1387,322],steps:6,pad:'0.125',angle:[1.5,.15]}
}
export const isDetail=mode=>mode==='gate'||!!jumps[mode]
export function detail(model,previous,wave,paired,frame,mode,restore){
 const P=model.P.slice(),green=[53,188,161],pink=[253,79,120],gold=[255,162,65]
 if(mode==='gate'&&wave.ids.includes(1280)){
  const a=wave.ids.indexOf(788),b=wave.ids.indexOf(789),j=wave.ids.indexOf(1280)
  const T=[[185,303,495],[297,a,j],[297,j,b],[297,484,a],[297,b,485]]
  const stable=T.flat().map(i=>model.stable[i])
  return {...model,P,T,stable,center:P[297],colors:[green,gold,gold,[125,161,213],[125,161,213]]}
 }
 if(mode==='gate'){
  const a=P.length,b=a+1,j=b+1
  P.push(...proposal(P))
  const T=[[185,303,495],[297,a,j],[297,j,b],[297,484,a],[297,b,485]]
  const stable=[185,303,495,297,484,485].map(i=>model.stable[i]).concat(proposal(model.stable))
  const color=frame<=70?pink:frame===71?[214,158,244]:gold
  return {...model,P,T,stable,center:P[297],colors:[green,color,color,[125,161,213],[125,161,213]]}
 }
 const {face,other}=jumps[mode]
 const T=[face,other].map(f=>f.map(i=>wave.ids.indexOf(i)))
 const stable=T[0].map(i=>model.stable[i])
 if(['jump469','jump566','pass409','pinch','fold415','near468','far450'].includes(mode))for(const v of other)stable.push(previous.P[60][paired.ids.indexOf(v)],model.stable[wave.ids.indexOf(v)])
 other.forEach((v,i)=>{
  const j=paired.ids.indexOf(v)
  stable.push(restore?previous.P[60][j]:model.stable[T[1][i]])
  if(restore)P[T[1][i]]=previous.P[frame][j]
 })
 return {...model,P,T,stable,center:P[T[0][0]],colors:[green,restore?pink:gold]}
}

export function gateText(frame){
 if(frame<=30)return 'No R297 fan fits these five rings during the first quarter, even with the entire rim free.'
 if(frame===40)return 'At pose B every possible R297 fan is still blocked.'
 if(frame<=70)return 'This proposed spoke still cuts the green triangle. Other choices are unresolved here.'
 if(frame===71)return 'Contact window · Between 59.1% and 59.2% the spoke meets the edge R303–R495.'
 if(frame<80)return 'The spoke has passed the green triangle. The full local clearance proof starts at C.'
 return 'The four proposed faces close R297 on the five-ring disk from C to D. The rest of ring six is removed for this test.'
}

// Compare the two lines, even while their segments are hidden by faces.
// The oriented normal points toward the spoke's position at A.
export function signedGap(P,tip){
 const n=cross(sub(tip,P[297]),sub(P[495],P[303]))
 return dot(n,sub(P[303],P[297]))/Math.hypot(...n)
}

// Oriented distance of the supporting lines for the R409 comparison.
// The proof separately encloses both segment parameters throughout A to B.
export function passGap(P,T){
 const [[p,q],[,a,b]]=T.map(t=>t.map(i=>P[i]))
 const n=cross(sub(b,a),sub(q,p))
 return dot(sub(p,a),n)/Math.hypot(...n)
}
export function drawPass(ctx,projection,surface,frame,old){
 const [t,u]=surface.T
 for(const [i,j,color] of [[t[0],t[1],'#005949'],[u[1],u[2],old?'#ad174f':'#ae4809']]){
  ctx.beginPath()
  ctx.moveTo(...projection[i].slice(0,2))
  ctx.lineTo(...projection[j].slice(0,2))
  ctx.lineWidth=6;ctx.strokeStyle='#fff';ctx.stroke()
  ctx.lineWidth=3.5;ctx.strokeStyle=color;ctx.stroke()
 }
 for(const b of document.querySelectorAll('[data-seek]'))b.setAttribute('aria-pressed',+b.dataset.seek===frame)
 const d=passGap(surface.P,surface.T)
 document.getElementById('counts').textContent='Frame '+frame+' · '+(old?'Old':'New')+' R409'
 document.getElementById('passGap').textContent='Signed line distance  '+(d>=0?'+':'−')+Math.abs(d).toFixed(6)
}
