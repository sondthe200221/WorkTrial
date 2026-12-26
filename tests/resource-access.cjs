'use strict';
// Contract tests only. Ephemeral local server, synthetic profiles and a fake inference adapter.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const {once}=require('node:events');
const fc=require('fast-check');
const {INTERVIEW_BANK}=require('../interview-more.js');

const read=name=>readFileSync(join(__dirname,'..',name),'utf8');
const securitySeed=Number(process.env.WT_RESOURCE_SEED||260322);
const opts=n=>({seed:securitySeed,numRuns:n});
async function openFixture(t,settings={}){
 const {createWorkTrialServer}=await import('../server.mjs');
 const app=createWorkTrialServer(settings);
 app.listen(0,'127.0.0.1');
 await once(app,'listening');
 t.after(()=>new Promise(done=>{app.close(done);app.closeAllConnections()}));
 return 'http://127.0.0.1:'+app.address().port;
}
test('Public Data Lab manifest contains only reviewed client scripts and styles',async t=>{
 const allowed=[
  'roles/da.js','roles/de.js','roles/ds.js','sync.js','impacts.js','notebook.js','datasets.js',
  'drills.js','drills-more.js','dist/py-runtime.js','python-tasks.js','python-more.js',
  'skill-tasks.js','skill-more.js','skills.js','lab-projects.js','lab-more.js','labspace.js',
  'paths.js','interview-bank.js','interview-more.js','interview.js','recovery.js','practice.js',
  'field-cases.js','incidents.js','lab.js'
 ];
 const html=read('lab.html');
 assert.deepEqual([...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]).sort(),allowed.slice().sort());
 assert.deepEqual([...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m=>m[1]),['lab.css']);
 const origin=await openFixture(t);
 for(const path of ['', 'lab.html','lab.css', ...allowed,'dist/sql-asm.js']){
  const res=await fetch(origin+'/'+path);
  assert.equal(res.status,200,path);
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
  assert.equal(res.headers.get('cross-origin-resource-policy'),'same-origin');
  assert.equal(res.headers.get('x-frame-options'),'DENY');
  const isPage=!path||path==='lab.html';
  const type=isPage?'text/html':path==='lab.css'?'text/css':'text/javascript';
  assert.equal(res.headers.get('content-type'),type+'; charset=utf-8');
  const body=await res.text();
  if(isPage){
   assert.equal(res.headers.get('cache-control'),'no-store');
   assert.doesNotMatch(body,/<script\b[^>]+\bsrc=/i);
  }else assert.ok(body===read(path),'wrong asset for '+path);
 }
});
test('Internal documentation, test and storage paths are not public assets',async t=>{
 const origin=await openFixture(t);
 const forbidden=['docs/27-content.md','docs/28-release.md','docs/live-dialogue.jsonl',
  'tests/resource-access.cjs','tests/da.json','tests/field-cases.cjs',
  'server.mjs','database.mjs','platform.mjs','adapters/qwen4.mjs','package.json','dist/LICENSE-skulpt.txt',
  'private/lesson.json','storage/synthetic.json','classroom/profile.json','backups/demo.dump'];
 const verify=async name=>{
  const response=await fetch(origin+'/'+name);
  assert.equal(response.status,404,name);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.deepEqual(await response.json(),{error:'not_found'});
 };
 for(const path of forbidden)await verify(path);
 await fc.assert(fc.asyncProperty(fc.constantFrom('docs','tests','storage','private','classroom','backups'),
  fc.constantFrom('lab.html','lab.js','incidents.js','interview-more.js','datasets.js','lab-more.js'),
  fc.boolean(),(dir,name,query)=>verify(dir+'/'+name+(query?'?v=1':''))),opts(36));
});
test('Review assistant can quote only a selected criterion of the current interview',async t=>{
 let next,calls=0;
 const tutor=Object.assign(()=>{},{provider:'qwen4',dialogue:async({review,sources})=>{
  calls++;
  assert.equal(review,next.item.brief+' '+next.item.question);
  assert.deepEqual(sources.map(d=>d.body),next.item.rubric);
  return {source:next.index,reply:'synthetic prose is not a grading criterion'};
 }});
 const origin=await openFixture(t,{tutor,prompts:()=>[]});
 const ask=(key,i)=>fetch(origin+'/api/dialogue',{method:'POST',headers:{origin,'content-type':'application/json'},
  body:JSON.stringify({session:'fixture',role:String(i),message:'Tôi cần xem lại giả định nào?',task:'review-'+key,history:[]})});
 for(const [key,bank] of Object.entries(INTERVIEW_BANK)){
  for(const [i,item] of bank.entries()){
   for(const [j,criterion] of item.rubric.entries()){
    next={item,index:j+1};
    const response=await ask(key,i);
    assert.equal(response.status,200,key+' '+i+' '+j);
    const answer=await response.json();
    assert.equal(answer.reply,criterion);assert.equal(answer.provider,'qwen4');
   }
   next={item,index:item.rubric.length+1};
   const unmatched=await ask(key,i);
   assert.equal(unmatched.status,422);assert.deepEqual(await unmatched.json(),{error:'no_match'});
  }
  const before=calls;
  const invalid=await ask(key,bank.length);
  assert.equal(invalid.status,400);assert.deepEqual(await invalid.json(),{error:'invalid_request'});
  assert.equal(calls,before);
 }
});
test('Inert punctuation in staff notes and SQL renders as text, including replayed snapshots',()=>{
 const ctx=vm.createContext({document:{querySelector:()=>null,addEventListener(){}},Progress:{init:()=>new Promise(()=>{})},LABS:{}});
 ctx.window=ctx;
 for(const file of ['roles/da.js','roles/de.js','roles/ds.js','datasets.js','notebook.js','field-cases.js','incidents.js','lab.js']){
  vm.runInContext(read(file),ctx,{filename:file})
 }
 const chars=fc.array(fc.constantFrom('<','>','"',"'",'&','đ','Ƶ','3',' ', '☀'),{minLength:1,maxLength:32});
 const encoded=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
 const htmlFor=vm.runInContext('(c,r)=>{profile={incidents:{[c.id]:r}};return incidentPage(c)}',ctx);
 fc.assert(fc.property(fc.constantFrom(...ctx.FIELD_CASES),chars,(task,punctuation)=>{
  const s='Ví dụ <đơn> '+punctuation.join('');
  const sample={time:1,memo:'memo '+s,repair:'repair '+s,query:'query '+s,problem:'problem '+s,action:0,follow:1,amount:1};
  for(const [record,fields] of [
   [sample,['memo','query']],
   [{pending:sample,memo:'draft '+s},['memo','query','problem','draft']],
   [{last:sample,before:sample},['memo','query','repair']]
  ]){
   const html=htmlFor(task,record);
   assert.ok(!html.includes(s));
   for(const field of fields)assert.ok(html.includes(field+' '+encoded(s)),field);
  }
 }),opts(75));
});
test('Saving a signed-in profile sends only account state, never local guest storage',async()=>{
 const writes=[],guestWrites=[];
 const get=value=>({ok:true,json:async()=>value});
 const ctx=vm.createContext({
  location:{protocol:'https:'},addEventListener(){},document:{addEventListener(){},getElementById:()=>null},
  clearTimeout,setTimeout,AbortSignal,TextEncoder,localStorage:{setItem:(k,v)=>guestWrites.push(k)},
  fetch:async(path,init)=>{
   if(path==='/api/account/me')return get({user:'student-a'});
   assert.equal(path,'/api/account/state/profile');
   if(init.method==='GET')return get({version:3,data:{}});
   assert.equal(init.method,'PUT');
   assert.equal(init.headers['X-WorkTrial-User'],'student-a');
   writes.push(JSON.parse(init.body));
   return get({version:3+writes.length});
  }
 });
 ctx.window=ctx;
 vm.runInContext(read('sync.js'),ctx);
 await ctx.Progress.init(['profile']);
 await fc.assert(fc.asyncProperty(fc.string({maxLength:40}),async note=>{
  const before=writes.length;
  const entry={memo:note,submission:before+1};
  const data={incidents:{'incident-da-1':entry},labspaces:{'field-da-1':{note}}};
  ctx.Progress.save('profile',data);
  assert.equal(await ctx.Progress.flush(),true);
  assert.deepEqual(writes.at(-1),{version:3+before,data});
 }),opts(25));
 assert.deepEqual(guestWrites,[]);
});
