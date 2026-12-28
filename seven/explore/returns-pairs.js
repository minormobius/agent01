import {candidates} from './returns-turn.js'
export {candidates}

// The two placements refer to aligned blocks in one limiting comparison.
// Check 44 and 49 first, then the extreme children, then the two shared ends.
export function comparePlacements(a,b){
 const has=(key,d,i)=>candidates[key][d-2]?.ids.includes(i)??false
 const band=(ring,first,n,note)=>({ring,sites:Array.from({length:n},(_,i)=>first+i),note})
 if(a===b)return band(2,44,6,a==='F'
  ?'Two consecutive F blocks fail at site 135. Distant F blocks would each need a larger block after them.'
  :'Both blocks make the same choices. The local repeat tests pass. A compatible 3D motion remains open.')
 for(const j of [44,49]){
  if(has(a,2,j)===has(b,2,j))continue
  const [x,y]=has(a,2,j)?[a,b]:[b,a]
  const pair=j===44?'13 and 14':'20 and 19'
  return band(2,44,6,'Sites '+pair+' in '+x+' force site '+j+' to be active in every block. '+y+' leaves it quiet.')
 }
 for(const [j,start,triple] of [[44,114,'13–15'],[49,127,'18–20']]){
  if(!has(a,2,j))continue
  if(has(a,2,j-1)===has(b,2,j-1)&&has(a,2,j+1)===has(b,2,j+1))continue
  const [x,y]=has(a,2,j-1)||has(a,2,j+1)?[a,b]:[b,a]
  return band(3,start,4,'Sites '+triple+' in '+x+' fix three turns. In '+y+' both neighbors of '+j+' are quiet, so its two outer children must be active. One is missing.')
 }
 for(const j of [303,337]){
  if(has(a,4,j-1)===has(b,4,j-1))continue
  return band(4,j-3,7,'Site '+j+' is active in both blocks. Its three children stay quiet. The two blocks add quiet neighbors on opposite sides, forcing five quiet directions in a row.')
 }
 throw new Error('Missing comparison for '+a+' and '+b)
}
