import {stations,marks} from './navigation.js';
import {OUTLET} from './tract.js';
import {decodeHouse} from './neighbours.js';
import {decodeField} from './crop.js';
// Same lexicon and codec as Hoop, with an independent, non-seed record key.
import {loadOwnSave, putSave, SAVE_NSID} from '../../hoop/story/atproto.js';
export const WORLD='ancestown-v1', KEY='ances:swim:v1';
export {SAVE_NSID};
const range=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const integer=(v,a,b)=>Number.isInteger(v)&&range(v,a,b);
const triple=(v,max)=>Array.isArray(v)&&v.length===3&&v.every(x=>range(x,-max,max));
const indices=(v,n)=>Array.isArray(v)&&v.length<=n&&new Set(v).size===v.length&&v.every(x=>integer(x,0,n-1));

// Treat both storage and a public repo as untrusted. Reconstruct the shape
// explicitly so a foreign record can't attach extra data to the next upload.
export function decode(v,clearance){
 if(!v||v.version!==1||!integer(v.saved,1,8640000000000000)||
    !triple(v.pos,102)||v.pos[0]>OUTLET+.01||v.pos[2]<-99||v.pos[2]>18||!(clearance(...v.pos)>.1)||
    !triple(v.vel,40)||!range(v.sim,0,1e7)||!range(v.yaw,-1e7,1e7)||!range(v.pitch,-1.58,1.58)||
    !range(v.light,0,100)||!integer(v.debt,0,36)||!range(v.cooldown,0,1)||
    typeof v.paid!=='boolean'||typeof v.follow!=='boolean'||!indices(v.eaten,12)||
    !indices(v.lamps,4)||!indices(v.visited,stations.length)||!integer(v.target,-1,marks.length-1)||
    ![null,'alone','signal','keeper'].includes(v.ending)||!integer(v.record,0,7)||(v.ending==='keeper'&&v.farm?.broods!==3)||
    !Array.isArray(v.flags)||v.flags.length>64||!v.flags.every(k=>typeof k==='string'&&k.length<64))
  throw Error('Unrecognized swim');
 const {version,saved,pos,vel,sim,yaw,pitch,light,debt,cooldown,paid,follow,eaten,lamps,visited,target,ending,record,flags}=v;
 return {version,saved,pos,vel,sim,yaw,pitch,light,debt,cooldown,paid,follow,eaten,lamps,visited,target,ending,record,flags,
  ...(v.house===undefined?{}:{house:decodeHouse(v.house)}),
  ...(v.farm===undefined?{}:{farm:decodeField(v.farm)})};
}

// AuthClient.request lets us keep the CID for compare-and-swap. The standard
// convenience getRecord treats every 400 as absence, including invalid reads.
export async function readSwim(auth,repo,clearance){
 let cid=null;
 const data=await loadOwnSave({async getRecord(collection,rkey){
  const res=await auth.request('/pds/repo/getRecord?'+new URLSearchParams({repo,collection,rkey}));
  const rec=await res.json();
  if([400,404].includes(res.status)&&rec?.error==='RecordNotFound')return null;
  if(!res.ok||!rec?.cid||rec.value?.world!==WORLD||rec.value.$type!==SAVE_NSID)
    throw Error('Cannot open this record');
  cid=rec.cid;
  return rec;
 }}, WORLD);
 return {cid,swim:cid?decode(data,clearance):null};
}
export function publishSwim(auth,repo,cid,swim){
 return putSave({async putRecord(collection,rkey,record){
  const res=await auth.request('/pds/repo/putRecord',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({repo,collection,rkey,record,swapRecord:cid})
  });
  const reply=await res.json();
  if(!res.ok||!reply?.cid)throw Error('Cannot update this record');
  return {cid:reply.cid,swim};
 }}, WORLD,swim);
}
