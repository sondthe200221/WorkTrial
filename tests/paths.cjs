'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fc=require('fast-check');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const keys=['da','de','ds'];
const ctx=vm.createContext({keys,profile:{},title:k=>k,h:String,link:(to,s,cls)=>`<a href="#${to}" class="${cls}">${s}</a>`});
ctx.window=ctx;
for(const f of ['drills','python-tasks','skill-tasks','skills','practice','paths']){
 vm.runInContext(readFileSync(resolve(__dirname,'../'+f+'.js'),'utf8'),ctx,{filename:f+'.js'})
}
const bank=ctx.skillBank();
test('No submissions are assumed on the first visit. Role switch changes all links.',()=>{
 ctx.profile={target:'ds',drills:{}};
 assert.equal(ctx.pathReport('not-a-role').k,'ds');
 for(const key of keys){
  const r=ctx.pathReport(key),html=ctx.pathsPage(key);
  assert.equal(r.done,0);assert.equal(r.needs.length,0);assert.equal(r.next.d.level,1);
  assert.match(html,new RegExp(`href="#interview/${key}"`));assert.match(html,/href="#cases"/);
  for(const d of bank)assert.equal(html.includes(`href="#practice/${d.id}"`),d.key===key);
 }
});
test('Review after a failed retry keeps historical credit, does not confuse roles or mark completion',()=>{
 const drills=Object.fromEntries(bank.map(d=>[d.id,{done:true,attempts:1,log:[{ok:true}]}]));
 ctx.profile={drills,interviews:[{key:'da',score:90,plan:1,minutes:30},{key:'ds',score:85},
  {key:'da',score:80,plan:2,minutes:30},{key:'da',score:55,plan:1,minutes:60},{key:'da',score:60,plan:1,minutes:30}]};
 const d=bank.find(x=>x.key==='da');
 assert.equal(ctx.pathReport('da').next,undefined);
 assert.match(ctx.pathsPage('da'),/\+30 điểm/);
 assert.match(ctx.pathsPage('ds'),/85\/100/);
 assert.doesNotMatch(ctx.pathsPage('ds'),/điểm so với phiên trước/);
 drills[d.id].log.unshift({ok:false});
 const r=ctx.pathReport('da');
 assert.equal(r.next.d.id,d.id);
 assert.equal(r.needs.length,1);
 assert.equal(r.done,r.items.length);
 assert.equal(r.groups.reduce((n,g)=>n+g.minutes,0),d.minutes);
 assert.doesNotMatch(ctx.pathsPage('da'),/Đã đạt toàn bộ/);
 assert.equal(ctx.pathReport('ds').needs.length,0)
});
test('Role projection partitions items by level; next, duration, reviews and permanent credit agree',()=>{
 fc.assert(fc.property(fc.constantFrom(...keys),fc.array(fc.integer({min:0,max:5}),{minLength:bank.length,maxLength:bank.length}),(role,states)=>{
  const choices=[{},{query:'draft'},{attempts:1,log:[{ok:false}]},{attempts:1,done:true,log:[{ok:true}]},{attempts:2,done:true,log:[{ok:false},{ok:true}]},{attempts:2,log:[{ok:false},{ok:false}]}];
  const drills=Object.fromEntries(bank.map((d,i)=>[d.id,choices[states[i]]]));
  ctx.profile={drills};
  const before=JSON.stringify(ctx.profile);
  const selected=bank.filter(d=>d.key===role);
  const r=ctx.pathReport(role);
  assert.equal(JSON.stringify(ctx.profile),before);
  assert.equal(r.done,selected.filter(d=>drills[d.id].done).length);
  assert.equal(r.needs.length,selected.filter(d=>drills[d.id].log?.[0].ok===false).length);
  assert.equal(r.topics.reduce((sum,t)=>sum+t.size,0),selected.length);
  assert.equal(r.topics.reduce((sum,t)=>sum+t.reviews,0),r.needs.length);
  assert.equal(r.topics.reduce((sum,t)=>sum+t.done,0),r.done);
  for(const t of r.topics){
   if(t.reviews)assert.ok(t.focus.review);
   if(t.focus){assert.equal(t.type,t.focus.d.type);assert.ok(t.focus.pending)}
   else assert.equal(t.done,t.size)
  }
  assert.deepEqual(new Set(r.groups.flatMap(g=>g.list.map(x=>x.d.id))),new Set(selected.map(x=>x.id)));
  assert.equal(r.groups.reduce((n,g)=>n+g.minutes,0),selected.reduce((n,d)=>n+(drills[d.id].log?.[0].ok?0:d.minutes),0));
  if(r.needs.length)assert.ok(r.next.review);
  if(r.needs.some(x=>x.repeat))assert.ok(r.next.repeat);
  if(r.next){assert.equal(r.next.d.key,role);assert.ok(r.next.pending)}
  else assert.ok(r.done===selected.length&&!r.needs.length)
 }),{seed:16703,numRuns:300})
})
