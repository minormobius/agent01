// node seven/papers/p2/test/ledger.selftest.mjs
// Regression checks for the illustrated examples, not the geometric proof.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {audit} from '../../../fold.js'
import {model,modes,localTest} from '../models.js'
import {balance,stars,edgeTerms} from '../balance.js'
import {project,pick} from '../draw.js'

const dir=new URL('../',import.meta.url)
execFileSync(process.execPath,[fileURLToPath(new URL('build.mjs',dir)),'--check'],{stdio:'inherit'})
const html=readFileSync(new URL('paper.html',dir),'utf8')
const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length,'Duplicate ID')
for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(path.startsWith('#'))assert(ids.includes(path.slice(1)),path)
 else if(!path.includes(':'))assert(existsSync(new URL(path.split('#')[0],dir)),path)
}
assert.equal(html.match(/class="claim /g).length,6)
assert(html.includes('68723904')&&html.includes('68719476736'))
assert(!/undefined|tml-error|@[A-Z]+@|\\ref\{/.test(html))
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,a+' vs '+b)
const counts=[0,7,35,112,315,847,2240,5887]
const vertices=[1,8,29,85,232,617,1625,4264]
for(const mode of Object.keys(modes)){
 const {min,max,step=1,start}=modes[mode]
 for(let n=min;n<=max;n+=step){
  if(mode==='star'){
   const {terms,current}=localTest(n)
   assert(terms.every(t=>t.side>=-1e-14))
   assert(current>=.007)
   if(n!==start)continue
  }
  const s=model(mode,n),a=audit(s)
  for(const key of ['badLengths','edgesOverfull','wrongVertices','cuts'])assert.equal(a[key],0,mode+' '+n+' '+key)
  if(mode==='sheet'){
   assert.equal(s.T.length,counts[n])
   assert.equal(s.P.length,vertices[n])
   assert.equal(a.finished,vertices[n-1])
  }
  if(mode==='repeat')assert.equal(s.T.length,56*n**3)
  if(mode==='disk'){
   const {pairs,exposed,sum,rim}=balance(n)
   assert.equal(pairs*2+exposed,7*n)
   near(sum,rim)
   if(n===29){
    assert.deepEqual([s.T.length,s.P.length,pairs,exposed],[112,85,63,77])
    near(sum,2.9364553067543637)
    assert(edgeTerms(s,s.joins[0][0]).includes('J(1, 0)'))
   }
  }
  for(const e of new Set(s.joins.flat())){
   if(e.faces.length===1)assert.equal(e.angle,undefined)
   else assert(e.angle>=0&&e.angle<180)
  }
  const {p}=project(s,{...modes[mode],zoom:1,dx:0,dy:0},560,400)
  assert(p.every(([x,y])=>x>0&&x<560&&y>0&&y<400))
 }
}
for(const [i,star] of stars.entries()){
 assert.equal(star.spokes.size,7)
 assert(star.sum>=.007*star.speed**(19/12))
 for(const [j,t] of star.spokes){
  assert(t.side>0)
  if(!stars[j])continue
  const reverse=stars[j].spokes.get(i)
  near(t.theta,reverse.theta)
  near(t.h,-reverse.h)
  near(t.term,-reverse.term)
 }
}
const s=model('star',80)
near(s.old,-30/Math.sqrt(198))
near(s.current,1.3987424809238522)
assert.equal(localTest(100).terms.filter(t=>Math.abs(t.side)<1e-12).length,2)
const e=s.joins[0][0]
near(e.angle,Math.abs(s.terms[0].theta)*180/Math.PI)
const projection={w:8,h:8,p:[[0,0],[7,0],[0,7]],px:1,faces:new Int32Array(64).fill(-1)}
assert.equal(pick(s,projection,3,.2),null)
projection.faces[3]=0
assert.equal(pick(s,projection,3,.2),e)
console.log('Paper 2 checks passed · HTML, 7 rings, 29 disk sums, 3 periodic blocks, 101 directions, edge selection')
