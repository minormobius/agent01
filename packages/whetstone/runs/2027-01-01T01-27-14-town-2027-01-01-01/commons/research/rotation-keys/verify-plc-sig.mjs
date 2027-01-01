import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
const log = JSON.parse(readFileSync(process.argv[2], 'utf8'));
function head(major, n){ if(n<24) return [major<<5|n]; if(n<256) return [major<<5|24,n]; if(n<65536) return [major<<5|25,n>>8,n&255]; return [major<<5|26,(n>>>24)&255,(n>>16)&255,(n>>8)&255,n&255]; }
function enc(v){
  if(v===null) return [0xf6];
  if(typeof v==='string'){ const b=[...Buffer.from(v,'utf8')]; return [...head(3,b.length),...b]; }
  if(Array.isArray(v)) return [...head(4,v.length),...v.flatMap(enc)];
  const ks=Object.keys(v).sort((a,b)=>{const A=Buffer.from(a),B=Buffer.from(b);return A.length-B.length||Buffer.compare(A,B);});
  return [...head(5,ks.length),...ks.flatMap(k=>[...enc(k),...enc(v[k])])];
}
const B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58(s){ let n=0n; for(const c of s) n=n*58n+BigInt(B58.indexOf(c)); let h=n.toString(16); if(h.length%2) h='0'+h; return Buffer.from(h,'hex'); }
const P=2n**256n-2n**32n-977n;
function pw(b,e){let r=1n;b%=P;while(e){if(e&1n)r=r*b%P;b=b*b%P;e>>=1n;}return r;}
function keyOf(didkey){ const raw=b58(didkey.slice('did:key:z'.length)); if(raw[0]!==0xe7||raw[1]!==0x01) throw 'not k256'; const c=raw.subarray(2);
  const x=BigInt('0x'+c.subarray(1).toString('hex')); let y=pw((x**3n+7n)%P,(P+1n)/4n); if((y&1n)!==BigInt(c[0]&1)) y=P-y;
  const b64=n=>Buffer.from(n.toString(16).padStart(64,'0'),'hex').toString('base64url');
  return crypto.createPublicKey({key:{kty:'EC',crv:'secp256k1',x:b64(x),y:b64(y)},format:'jwk'}); }
const b32=b=>{const a='abcdefghijklmnopqrstuvwxyz234567';let bits='';for(const x of b)bits+=x.toString(2).padStart(8,'0');let o='';for(let i=0;i<bits.length;i+=5)o+=a[parseInt(bits.slice(i,i+5).padEnd(5,'0'),2)];return 'b'+o;};
let prevKeys=null;
for(const e of log){ const op=e.operation; const {sig,...uns}=op;
  const cid=b32(Buffer.concat([Buffer.from([1,0x71,0x12,0x20]),crypto.createHash('sha256').update(Buffer.from(enc(op))).digest()]));
  console.log(e.createdAt,'cid match:',cid===e.cid);
  const keys=prevKeys??op.rotationKeys; const s=Buffer.from(sig,'base64url');
  for(const k of keys) console.log('  ',k.slice(0,20),crypto.verify('sha256',Buffer.from(enc(uns)),{key:keyOf(k),dsaEncoding:'ieee-p1363'},s));
  prevKeys=op.rotationKeys; }
