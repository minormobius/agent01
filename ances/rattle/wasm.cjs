// A deliberately small WebAssembly backend for Rattle's normalized MIR.
// Only straight-line f32 arithmetic, comparisons, branches and direct calls.
// No memory, aliases, generic arguments or imports. Fail on new instructions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

function u32(n){
 assert(Number.isSafeInteger(n)&&n>=0&&n<=0xffffffff);
 return n<128 ? [n] : [128|(n&127),...u32(n>>>7)];
}
function vector(xs){return [...u32(xs.length),...xs.flat()]}
function sized(bytes){return [...u32(bytes.length),...bytes]}
function section(n,xs){return [n,...sized(vector(xs))]}
const i32=0x7f,f32=0x7d;
function floatBits(x){
 const b=Buffer.alloc(4);
 b.writeUInt32LE(Number(x));
 return [0x43,...b];
}

function compile(functions){
 const indices=new Map(functions.map(({id},i)=>[id,i]));
 assert.equal(indices.size,functions.length);
 const types=[],exports=[],bodies=[];
 for(const [index,fn] of functions.entries()){
  const name=Array.from(Buffer.from(fn.name));
  types.push([0x60,...vector(fn.args),1,fn.result]);
  exports.push([...sized(name),0,...u32(index)]);
  const slots=[...fn.args,...fn.locals];
  const code=body(fn.body,indices,slots,[]);
  const locals=vector(slots.slice(fn.args.length).map(type=>[1,type]));
  // No implicit return. If control reaches the end, the target must trap.
  bodies.push(sized([...locals,...code,0x00,0x0b]));
 }
 const module=Buffer.from([0,97,115,109,1,0,0,0,
  ...section(1,types),...section(3,functions.map((_,i)=>u32(i))),
  ...section(7,exports),...section(10,bodies)]);
 assert(WebAssembly.validate(module));
 return module;
}

const arithmetic={add:0x92,sub:0x93,mul:0x94,div:0x95};
const comparisons={eq:0x5b,ne:0x5c,lt:0x5d,gt:0x5e,le:0x5f,ge:0x60};
function scalar(ty){
 if(ty==='bool'||ty==='unit')return i32;
 assert.deepEqual(ty,['float','binary32']);
 return f32;
}
function value(v){
 const [op,x,y,a,b]=v;
 switch(op){
 case 'load':return [0x20,...u32(place(x))];
 case 'copy':return [0x20,...u32(+x)];
 case 'constant':
  if(scalar(x)===f32)return floatBits(y);
  assert(+y===0||+y===1);
  return [0x41,+y];
 case 'operand':return value(x);
 case 'unary':
  assert.equal(x,'neg');assert.equal(scalar(y),f32);return [...value(a),0x8c];
 case 'binary':{
  assert.equal(scalar(y),f32);
  const opcode=Array.isArray(x)?arithmetic[x[0]]:comparisons[x];
  assert(opcode,'Unexpected binary operation '+x);
  return [...value(a),...value(b),opcode];
 }
 default:throw Error('Unexpected Rattle value '+JSON.stringify(v));
 }
}
// In this subset, address-taken variables only appear in direct load/store
// pairs. A with_storage pointer becomes a scalar local, never a Wasm address.
function place(dst){
 assert.equal(dst[0],'deref');assert.equal(dst[1][0],'copy');
 assert.equal(scalar(dst[2]),f32);
 return +dst[1][1];
}
function body(block,indices,slots,labels){
 const out=[];
 while(block!=='skip'){
  const [tag,stmt,next]=block;
  assert.equal(tag,'seq');
  const [op,x,y,z]=typeof stmt==='string'?[stmt]:stmt;
  const nested=(node,ls=labels)=>body(node,indices,slots,ls);
  const deeper=labels.map(d=>d+1);
  switch(op){
  case 'assign':out.push(...value(y),0x21,...u32(+x));break;
  case 'with_storage':
   assert.equal(slots[+x],i32);
   slots[+x]=scalar(y);
   out.push(...nested(z));break;
  case 'store':out.push(...value(y),0x21,...u32(place(x)));break;
  // Wasm counts ifs as labels. MIR exits count only blocks and loops.
  case 'block':out.push(0x02,0x40,...nested(x,[0,...deeper]),0x0b);break;
  case 'exit':out.push(0x0c,...u32(labels[+x]));break;
  case 'cond':out.push(...value(x),0x04,0x40,...nested(y,deeper),0x05,...nested(z,deeper),0x0b);break;
  case 'call':
   assert.equal(y[0],'function');
   assert.equal(y[2].length,0);
   assert(indices.has(y[1]),'Unresolved call '+y[1]);
   out.push(...z.flatMap(value),0x10,...u32(indices.get(y[1])),0x21,...u32(+x));break;
  case 'return':out.push(...value(x),0x0f);break;
  case 'unreachable':out.push(0);break;
  default:throw Error('Unexpected Rattle statement '+JSON.stringify(stmt));
  }
  block=next;
 }
 return out;
}

// Read the normalized AnTT terms from stage0. No source parsing and no
// alternate implementation of any of the swimming equations here.
function parse(text){
 const tokens=text.match(/\[\]|[(){}=;∷]|[^\s(){}=;∷]+/gu);
 let cursor=0;
 const peek=()=>tokens[cursor], pop=()=>tokens[cursor++];
 const expect=token=>assert.equal(pop(),token,'At token '+cursor+' expected '+token);
 function term(){
  const parts=[];
  while(cursor<tokens.length&&![')', '}', ';','∷'].includes(peek())){
   const t=pop();
   if(t==='('){parts.push(term());expect(')')}
   else if(t==='[]')parts.push([]);
   else if(t==='record'){
    const rec={};expect('{');
    while(peek()!=='}'){
     const name=pop();expect('=');rec[name]=term();
     if(peek()===';')pop();
    }
    expect('}');parts.push(rec);
   }else parts.push(t);
  }
  assert(parts.length>0,'Missing term near '+cursor);
  const result=parts.length===1?parts[0]:parts;
  if(peek()!=='∷')return result;
  pop();return [result,...term()];
 }
 const tree=term();assert.equal(cursor,tokens.length);return tree;
}

const song=process.argv.includes('--song');
const crate=song?'song':'heart';
const digest=require('node:crypto').createHash('sha256');
for(const file of [song?'song-crates':'crates','core/lib.rt',crate+'/main.rt'])digest.update(fs.readFileSync(path.join(__dirname,file)));
const source=digest.digest('hex');
const snapshot=path.join(__dirname,crate+'.mir.json');
const output=path.join(__dirname,'../web/'+crate+'.wasm');

function extract(work){
 const read=name=>fs.readFileSync(path.join(work,name),'utf8');
 for(const name of ['stubs','skipped'])assert.equal(read(name),'');
 const names={};
 for(const match of read('Crate_'+crate).matchAll(/record \{id = (\d+); name = ([^;]+); parent = (\d+); crate = (\d+);/gu)){
  if(match[3]===match[4]&&match[2]!=='[]')names[match[1]]=String.fromCodePoint(...match[2].match(/\d+/g).map(Number));
 }
 const batches=fs.readdirSync(work).filter(s=>/^Mir\d+$/.test(s)).sort().map(read);
 return {source,names,batches};
}
function local(ty){
 if(['non_null','raw_pointer','usize'].includes(ty)||ty[0]==='int')return i32;
 return scalar(ty);
}
function lower({source:stamp,names,batches}){
 assert.equal(stamp,source,'Rattle source changed. Rebuild with npm run rattle.');
 const functions=[];
 for(const text of batches){
  const batch=parse(text.replaceAll('RattleReference.Encoding.BuiltIn.','').replaceAll('M.',''));
  assert.deepEqual(batch.failures,[]);assert.deepEqual(batch.skipped,[]);
  for(const [kind,id,mir] of batch.definitions){
   assert.equal(kind,'of_code');assert.equal(mir.generics.parameter_count,'0');
   const name=names[id];assert(name);
   if(name==='main')continue; // The native test driver is not a game export.
   functions.push({name,id,args:mir.parameters.map(scalar),locals:mir.variables.map(local),
    result:scalar(mir.result),body:mir.body});
  }
 }
 return compile(functions);
}
const work=process.argv.slice(2).find(arg=>!arg.startsWith('--'));
if(work){
 const mir=extract(work),binary=lower(mir);
 fs.writeFileSync(snapshot,JSON.stringify(mir,null,2)+'\n');
 fs.writeFileSync(output,binary);
}else{
 const binary=lower(JSON.parse(fs.readFileSync(snapshot,'utf8')));
 if(process.argv.includes('--check'))assert.deepEqual(fs.readFileSync(output),binary);
 else fs.writeFileSync(output,binary);
}
console.log('Rattle MIR → WebAssembly:',fs.statSync(output).size,'bytes');
