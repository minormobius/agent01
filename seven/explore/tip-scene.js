import {faces,sheets} from './tip-data.js'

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
 return {rows,cap,payments,total,credit,relativeE,revised:rows[0]+credit,pooled:total+credit}
}
export function patch(name,tip){
 const {points}=sheets[name]
 const colors=faces.map((f,index)=>index===0?[63,237,193]:f.includes(tip)?[255,167,81]:[138,196,223])
 return {points,faces,colors}
}
