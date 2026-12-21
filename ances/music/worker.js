import duo from '../../studio/vendor/pfsynth/pfstream.wasm';
import response from '../../studio/vendor/pfsynth/bodies/g34.wav';
import song from '../web/song.wasm';
import {take} from './take.js';
import {openBand} from './perform.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const band=openBand(bytes(song),bytes(duo),bytes(response));
self.onmessage=({data})=>{
 if(data.take){
  const {wav}=take(band,data.take,percent=>self.postMessage({percent}));
  self.postMessage({wav},[wav.buffer]);
  return;
 }
 if(data.answer)band.reply=true;
 const packet=band.render(5,data);
 self.postMessage(packet,[packet.pcm.buffer]);
};
