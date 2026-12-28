import {faces,sheets} from './tip-data.js'

const pairs=[[5,12],[18,21],[9,3]]
const palette=[[73,229,188],[255,183,76],[200,154,255]]
export function pairedStar(){
 const ids=[6,0,...pairs.flat()]
 const cells=faces.filter(f=>f.includes(6))
 const colors=cells.map(f=>{
  const i=pairs.findIndex(([a,b])=>f.includes(a)&&f.includes(b))
  return palette[i]||[122,164,192]
 })
 return {points:ids.map(i=>sheets.S.points[i]),faces:cells.map(f=>f.map(i=>ids.indexOf(i))),colors}
}
export const tipName=i=>(i<6?'W':'E')+i
export function balances(name,position){
 const {speeds,terms}=sheets[name]
 const lo=Math.min(...speeds),hi=Math.max(...speeds)
 const cap=hi*(lo/hi)**(position/100)
 const weights=speeds.map(v=>Math.min(1,v/cap)**.25)
 const z=(i,j)=>Math.min(1,weights[j]/weights[i])
 const rows=terms.map((row,i)=>row.reduce((total,[j,k])=>total+k*z(i,j),Math.sqrt(5)-7))
 const payments=[3,5,6].map(j=>rows[j]*z(0,j)/(j<6?2:1))
 const total=payments.reduce((sum,x)=>sum+x,rows[0])
 // At vertex 0 the two spine labels each stand for two coincident rays.
 const rho=(3-Math.sqrt(5))/2,relativeE=z(0,6)
 const credit=2*(2-z(0,1)-z(0,2))+2*rho*(1-relativeE)
             +rho*(z(0,3)*(1-z(3,6))+z(0,5)*(1-z(5,6)))
 const rays=name==='S'?new Map(terms[6].map(([k,v])=>[k,v*z(6,k)])):null
 const pairScores=rays?pairs.map(([a,b])=>rays.get(a)+rays.get(b)):null
 return {rows,cap,payments,total,credit,relativeE,pairScores,revised:rows[0]+credit,pooled:total+credit}
}
export function patch(name,tip){
 const {points}=sheets[name]
 const colors=faces.map((f,index)=>index===0?[63,237,193]:f.includes(tip)?[255,167,81]:[138,196,223])
 return {points,faces,colors}
}
