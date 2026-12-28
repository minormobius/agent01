// Ring-two indices from nine.md. Keep the earlier support as a comparison.
import {minimumFans as earlier} from './returns-fans.js'

export const testedRuns={
 3:earlier[3],
 9:[
  {name:'13–20',sites:[13,14,15,16,17,18,19,20]},
  {name:'28–35',sites:[28,29,30,31,32,33,34,35]},
  {name:'45–48',sites:[45,46,47,48]}
 ]
}
export const rejected=earlier[9].flatMap(r=>r.sites)
export const additions=testedRuns[9].flatMap(r=>r.sites).filter(i=>!rejected.includes(i))
export const clashes=[
 {name:'15 ↔ 45',sites:[15,45],quiet:[16,44]},
 {name:'33 ↔ 48',sites:[33,48],quiet:[32,49]}
]

// One solution of the relaxed block clauses in fifth_sat.py.
// Each entry lists the parents in the previous row that are drawn here.
// Horizontal spacing separates the branches for readability.
export const outerExample=[
 {ring:2,ids:[12,13,14,23,24,25,26,37,50,51],x:[64,89,114,148,173,198,223,265,302,327]},
 {ring:3,ids:[34,35,36,65,66,67,99,135],x:[64,89,114,173,198,223,265,327],
  parents:[[12,13],[13],[13,14],[24,25],[25],[25,26],[37],[51]]},
 ...[261,684,1793,4696,12295].map((id,j)=>({
  ring:4+j,ids:[id],x:[265],parents:[[[99,261,684,1793,4696][j]]]
 }))
]
