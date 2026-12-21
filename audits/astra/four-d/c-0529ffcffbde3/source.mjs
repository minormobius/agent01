// Read only the pinned material extracted into the temporary checkout.
// Keep reported values and solver outputs separate from the independent calculation.
import {readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [base,output,mode]=process.argv.slice(2)
const file=name=>resolve(base,'four/papers/p2/data',name+'.json')
const read=name=>JSON.parse(readFileSync(file(name),'utf8'))
const source=name=>import(pathToFileURL(resolve(base,'four/atom/js',name+'.js')))
const {NUCLEI}=await source('nucleidata')
const {chandraMass}=await source('burning')
const {chandrasekhar}=await source('gscale')
const runs=read('hottest4').runs
function cold(r){
    const t=Math.min(...r.grid.map(v=>v.lt))
    return Math.max(...r.grid.filter(v=>v.lt===t).map(v=>v.m))
}
const limits={}
for(const d of [3,4]){
    const r=runs.find(x=>x.d===d&&x.A===(d===3?14:20))
    const estimate=chandraMass(d,{G:r.G,mue:2})
    const printed=chandrasekhar(d).mass(r.G)/estimate
    const gridCold=cold(r)
    limits[d]={G:r.G,estimate,printed,converted:printed*(1.67262192e-27/1.66053906660e-27)**((d+1)/(d-1)),
               gridCold,gridWitness:r.grid.find(v=>v.m===gridCold && v.lt===Math.min(...r.grid.map(z=>z.lt)))}
}
const archived=runs.map(({d,A,hottest})=>({d,A,hottest:hottest.map(({m,TmaxGK,lrho})=>[m,TmaxGK,lrho])}))
const co=read('collapse4').rows
const slopes=co.map(({Z,A,m,Tign,sigma})=>[Z,A,m,Tign/1e9,sigma])
const ignition=NUCLEI.heavy.rows.map(({Z,A,T})=>[Z,A,T/1e9])
const cores=read('cores4').stars.map(({s,m,mcore,stopped})=>[s,m,mcore,!!stopped])
const climb=read('climb4').runs.map(r=>r.m)
// Probe between the last two tabulated masses under the paper's own
// mass convention. Interpolate log T only and require an interior maximum.
const near=[]
for(const A of [16,24]){
    const grid=runs.find(r=>r.d===4 && r.A===A).grid
    const density=[...new Set(grid.map(p=>p.lr))].sort((a,b)=>a-b)
    for(const m of [1.52,.999*limits[4].gridCold,limits[4].gridCold]){
        const hits=[]
        for(const lr of density){
            const col=grid.filter(p=>p.lr===lr).sort((a,b)=>a.lt-b.lt)
            for(let j=1;j<col.length;j++){
                const a=col[j-1],b=col[j]
                if(a.m<=m && m<=b.m){
                    const lt=a.lt+(m-a.m)*(b.lt-a.lt)/(b.m-a.m)
                    hits.push({lr,T_GK:10**(lt-9)})
                    break
                }
            }
        }
        const top=hits.reduce((a,b)=>a.T_GK>b.T_GK?a:b)
        assert(top.lr>density[0] && top.lr<hits.at(-1).lr)
        near.push({A,m,...top})
    }
}
const hotExample=runs.find(r=>r.d===4 && r.A===16).grid.find(p=>p.lr===24.8 && p.lt===9.45)
assert(hotExample.m>limits[4].gridCold && 10**(hotExample.lt-9)>ignition[0][2])
const probes=[]
for(const [A,lr,lo,hi] of [[16,23.8,9.3,9.35],[24,24.2,9.35,9.4],[20,28,8.5,8.5]]){
    const row=runs.find(r=>r.d===4&&r.A===A)
    const sel=row.grid.filter(v=>v.lr===lr&&v.lt>=lo&&v.lt<=hi)
    assert.equal(sel.length,lo===hi?1:2)
    if(mode==='replay'){
        const path=resolve(base,'rerun'+A+'.json')
        execFileSync(process.execPath,['four/fusion/tools/hottest4.mjs','4','Z='+A/2,'A='+A,
            'lr='+[lr,lr,1],'lt='+[lo,hi,.05],'out='+path],{cwd:base})
        assert.deepEqual(JSON.parse(readFileSync(path,'utf8')).grid,sel)
    }
    for(const {lr:rho,lt,m} of sel)probes.push([A,rho,lt,m])
}
writeFileSync(output,JSON.stringify({limits,archived,near,hotExample,probes,ignition,cores,slopes,climb})+'\n')
