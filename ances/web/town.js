import {ask,household,kin,respond,greeting,exchange,goods,errands,spell,glyph,lights,count,fee} from './neighbours.js';
import {villageArt,houseArt,templeArt,tableArt} from './lamps.js';
import {listen,ring,blink} from './audio.js';
import template from './town.html';
const $=id=>document.getElementById(id);
const shortcuts=['#town','#temple'];
const tasks=['needle','comb','meal','call'];
const knockNames=['Ask for work','Ask about the comb','Ask about the eggs','Ask about the lost child'];

export function neighbourhood({state,begin,checkpoint,clearInput,change,refreshPause,hire}){
 document.body.insertAdjacentHTML('beforeend',template);
 const d=$('borough'),view=$('streetView');
 let s=household(),who=-1,pat='',timers=[],course=0;
 function silence(){
  for(const t of timers)clearTimeout(t);
  timers=[];view.classList.remove('flash');
 }
 function play(sign,i,lastBeat=''){
  silence();listen(state().audio);
  let at=0;
  for(const symbol of lastBeat+sign){
   const long=symbol==='-',ms=long?490:180;
   timers.push(setTimeout(()=>{view.classList.add('flash');blink(i,long)},at));
   timers.push(setTimeout(()=>view.classList.remove('flash'),at+ms));
   at+=ms+210;
  }
 }
 function enable(){
  if(state().mode==='title')begin();
  return state().mode!=='end';
 }
 function save(){checkpoint();wallet()}
 function wallet(){
  $('coin').textContent=Math.floor(state().bank)+' light'+(s.jar?' · '+s.jar+' jar':'');
 }
 function action(label,click,cls='',box='answers'){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.onclick=click;b.className=cls;
  $(box).append(b);return b;
 }
 function note(text){
  $('hintLine').hidden=!text;$('hintLine').textContent=text;
 }
 function say(text,reply=''){
  $('spoken').hidden=!reply;$('spoken').textContent=reply?'You · '+reply:'';
  $('quote').textContent=text;
 }
 function page(tag,name,art,color){
  who=-1;pat='';silence();wallet();note('');say('');
  d.style.setProperty('--tint',color||'#9bffec');
  $('visiting').textContent=name;$('doorplate').textContent=tag;
  $('question').value='';$('ask').hidden=true;
  for(const id of ['answers','hands','pulses','signalLine']){$(id).replaceChildren();$(id).hidden=id!=='answers'}
  view.innerHTML=art;d.scrollTop=0;
 }
 function door(i,x,y){
  const p=kin[i];
  const name=p?p.name:'Temple';
  const b=action('',()=>p?visit(i):temple(),'door','streetView');
  b.style.left=x+'%';b.style.top=y+'%';
  b.style.setProperty('--door',p?p.color:'#ffda91');
  b.setAttribute('aria-label',p?'Visit '+name:'Visit the temple');
  b.innerHTML='<span>'+name+(p&&lights(s)[i]?' ✦':'')+'</span>';
 }
 function street(){
  if(state().mode==='end'){
   page('Between tides','A light in every window',villageArt(s));
   say('Your neighbours keep the rooms and the promises you left them. Start another swim to visit.');
   action('Swim again',()=>{begin();street()},'lead');
   return;
  }
  page(count(s)+' / 4 cornerstones lit','House calls',villageArt(s));
  door(0,19,29);door(1,81,29);door(2,19,77);door(3,81,77);door(4,50,52);
  const voices=s.supper?['Orr','I left my dancing legs at your place.','Miri','Which pair? There are nine.']:
   s.needle===1?['Sedge','Tell your sister I found it.','Miri','Is it still bent?']:
   s.needle===2?['Miri','I see a bit of silver coming home.','Sedge','Tell her to hold it by the blunt end.']:
   s.call===1?['Pip','I can show you the missing beat.','Orr','A little slower this time.']:
   s.meal===2?['Pip','Forty-one full bellies. Can you hear that?','Miri','I can’t hear a thing.']:
   s.needle===3?['Miri','The net held! I saved you the first bowl.','Sedge','You can pay me by not telling anyone where I found that needle.']:
   ['Miri','Sedge, is that my needle in your foot?','Sedge','It’s a very similar needle.'];
  for(let i of [0,2]){
   const b=document.createElement('b');b.textContent=voices[i]+'  ';
   $('quote').append(b,voices[i+1],document.createElement('br'));
  }
  action('Talk to '+voices[0]+' →',()=>visit(kin.findIndex(p=>p.name===voices[0])),'lead');
  note('Tap a window to visit. '+(state().home?'Flash a greeting or ask about a neighbour.':'Calls travel into the cuts. Swim home to hand things over.'));
 }
 function jobs(){
  page('Favours · '+count(s)+' of 4','Who needs a hand?',villageArt(s));
  const done=lights(s);
  errands(s,state().farm).forEach((step,i)=>{
   const b=action((done[i]?'✦ ':'')+kin[i].name+' · '+kin[i].job,()=>visit(i),'job');
   const small=document.createElement('small');small.textContent=step;b.append(small);
  });
  note('Each favour lights a shell in the temple. All four calls bring the town to supper.');
 }
 function deal(id){
  const result=exchange(s,id,state());
  if(!result)return;
  change(result.bank);save();ring(0);
  return result.line;
 }
 function talkAction(label,id){
  action(label,()=>{
   const line=deal(id);
   if(line)chat(who,line,label);
  },'lead');
 }
 function local(label,fn,cls='lead'){
  const button=action(label,fn,cls);
  if(!state().home){button.disabled=true;note('Swim back through the windward teeth to Ancestown to do this.')}
  return button;
 }
 function visit(i){
  if(!enable())return street();
  const known=s.met&(1<<i);s.met|=1<<i;
  save();chat(i,greeting(s,i,known,state()));
 }
 function chat(i,line,reply='',lastBeat=''){
  const p=kin[i];
  page(p.home+' · '+p.role,p.name,houseArt(s,i),p.color);
  who=i;say(line,reply);play(p.sign,i,lastBeat);
  const ctx=state(),stage=s[tasks[i]];
  const back=(label,id)=>local(label,()=>{const text=deal(id);if(text)chat(i,text,label)});
  const offer=(label,id)=>action(label,()=>{chat(i,p.request,label);accept(id)},'lead');
  if(i===1&&s.needle===1)back('Pick up Miri’s needle','fetch');
  if(i===2&&s.call===1)talkAction('Teach me the lost child’s answer','learn');
  if(!stage)offer(knockNames[i],tasks[i]);
  if(i===0){
   if(s.needle===1)action('Visit Sedge for the needle →',()=>visit(1),'lead');
   if(s.needle===2)back('Return the bent needle · +8 light','mend');
   if(!s.promise)action('Ask what she wants for you',()=>{
    say('When you reach the last ring, will you go? I need to know how many beds to make up.','What do you want for me?');
    $('answers').replaceChildren();talkAction('I’ll send you a star.','sea');talkAction('I want to stay.','stay');
    action('I don’t know yet.',()=>visit(0));
   });
  }
  if(i===1){
   if(s.needle===2)action('Take it to Miri →',()=>visit(0),'lead');
   if(s.comb===1)action('Swim to find the comb →',()=>{
    close();if(state().mode==='pause')begin();
   },'lead');
   if(s.comb===2)back('Return the pearl comb · +10 light','return');
  }
  if(i===2){
   if(s.call===2)action('Flash the answer to Orr →',()=>visit(3),'lead');
   if(s.meal===1){
    if(ctx.farm.growth===1)back('Give Pip the whole ripe crop','serve');
    else action('Go to the night farm →',()=>{close();$('farmBtn').click()},'lead');
   }
   if(!ctx.paid){
    const b=local('Hire Pip · '+fee(s)+' light',()=>{hire();save();chat(i,'My brood will eat tonight. Face me when we swim. I’ll wait for you at every turn.','Will you guide me?')},'');
    if(ctx.bank<fee(s)){b.disabled=true;note('You need '+fee(s)+' light to hire Pip.')}
   }
  }
  if(i===3){
   if(s.call===1)action('Ask Pip for the answer →',()=>visit(2),'lead');
   if(s.call===2)action('Send the three beats →',()=>signals(i),'lead');
   if(s.call===3)action('Visit the Cornerstones →',()=>temple(),'lead');
  }
  action(p.topic,()=>chat(i,p.story,p.topic));
  action('Flash a message',()=>signals(i));
  $('ask').hidden=false;
 }
 function accept(id){
  $('answers').replaceChildren();talkAction('I’ll help.',id);
  action('Another time',()=>chat(who,'Then stay a moment. You can always ask again.'));
 }
 $('ask').onsubmit=e=>{
  e.preventDefault();
  const q=$('question').value.trim();
  if(who<0||!q)return;
  $('question').blur();
  const reply=ask(s,who,q,state());
  chat(who,reply,q);
  if(reply===kin[who].request)accept(tasks[who]);
 };
 function signals(i){
  const p=kin[i],relay=i===3&&s.call===2;
  page('Light speech · '+p.name,relay?'The missing beat':'Speak in flashes',houseArt(s,i),p.color);
  who=i;
  say(relay?'Orr cups his eyes. “Show me what Pip taught you.”':'“'+p.meaning+'.” That’s my knock. Can you flash it back?');
  const word=relay?kin[2]:p;
  $('signalLine').hidden=$('pulses').hidden=false;
  function display(){
   $('signalLine').textContent=spell(word.sign)+'   /   '+glyph(pat).padEnd(3,'_');
  }
  function enter(symbol){
   if(pat.length===3)return;
   pat+=symbol;display();
   if(pat.length===3){
    let text=respond(s,i,pat);
    if(text==='relay')text=deal('relay');
    else save();
    chat(i,text,glyph(pat),symbol);
   }else play(symbol,i);
  }
  play(word.sign,i);
  display();action('● Short',()=>enter('.'),'','pulses');
  action('━ Long',()=>enter('-'),'','pulses');
  action('Reset',()=>{silence();pat='';display()},'','pulses');
  action('Hear it again',()=>play(word.sign,i));
  action('Back to '+p.name,()=>visit(i));
  note('Tap three beats. '+word.name+'’s signal means “'+word.meaning+'”.');
 }
 function room(line=''){
  page('Grandmother’s jaw · Behind her good eye','Your room',houseArt(s,0),kin[0].color);
  const names=goods.filter((g,i)=>s.goods&(1<<i)).map(g=>g.name.toLowerCase());
  say(line||'Miri warms the window with her belly. '+(names.length?'We’ve fitted the place with '+names.join(', ')+'.':'We have an empty hook, two bowls and as much ceiling as we can reach.'));
  if(s.jar){
   const b=local('Collect '+s.jar+' light from the jar',()=>room(deal('jar')));
   if(state().bank>99)b.disabled=true;
  }
  if(s.supper)local('Sit down to supper →',()=>table());
  action('Talk to Miri',()=>visit(0));action('Furnish the room',()=>market());
  if(state().home)note('The room, the jar and your neighbours’ promises stay in the family between swims.');
 }
 function market(line=''){
  page('Sedge · The spool house','The window stall',houseArt(s,0),kin[1].color);
  say(line||'“I can fit it while the baby sleeps. Show me where to hang it.”');
  goods.forEach((g,i)=>{
   const owned=s.goods&(1<<i),canPay=state().bank>=g.cost;
   const b=local(g.name+(owned?' · fitted':' · '+g.cost+' light'),()=>market(deal('buy'+i)),'job');
   if(owned||!canPay)b.disabled=true;
  });
  if(state().home)note('Fittings appear in your shared room. Earn light from favours or press oil at the farm.');
 }
 function temple(i=0){
  if(!enable())return street();
  const p=kin[i],lit=lights(s)[i];
  page('Temple of the Cornerstones · '+count(s)+'/4',p.ancestor,templeArt(s,i),p.color);
  say(p.prayer);
  $('hands').hidden=false;
  kin.forEach((k,j)=>{
   const b=action((lights(s)[j]?'✦ ':'')+k.ancestor,()=>temple(j),'','hands');
   b.setAttribute('aria-pressed',String(i===j));
  });
  if(s.supper)local('Call everyone to supper →',()=>table());
  else if(count(s)===4)local('Sound the four calls · Gather for supper',()=>{if(deal('supper'))table()});
  else action('Visit '+p.name+' →',()=>visit(i),'lead');
  action('Listen · '+p.meaning,()=>{
   play(p.sign,i);
   note(p.name+'’s call is '+spell(p.sign)+'. “'+p.meaning+'.”');
  });
  if(state().home||count(s)<4)note((lit?'A lamp burns here for '+p.name+'’s household. ':'Help '+p.name+' to light this shell. ')+(s.supper?'The family table is open.':'Light all four to bring the town to your table.'));
 }
 function table(){
  const courses=[
   ['“There’s a place for everyone,” Miri says. Sedge looks at the empty bowls. “And those?” “The four who keep the floor up.”','Pass the bowl'],
   ['Pip counts out forty-one green crumbs. Orr slips a forty-second into her hand. “I can count,” he says. “That one’s yours.”','Ask for a dance'],
   ['Orr does the dance Toll loved. Halfway through, the whole room tilts. For once, when the whale turns, nobody stops singing.','Sing the four names'],
   ['Nel, Brin, Ila, Toll. Each window takes a verse. We stay awake long after the last light goes out, listening to the spoons.','Another helping']
  ];
  page('Grandmother’s jaw · All four calls','A place at the table',tableArt(s));
  say(courses[course][0]);play(kin[course].sign,course);
  action(courses[course][1],()=>{course=(course+1)%courses.length;table()},'lead');
  action('Home',()=>room());note('From now on the neighbours pack eight extra light for each new swim.');
 }
 function route(fn){if(enable())fn();else street()}
 $('homes').onclick=street;$('requests').onclick=()=>route(jobs);
 $('hearth').onclick=()=>route(room);$('shop').onclick=()=>route(market);
 $('worship').onclick=()=>route(temple);
 function open(i){
  if(!d.open){
   for(const id of ['book','atlas','farm'])if($(id).open)$(id).dispatchEvent(new Event('cancel',{cancelable:true}));
   for(const id of ['book','atlas'])if($(id).open)$(id).close();
   clearInput();d.showModal();
  }
  if(i==='temple')temple();else if(Number.isInteger(i))visit(i);else street();
 }
 function close(){
  if(!d.open)return;
  silence();d.close();$('question').value='';say('');clearInput();
  if(shortcuts.includes(location.hash))history.replaceState(null,'',location.pathname+location.search);
  if(state().mode==='pause')refreshPause();
  listen(state().audio&&state().mode==='play');
 }
 function link(){
  if(shortcuts.includes(location.hash))open(location.hash==='#temple'?'temple':null);
  else if(d.open)close();
 }
 addEventListener('hashchange',link);
 $('townBtn').onclick=$('townHud').onclick=()=>open();
 $('shut').onclick=close;d.oncancel=e=>{e.preventDefault();close()};
 d.onkeydown=e=>{
  if(e.code==='KeyC'&&e.target!==$('question')&&!e.repeat){e.stopPropagation();close()}
 };
 return {get data(){return s},restore:v=>{s=v||household();course=0},link,open};
}
