// Run on the Seven source or the release branch. Pure Node, no browser or network.
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {groups} from '../explore/library.js'

const root=new URL('../explore/',import.meta.url)
const read=url=>readFileSync(new URL(url,root),'utf8')
const routes=Object.values(groups).flat()
assert.equal(routes.length,new Set(routes.map(([url])=>url)).size)
for(const [href] of routes){
 const [path,anchor]=href.split('#')
 const dest=path.endsWith('/')||!path?path+'index.html':path
 const html=read(dest)
 if(anchor&&(!path||path.includes('papers/')))assert.ok(html.includes('id="'+anchor+'"'),href)
}
for(const [path,source] of [['tracks.json','view.json'],['poses.json','poses.json'],['sweep.json','sweep.json']]){
 const p=new URL('../papers/p22/'+source,root)
 if(existsSync(p)) assert.equal(read(path),read(p))
}
const [wide,short]=JSON.parse(read('tracks.json'))
const four=JSON.parse(read('sweep.json'))
const three=JSON.parse(read('poses.json'))
for(const [scene,n,pins] of [[wide,81,7],[short,81,29],[three,3,43],[four,121,7]]){
 const {P,active,fixed,T,ids}=scene
 assert.equal(P.length,n)
 assert.equal(T.length,112)
 assert.equal(ids.length,85)
 assert.equal(fixed.length,pins)
 assert.deepEqual(active,wide.active)
 assert.equal(active.length,42)
 assert.deepEqual(ids,wide.ids)
 for(const frame of P){
  assert.equal(frame.length,85)
  for(const i of fixed)assert.deepEqual(frame[i],P[0][i])
  for(const t of T)for(const [k,i] of t.entries()){
   const b=frame[t[(k+1)%3]]
   const d=Math.hypot(...frame[i].map((x,h)=>x-b[h]))/1e12
   assert(Math.abs(d-1)<3e-12)
  }
 }
 for(const [a,b] of n===121?[[0,40],[0,80],[0,120],[40,80],[40,120],[80,120]]:n===3?[[0,1],[0,2],[1,2]]:[[0,80]]){
  const changed=P[a].flatMap((point,i)=>point.some((x,j)=>x!==P[b][i][j])?[i]:[])
  assert.deepEqual(changed,active)
 }
}
const distance=(frame,i)=>Math.hypot(...four.P[frame][i].map((x,h)=>x-four.P[0][i][h]))/1e12
assert(distance(120,39)>.796&&distance(120,0)>.180)
for(const i of four.ids.keys())if(!four.fixed.includes(i)&&!four.active.includes(i)){
 assert(distance(60,i)>0.00003)
 for(const k of [40,80,120])assert.equal(distance(k,i),0)
}
console.log(routes.length+' explorer links, 286 poses, pins, edges and selected sites pass.')
