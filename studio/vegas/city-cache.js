// Disposable acceleration only. Bump with changes to the city generator or the data.
const version='vegas-city-2026-12-29-1'
function access(value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('vegas.geometry',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('solid')
  open.onerror=open.onblocked=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('solid',value?'readwrite':'readonly')
   const store=tx.objectStore('solid')
   const request=value?store.put({...value,version},'current'):store.get('current')
   tx.oncomplete=()=>{resolve(request.result);db.close()}
   tx.onabort=()=>{reject(tx.error);db.close()}
  }
 })
}
export function cacheMesh(value){
 // Wait until the first picture. Never hold the first drive for storage.
 const store=()=>access(value).catch(()=>{})
 if(window.requestIdleCallback)requestIdleCallback(store,{timeout:4500})
 else setTimeout(store,500)
}
export async function readMesh(){
 try{
  const v=await Promise.race([access(),new Promise(resolve=>setTimeout(resolve,420))])
  if(v?.version===version&&v.index instanceof Uint32Array&&v.position?.length===v.tint?.length&&v.index.length>0&&v.info?.length===v.position.length&&v.uv?.length*3===v.position.length*2&&v.sizes?.length*3===v.lights?.length&&v.dots?.length===v.lights.length)return v
 }catch{}
}
