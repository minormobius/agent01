import {faces,sheets} from './tip-data.js'

export const tipName=i=>(i<6?'W':'E')+i
export function balances(name,position){
 const {speeds,terms}=sheets[name]
 const lo=Math.min(...speeds),hi=Math.max(...speeds)
 const cap=hi*(lo/hi)**(position/100)
 const weights=speeds.map(v=>Math.min(1,v/cap)**.25)
 const rows=terms.map((row,i)=>row.reduce((total,[j,k])=>total+k*Math.min(1,weights[j]/weights[i]),Math.sqrt(5)-7))
 return {rows,cap}
}
export function patch(name,tip){
 const {points}=sheets[name]
 const colors=faces.map((f,index)=>index===0?[63,237,193]:f.includes(tip)?[255,167,81]:[138,196,223])
 return {points,faces,colors}
}
