import {fresh,transition,stages,scene,restoreTape} from './shift-engine.js'

function database(){
 return new Promise((ok,fail)=>{
  const r=indexedDB.open('vegas.shift.v1',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('runs')
  r.onsuccess=()=>ok(r.result)
  r.onerror=r.onblocked=()=>fail(new Error('Storage unavailable'))
 })
}
export class Conflict extends Error{}
export async function slot(rehearsal=false){
 const db=await database(),key=rehearsal?'replay':'night'
 db.onversionchange=()=>db.close()
 const transact=(edit=null)=>new Promise((ok,fail)=>{
  const tx=db.transaction('runs',edit?'readwrite':'readonly'),store=tx.objectStore('runs')
  const read=store.get(key)
  let value,reason
  read.onsuccess=()=>{
   try{
    let current=read.result
    if(current&&(!Object.hasOwn(stages,current.step)||current.v!==1))throw Error('Unknown save version')
    if(current)current=restoreTape(current)
    value=edit?edit(current):current
    if(edit&&value!==current){
     value.revision=(current?.revision||0)+1
     store.put(value,key)
    }
   }catch(e){reason=e;tx.abort()}
  }
  tx.oncomplete=()=>ok(value)
  tx.onabort=()=>fail(reason||tx.error)
 })
 let state=await transact()
 let queue=Promise.resolve()
 function write(fn){
  const task=queue.then(()=>transact(prev=>{
   if(prev?.revision!==state?.revision)throw new Conflict('Another tab advanced the shift')
   return fn(prev)
  })).then(saved=>state=saved)
  queue=task
  return task
 }
 const begin=(initial=fresh())=>write(()=>({...initial,archive:{},run:crypto.randomUUID()}))
 const send=event=>write(prev=>{
  const next=transition(prev,event)
  if(next===prev)return prev
  const job=stages[next.step][0]
  if(job!==stages[prev.step][0]&&job<9&&!rehearsal){
   const {archive,record,...entry}=next
   next.archive={...archive,[job]:entry}
  }
  return next
 })
 return {get state(){return state},send,begin,latest:()=>transact(),
  url(){return scene(state)+(rehearsal?'&replay':'')+(new URLSearchParams(location.search).has('perf')?'&perf':'')},
  async replay(job){
   const practice=await slot(true)
   const entry=job===1?fresh():{...state.archive[job],record:state.record}
   await practice.begin(entry)
   location.href=practice.url()
  }}
}
