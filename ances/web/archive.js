import {count} from './neighbours.js';
import {AuthClient} from '../../packages/oauth-client/auth.js';
import {KEY,SAVE_NSID,decode,readSwim,publishSwim} from './saves.mjs';
import {location as place} from './navigation.js';
const $=id=>document.getElementById(id);
function describe(v){
 if(!v)return 'No swim yet';
 const loc=v.ending?(v.ending==='keeper'?'The long day':v.ending==='alone'?'The open sea':'The first star'):place({x:v.pos[0],z:v.pos[2]});
 return loc+' · '+Math.floor(v.light)+' light · '+v.lamps.length+'/4 lamps · '+(v.farm?v.farm.broods+'/3 broods · ':'')+(v.house?count(v.house)+'/4 favours · ':'')+new Date(v.saved).toLocaleString();
}
export function archive(clearance,restore,restart){
 let local=null,raw=null,issue='',stale=false;
 try{
  raw=localStorage.getItem(KEY);
  if(raw)local=decode(JSON.parse(raw),clearance);
 }catch{issue=raw?'Unreadable save. Start a new swim to replace it.':'Device storage unavailable.'}
 function write(next,force=false){
  local=next;
  try{
   // Don't let an older background tab clobber a later swim.
   if(!force&&localStorage.getItem(KEY)!==raw){
    stale=true;issue='Another tab saved. Reload to use its swim.';return;
   }
   const value=JSON.stringify(next);
   localStorage.setItem(KEY,value);
   raw=value;issue='';stale=false;
  }catch{issue='Storage unavailable. This swim is in memory only.'}
 }
 function device(){
  $('device').textContent=describe(local);
  $('storage').textContent=issue||'This browser saves every five seconds and when you pause.';
  $('fresh').hidden=!local&&!raw;
 }
 const auth=new AuthClient();
 let user=null,remote=null,busy=false;
 const callback=location.href.includes('__auth_session=');
 // Consume an OAuth redirect immediately. Otherwise even session discovery
 // waits for the player to open Saves. No automatic repo writes.
 let session=callback?auth.init():null;
 const back=location.origin+location.pathname+'#saves';
 const status=msg=>$('syncNote').textContent=msg;
 function show(){
  device();
  $('account').textContent=user?'@'+user.handle:'AT Protocol';
  $('loginForm').hidden=!!user||busy;
  $('upload').hidden=!user||!remote||!local;
  $('upload').textContent=auth.hasScope(SAVE_NSID)?'Publish device save':'Authorize saves';
  $('download').hidden=!remote?.swim;
  $('cloud').textContent=remote?describe(remote.swim):'';
  $('cloudRefresh').hidden=busy;
  for(const id of ['fresh','upload','download','connect','again'])$(id).disabled=busy;
  $('again').hidden=!user;
 }
 async function run(message,work){
  if(busy)return;
  busy=true;status(message);show();
  try{await work()}catch{
   remote=null;
   status('Could not sync. Check your connection and sign-in, then refresh. Your device copy is unchanged.');
  }finally{busy=false;show()}
 }
 function refresh(){
  if(busy){device();return}
  remote=null;
  return run('Checking your account…',async()=>{
   user=await (session||auth.init());session=null;
   if(user?.did)remote=await readSwim(auth,user.did,clearance);
   status(user?'':'Use the same handle you play Hoop with.');
  });
 }
 $('cloudRefresh').onclick=refresh;
 $('loginForm').onsubmit=e=>{
  e.preventDefault();
  run('Opening sign-in…',()=>auth.login($('handle').value.trim(),{scope:'atproto repo:'+SAVE_NSID,returnTo:back}));
 };
 $('again').onclick=()=>{user=remote=null;status('Enter a handle to sign in.');show()};
 $('upload').onclick=()=>run('Checking permission…',async()=>{
  if(!await auth.ensureScope(SAVE_NSID,{returnTo:back}))return;
  if(!confirm('Publish this device’s swim to @'+user.handle+'’s public AT Protocol repo?'+(remote.cid?' This replaces the online swim.':''))){status('');return}
  status('Publishing…');
  remote=await publishSwim(auth,user.did,remote.cid,local);
  status('Published to @'+user.handle+'.');
 });
 $('download').onclick=()=>{
  if((local||raw)&&!confirm('Replace the swim on this device with the one from @'+user.handle+'?'))return;
  write(remote.swim,true);restore(local);
 };
 $('fresh').onclick=()=>{
  if(!confirm('Start a new swim? Your household and farm will carry over. Your online save will stay as it is.'))return;
  if(stale){try{raw=localStorage.getItem(KEY)}catch{}}
  restart();
 };
 return {get local(){return local},get issue(){return issue},write,refresh};
}
