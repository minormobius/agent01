import {catalog} from './catalog.mjs'
import {chains} from './chains-data.mjs'
const map=new Map([...catalog.rows,...chains].map(r=>[r.seed,r]))
export function record(seed){return map.get(seed)}
export function archiveParams(r,spread=32){
 const {word,a,b,skew,seed,tx=0,ty=0}=r
 return {word,a,b,skew,seed,spread,tx,ty,archive:true}
}
export const caps={jobs:'1,200',refine:'1,200',deep:'6,000',tilt:'1,000',hcp:'Full enumeration'}
export const names={layers:'All heights',jobs:'Initial sweep',refine:'Reseeding',deep:'Pruned search',tilt:'Shifted stacks',hcp:'3 × 3 hexagonal',complete:'3 × 3 other stacks'}
