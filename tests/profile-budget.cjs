'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const fc=require('fast-check');
const script=new vm.Script(fs.readFileSync(path.join(__dirname,'..','sync.js'),'utf8'));
const cap=1024*1024;
function app(put,initial={}){
 const timers=new Set(),nodes=new Map([['saved',{}]]),calls=[];
 const document={
  body:{append:n=>nodes.set(n.id,n)},getElementById:id=>nodes.get(id),addEventListener(){},
  createElement:()=>({style:{},setAttribute(){},append(){},remove(){nodes.delete(this.id)}})
 };
 const ctx={window:{},document,addEventListener(){},location:{protocol:'https:'},AbortSignal,TextEncoder,structuredClone,
  setTimeout(f){timers.add(f);return f},clearTimeout(f){timers.delete(f)},
  async fetch(url,opts){
   const reply=(data,ok=true)=>({ok,json:async()=>data});
   if(url.endsWith('/me'))return reply({user:'fixture'});
   assert.equal(url,'/api/account/state/profile');
   if(opts.method==='GET')return reply({version:3,data:initial});
   const body=JSON.parse(opts.body);
   calls.push(body);
   const error=await put(body);
   return error?reply({error},false):reply({version:body.version+1});
  }
 };
 script.runInNewContext(ctx);
 const progress=ctx.window.Progress;
 return {progress,nodes,calls,async start(){await progress.init(['profile']);progress.status()},
  async tick(){for(const f of [...timers]){timers.delete(f);await f()}}}
}
function padded(bytes,prefix=''){
 const obj={drills:{'da-9':{query:prefix}}};
 const n=bytes-Buffer.byteLength(JSON.stringify(obj));
 assert.ok(n>=0);
 obj.drills['da-9'].query+='a'.repeat(n);
 return obj;
}
test('Account state uses exact UTF-8 bytes at 1 MiB and recovers on a smaller edit',async()=>{
 await fc.assert(fc.asyncProperty(fc.integer({min:1,max:7500}),fc.constantFrom('đơn','Đổi','🙂','"\\\n'),async(n,word)=>{
  const a=app(()=>null,padded(Math.ceil(cap*.8)));
  await a.start();assert.match(a.nodes.get('saved').textContent,/80%/);
  const over=padded(cap+n,word.repeat(5000));
  assert.equal(Buffer.byteLength(JSON.stringify(over)),cap+n);
  if(Buffer.byteLength(word)>word.length)assert.ok(JSON.stringify(over).length<cap);
  a.progress.save('profile',over);
  assert.equal(await a.progress.flush(),false);
  assert.equal(a.calls.length,0);assert.ok(a.nodes.has('syncError'));
  assert.deepEqual(a.progress.read('profile'),over);
  const exact=padded(cap,word);
  a.progress.save('profile',exact);
  await a.tick();assert.equal(a.progress.pending(),false);
  assert.equal(a.calls.length,1);assert.deepEqual(a.calls[0],{version:3,data:exact});
  assert.equal(a.nodes.has('syncError'),false);
  a.progress.save('profile',{name:'Bài mới'});await a.tick();
  assert.equal(a.calls[1].version,4);assert.doesNotMatch(a.nodes.get('saved').textContent,/MiB/);
 }),{seed:834188,numRuns:12})
});
test('A late 413 cannot strand a smaller edit or discard a draft',async()=>{
 for(const inFlight of [true,false]){
  let release,started;
  const response=new Promise(resolve=>{release=resolve});
  const sent=new Promise(resolve=>{started=resolve});
  const a=app(()=>{started();return a.calls.length===1?response:null});
  await a.start();
  a.progress.save('profile',{q:'cũ'});
  const pending=a.tick();await sent;
  const latest={q:'mới'};
  if(inFlight)a.progress.save('profile',latest);
  release('too_large');await pending;
  if(!inFlight){assert.ok(a.nodes.has('syncError'));a.progress.save('profile',latest)}
  await a.tick();assert.equal(a.calls.length,2);assert.deepEqual(a.calls[1],{version:3,data:latest});
  assert.equal(a.progress.pending(),false);assert.equal(a.nodes.has('syncError'),false)
 }
});
test('An oversized replacement stays pending after an earlier successful write',async()=>{
 let release,started;
 const response=new Promise(resolve=>{release=resolve});
 const sent=new Promise(resolve=>{started=resolve});
 const a=app(()=>{started();return response});
 await a.start();
 a.progress.save('profile',{activity:'initial'});
 const pending=a.tick();await sent;
 const large=padded(cap+1);
 a.progress.save('profile',large);release();await pending;
 assert.equal(a.calls.length,1);assert.ok(a.progress.pending());assert.ok(a.nodes.has('syncError'));
 assert.deepEqual(a.progress.read('profile'),large);
 a.progress.save('profile',{activity:'amended'});await a.tick();
 assert.deepEqual(a.calls[1],{version:4,data:{activity:'amended'}});
 assert.equal(a.progress.pending(),false)
});
test('A size correction never automatically retries a conflict or expired session',async()=>{
 for(const error of ['conflict','unauthorized']){
  const a=app(()=>error);
  await a.start();a.progress.save('profile',{name:'guest'});await a.tick();
  a.progress.save('profile',padded(cap+2));a.progress.save('profile',{name:'other'});await a.tick();
  assert.equal(a.calls.length,1);assert.equal(a.progress.pending(),true);
  assert.match(a.nodes.get('syncError').textContent,error==='conflict'?/cửa sổ khác/:/Phiên đăng nhập/)
 }
});
