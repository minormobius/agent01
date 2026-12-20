import {reap} from './crop.js';

// Indices are permanent. Each neighbour keeps one founder's call.
export const kin=[
 {name:'Miri',role:'Your sister',home:'Grandmother’s jaw',color:'#b8ff9a',sign:'..-',meaning:'Come in',ancestor:'Nel',
  prayer:'Nel died with a stranger sheltering under each arm. When we found her we cut two doors, one for each family.',
  job:'The bent needle',request:'My net has a hole the size of a baby. Sedge borrowed my bent needle. Will you fetch it before the next catch?',
  hello:'Quick, come in. You’re letting the dark out. I’ve left the good side of the jaw for you.',
  topic:'How’s Grandmother?',story:'She has a loose tooth. It knocks in the wind. When we were little I used to pretend that was her saying goodnight.'},
 {name:'Sedge',role:'Net mender',home:'The spool house',color:'#ffb75c',sign:'-..',meaning:'Hold fast',ancestor:'Brin',
  prayer:'Brin wedged his tail in the cleft. By morning the whale had grown around it. We still tie the first rope there.',
  job:'A comb of pearl',request:'The wind took my violet comb. It’s caught just beyond the arch, in the windward teeth. Bring it back and I’ll pay you ten light.',
  hello:'Mind the thread. If you snag that loop, the north end of town comes down.',
  topic:'Who taught you to sew?',story:'My father. I learnt his knots by taking him apart. He was the whole south bridge, once.'},
 {name:'Pip',role:'Pilot',home:'The blue cradle',color:'#76f4fa',sign:'.-.',meaning:'I am here',ancestor:'Ila',
  prayer:'Ila flashed once, long, then once again. Through the wall the lost answered her. Her lamp is dark now. We take turns.',
  job:'Forty-one mouths',request:'All forty-one eggs went clear this morning. I can see their eyes. Bring me one ripe bed of algae and I’ll take your family through the cuts for half my fee.',
  hello:'Hush. You can hear them turning inside the eggs. Like fat hitting a hot tooth.',
  topic:'What’s the sea like?',story:'Nobody has ever brought a cup of it back. But there’s a place by the last ring where you can taste the salt on your own feet.'},
 {name:'Orr',role:'Keeper of names',home:'The listening loft',color:'#ff9dc8',sign:'--.',meaning:'Remember',ancestor:'Toll',
  prayer:'Toll washed the other three and laid himself across them. They say before he let go he asked us to remember that he liked to dance.',
  job:'The missing beat',request:'I’ve forgotten the answer to a lost child’s call. Pip teaches it to her hatchlings. Learn it from her, then flash it to me.',
  hello:'Put an antenna to the floor. You’ll feel four different heartbeats. I know, I know. They’re supposed to be dead.',
  topic:'Who are the Cornerstones?',story:'The first four to hold the cleft. You can pray to them if you like. I take them the news. It must get dull down there.'}
];
export const goods=[
 {name:'Amber chimes',cost:6,line:'The teeth are so small they ring when your sister laughs.'},
 {name:'Algae curtains',cost:10,line:'Miri pulls the green across your window and tries to guess how many fingers you’re holding up.'},
 {name:'A double hammock',cost:14,line:'I left room for two. You never know who’ll wash in with the tide.'}
];
export const spell=sign=>[...sign].map(x=>x==='.'?'short':'long').join(' · ');
export const glyph=sign=>[...sign].map(x=>x==='.'?'●':'━').join(' ');
export function household(){
 return {met:0,answered:0,promise:0,needle:0,comb:0,meal:0,call:0,goods:0,jar:0,supper:false};
}
export function lights(s){return [s.needle===3,s.comb===3,s.meal===2,s.call===3]}
export const count=s=>lights(s).filter(Boolean).length;
export const fee=s=>s.meal===2?12:24;
export const startingLight=s=>s.supper?80:72;
export function decodeHouse(s){
 const clean=household();
 if(!s||typeof s.supper!=='boolean')throw Error('Missing household');
 for(const [key,max] of Object.entries({met:15,answered:15,promise:2,needle:3,comb:3,meal:2,call:3,goods:7,jar:36})){
  if(!Number.isInteger(s[key])||s[key]<0||s[key]>max)throw Error('Invalid household');
  clean[key]=s[key];
 }
 if(s.supper&&count(clean)!==4)throw Error('Unfinished rite');
 clean.supper=s.supper;
 return clean;
}
export function errands(s,farm){
 return [
 ['Ask Miri about her net.','Ask Sedge for Miri’s needle.','Take the bent needle home to Miri.','Miri has mended the nursery net.'][s.needle],
 ['Ask Sedge what the wind took.','Swim through the arch to the violet comb.','Bring Sedge the pearl comb.','Sedge has his comb back.'][s.comb],
 ['Ask Pip about her eggs.',farm.growth===1?'Bring the ripe crop to Pip.':'Grow a crop on the night farm. Leave it uncut.','Pip’s family rate is 12 light.'][s.meal],
 ['Ask Orr about lost children.','Learn the lost child’s answer from Pip.','Flash Pip’s answer to Orr.','Orr remembers the missing beat.'][s.call]
 ];
}
export function greeting(s,i,wasHere,ctx){
 if(i===1&&s.needle===1)return 'I know that look. She wants her needle. I was going to take it back myself, honest.';
 if(i===2&&s.call===1)return 'Orr sent you? Easy now. Fold your legs. The little ones get distracted if you kick.';
 if(i===0&&s.needle===2)return 'There it is! I know that bend. I made it trying to get a stitch through Grandmother.';
 if(i===1&&s.comb===2)return 'My comb! Let me see if all the teeth are there.';
 if(i===2&&s.meal===1&&ctx.farm.growth===1)return 'I can smell green on you. Are you bringing that over here?';
 if(!wasHere)return kin[i].hello;
 if(i===0&&ctx.called)return 'I saw your star go by. I flashed “come in” until the whole field was answering me.';
 if(i===0&&ctx.debt)return 'The clerk was here again. I told her we’re still using your shell.';
 if(i===0&&ctx.farm.broods===3)return 'Dawn slept with the lamps last night. I told the carpenter to keep his measuring string to himself.';
 if(i===0&&s.promise)return s.promise===1?'You promised a star. I’ve told the little ones which way to look.':'I’ve put another hook in the ceiling. You said you’d stay.';
 if(i===2&&ctx.found)return 'I saw a miner’s light come on in the wall. You did that, didn’t you?';
 if(s.supper)return ['You left a bowl here last night. It’s still warm.','Your table needs another plank. I’ll see what the tide brings in.','The little ones are asking when we can come for supper again.','The stones are still humming our tune.'][i];
 if(lights(s)[i])return ['You should have seen the catch. The new stitch held.','My net’s as straight as a rib again. Come look at the things I made.','I set a bowl aside for you. Half fare, for as long as there’s a roof over us.','I remembered it this morning, before I opened my eyes. Short, long, short.'][i];
 if(s.answered&(1<<i))return 'There’s that familiar flash. '+kin[i].hello;
 return ['There’s a place beside me. How long can you stay?','Back already? Here, hold the other end.','Listen. Forty-one little taps now.','Ah, my favourite pair of listening ears.'][i];
}

// Public saves contain small facts, never conversation text.
export function ask(s,i,q,ctx){
 const t=q.toLowerCase(),p=kin[i];
 if(/\b(help|work|needs?|favou?rs?|errands?|quests?|jobs?)\b/.test(t)||[/needle|net\b/,/comb/,/forty.one|41/,/lost child/][i].test(t)){
  const n=[s.needle,s.comb,s.meal,s.call][i];
  return [
   [p.request,'Sedge still has my needle. Try the spool house.','That’s it. Give it here before you prick yourself.','Your stitch is holding. I can sleep tonight.'],
   [p.request,'Try just past the first arch. Look for the violet teeth.','Have you got my comb there?','You brought it back. You’ve done enough. Sit down.'],
   [p.request,ctx.farm.growth===1?'That smells ripe. May I have the whole bed?':'Grow a bed on the night farm. Leave it uncut for me.','You fed them. You’ll always have the family fare.'],
   [p.request,'Ask Pip what to flash for a lost child.','Show me those three beats.','I am here. We were up all night practising.']
  ][i][n];
 }
 const other=kin.findIndex(k=>new RegExp('\\b'+k.name+'\\b','i').test(q));
 if(other!==-1&&other!==i)return [
  ['',s.needle===3?'Sedge left a little heart on the point of my needle. Do you suppose he meant it?':'I’d trust Sedge with my shell. Never again with my needle.','Pip was the first of us to swim past the teeth. She was chasing a spoon.','Orr knows our mother’s name. I sometimes go over just to hear it.'],
  ['Your sister can mend a net in her sleep. It’s waking up inside it that gives her trouble.','','Pip buys a new thread every crossing. She leaves one end tied to the cradle.','I have to let out Orr’s collar every time there’s another funeral. He wears all the names.'],
  ['Miri counts the eggs when I’m away. Every time she gets to forty, my heart stops.','Sedge taught me to mark a crossing in knots. I untie them on the way back.','',s.call===3?'Orr remembers! I heard him answering the children.':'Orr used to stand in the dark and call us home. We’ll have to do that for him soon.'],
  ['Miri asked me to keep one line blank in the book. I think it’s yours.','Sedge still stitches his father’s knots. I can read his whole family by touch.','I’ve saved forty-one lines in the book for Pip. She thinks she’ll be able to tell them apart.','']
 ][i][other];
 if(/who are you|your name|introduce/.test(t))return ['Miri. Your sister. I suppose I look different since the moult.','Sedge. I keep this place sewn to itself.','Pip. I take people to the edge of the world, then I come home for breakfast.','Orr. I remember everyone the whale has swallowed. Nearly everyone.'][i];
 if(/(flash|signal|call|blink|light language)/.test(t))return 'My call means “'+p.meaning+'”. It goes '+spell(p.sign)+'. Try it on the lamps.';
 if(/(temple|cornerstone|founder|pray|god)/.test(t))return p.ancestor+' is ours to remember. '+p.prayer;
 if(/(home|live|house|sleep)/.test(t))return ['We share the room behind the good eye. When I can’t sleep I count the flashes in your belly.','The spool house is half a tail. If I ever stop winding thread it’ll uncurl.','I sleep in the cradle with the eggs. It’s easier to count them from inside.','I sleep on the floor of the loft. When someone visits the temple I feel their feet.'][i];
 if(/(\beat|food|hungry|farm|alga|green|egg|brood)/.test(t))return ['The algae lean toward me when I walk by. I think they know we’re related.','You can strain a whole meal through the comb if you don’t mind a little shell.','I could feed all my children on a single cutting. They’re very small.','Before anyone eats, I put four crumbs beneath the floor. Every morning they’re gone.'][i];
 if(/(sea|leave|vent|outside|escape|stay|salt)/.test(t))return ['If you go, send a light. If you stay, help me with the washing.','Everyone thinks ropes are for keeping you here. You should see how much line I let out.',kin[2].story,'What would you tie a house to, out there?'][i];
 if(/(how are|how do you feel|happy|afraid|scared|worr|sad|lonely|miss|love)/.test(t))return ['I’m frightened I’ll forget her voice before the lights go out. Sit here a little.','Terrified of needles. Don’t tell Miri.','Not lonely exactly. I’d like to talk to someone who’s hatched.','I miss being nobody’s elder.'][i];
 if(/(grand|dead|die|mother|father|ancest|lamp|life|death|family)/.test(t))return [kin[0].story,kin[1].story,'The mothers in the nursery all shine different colours. Even the dead ones.',kin[3].story][i];
 if(/(price|buy|sell|trade|oil|light|debt|rent|fee|fare)/.test(t))return ['I signed for your debt. There’s always room for you here, even if we lose the roof.','Chimes for six, curtains for ten, a hammock for fourteen. I do the fitting myself.','My fee is '+fee(s)+' light. That pays for food while I’m away.','Nobody pays to pray. There’s enough of that at the door of every house.'][i];
 if(/(hello|^hi\b|hey|greetings|thank|friend)/.test(t))return ['Come here, let me straighten that feeler.','Come sit. I could use a third hand.','Good to see a face I know.','I thought I heard you coming.'][i];
 if(/(who|name|yourself|story|tell me|why)/.test(t))return p.story;
 return ['I lost that in the wind. Ask about home, the farm or Grandmother.','Slower, please. I know about trade, family and the sea.','A bubble took the middle of that. Did you ask about eggs, salt or my fee?','My eyes aren’t what they were. Ask about the temple, my home or the dead.'][i];
}
export function respond(s,i,sign){
 const p=kin[i];
 if(i===3&&s.call===2)return sign===kin[2].sign?'relay':'I’m trying to remember Pip’s call. Wasn’t it short, long, short? Show me again.';
 if(sign===p.sign){
  s.answered|=1<<i;
  return ['You learnt our knock. You can always find this window in the dark.','Aye, hold fast. Here, take the other end.','I am here too. Now all forty-one are copying you.','You remembered. That’s what the stones ask of us.'][i];
 }
 const other=kin.find(person=>person.sign===sign);
 return other?'That’s '+other.name+'’s call. Mine goes '+spell(p.sign)+'.':'I don’t know that one yet. Try '+spell(p.sign)+'.';
}
export function pickComb(s){
 if(s.comb!==1)return false;
 s.comb=2;return true;
}
// A handover changes the household and wallet together. Full pouches leave
// any unclaimed wages in the household jar, so no reward disappears.
export function exchange(s,action,ctx){
 let bank=ctx.bank,line='';
 const {home,farm,paid}=ctx;
 const pay=n=>{const amount=Math.min(n,Math.floor(100-bank));bank+=amount;s.jar+=n-amount};
 switch(action){
  case 'needle':if(s.needle!==0)return;s.needle=1;line='He lives across the bridge in the spool house. Tell him it’s the one with the bend in it.';break;
  case 'fetch':if(!home||s.needle!==1)return;s.needle=2;line='Take it. Say I sharpened the point. Don’t mention I had to pick it out of my own foot.';break;
  case 'mend':if(!home||s.needle!==2)return;s.needle=3;pay(8);line='Eight light from the net fund. Look, he’s put a little heart on the point. Nel’s lamp is lit.';break;
  case 'comb':if(s.comb!==0)return;s.comb=1;line='Look for violet teeth just past the arch. Swim up to them, then turn around and bring them to me.';break;
  case 'return':if(!home||s.comb!==2)return;s.comb=3;pay(10);line='Ten light, as promised. I’ll hang the first length of thread from Brin’s stone.';break;
  case 'meal':if(s.meal!==0)return;s.meal=1;line='Leave the bed uncut. Bring it to me when it turns gold. I’ll do the pressing.';break;
  case 'serve':
   if(!home||s.meal!==1||reap(farm,'meal',bank)===null)return;
   s.meal=2;if(paid)pay(12);
   line='Forty-one full bellies. Keep the family fare, twelve light, for every crossing.'+(paid?' Here’s twelve back for this one.':'');break;
  case 'call':if(s.call!==0)return;s.call=1;line='Ask Pip to teach you. There was a long beat, I’m certain of it.';break;
  case 'learn':if(s.call!==1)return;s.call=2;line='Short, long, short. It means “I am here.” Now flash it to Orr.';break;
  case 'relay':if(s.call!==2)return;s.call=3;pay(6);line='I am here. My mother’s last words. Six light for the messenger. Come see the stones.';break;
  case 'sea':case 'stay':if(s.promise)return;s.promise=action==='sea'?1:2;line=s.promise===1?'One long flash. I’ll keep the window clear.':'Good. I hate sleeping in the jaw alone.';break;
  case 'jar':if(!home||!s.jar||bank>=100)return;{const n=Math.min(s.jar,Math.floor(100-bank));if(!n)return;s.jar-=n;bank+=n;line='You take '+n+' light from the jar.'}break;
  case 'supper':if(!home||s.supper||count(s)!==4)return;s.supper=true;line='All four windows answer.';break;
  default:{
   const j=['buy0','buy1','buy2'].indexOf(action);
   if(j<0||!home||s.goods&(1<<j)||bank<goods[j].cost)return;
   bank-=goods[j].cost;s.goods|=1<<j;line=goods[j].line;
  }
 }
 return {bank,line};
}
