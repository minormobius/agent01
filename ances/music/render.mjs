// Render exactly the same performances as the game, offline. No Web Audio,
// MIDI driver or running game is required. Print the peak and RMS for QA.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {take} from './take.js';
import {openBand,mix} from './perform.js';

export function instrument(){
 const read=file=>readFileSync(new URL(file,import.meta.url));
 return openBand(read('../web/song.wasm'),read('../../studio/vendor/pfsynth/pfstream.wasm'),read('../../studio/vendor/pfsynth/bodies/g34.wav'));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [file='other-bank.wav',scene='suite',num='16',solo='all']=process.argv.slice(2);
 const bars=Number(num);
 if(!['suite','0','1','2'].includes(scene)||!['all','piano','guitar','whale'].includes(solo)||!Number.isInteger(bars)||bars<1||bars>96)
  throw Error('Usage: npm run soundtrack -- out.wav [suite|0|1|2] [bars 1..96] [all|piano|guitar|whale]');
 const levels=solo==='all'?mix:{piano:0,guitar:0,whale:0,[solo]:mix[solo]};
 const {wav,peak,rms,seconds}=take(instrument(),{scene,bars,levels});
 writeFileSync(file,wav);
 console.log(file,seconds.toFixed(1)+' s, peak '+peak.toFixed(3)+', RMS '+rms.toFixed(4));
}
