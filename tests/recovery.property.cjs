'use strict';
// node --test tests/recovery.property.cjs
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),fc=require('fast-check');
const keys=['da','de','ds'];
const context=vm.createContext({
 projects:{},LABS:{},
 h:v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 link:(to,text)=>`<a href="#${to}">${text}</a>`
});
context.window=context;
for(const file of ['drills','python-tasks','skill-tasks','skills','impacts','recovery']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+file+'.js'),'utf8'),context);
}
const bank=context.skillBank();
const {projects,LABS,IMPACTS,recoveryPanel,recoveryReview}=context;
const points=[];
for(const k of keys){
 LABS[k]=require('../roles/'+k+'.js')[k];
 projects[k]={work:LABS[k].stages.map((_,i)=>{points.push({k,i});return {history:[]}})};
}
function entry(k,i,choice,values,proofs=[{query:'SELECT 1',columns:['n'],rows:[[1]]}]){
 const stage=LABS[k].stages[i],scenario=IMPACTS[k][i],impact=scenario.choices[choice];
 const v={...(values??require('./'+k+'.json')[i].values),[scenario.field||'decisionExtra']:impact.label};
 const checks=stage.check(v);
 return {impact,values:v,proofs,repair:'',passed:checks.filter(c=>c.pass).length,count:checks.length};
}
const options={numRuns:150,seed:Number(process.env.FC_SEED||192701)};
test('Nine stages, eighteen incident paths, every transition and correct first attempts',()=>{
 let incidents=0,transitions=0;
 for(const {k,i} of points){
  const work=projects[k].work[i],choices=IMPACTS[k][i].choices;
  work.history=[];
  assert.equal(recoveryPanel(k,i),'');
  const delays=new Set();
  for(const [j,c] of choices.entries()){
   const first=entry(k,i,j);
   work.history=[first];
   const html=recoveryPanel(k,i);
   if(c.ok){assert.equal(html,'');continue}
   incidents++;
   assert.ok(html.includes(c.owner)&&html.includes(c.metric));
   const delay=html.match(/Nếu chậm xử lý<\/b> · ([^<]+)/)?.[1];
   assert.ok(delay);
   delays.add(delay);
   const urls=[...html.matchAll(/href="#practice\/([^"]+)"/g)].map(m=>m[1]);
   assert.equal(urls.length,3);
   const matched=urls.map(id=>bank.find(d=>d.id===id));
   assert.ok(matched.every(d=>d.key===k&&d.stage===i));
   assert.equal(matched.filter(d=>d.type==='sql').length,1);
   assert.equal(matched.filter(d=>['algorithm','python'].includes(d.type)).length,1);
   for(const [choice,next] of choices.entries()){
    const current=entry(k,i,choice);
    current.repair='Yêu cầu kiểm tra phiên bản đã sửa.';
    work.history=[current,first];
    const before=JSON.stringify(work.history);
    const review=recoveryPanel(k,i);
    assert.ok(review.includes(next.ok?'Chờ người nhận kiểm tra lại':'Cần thu hồi hoặc đính chính'));
    assert.ok(review.includes('Đã đính kèm phản hồi khắc phục.'));
    assert.ok(review.includes('Chưa bổ sung bằng chứng mới'));
    assert.equal(recoveryPanel(k,i,1),html);
    assert.equal(JSON.stringify(work.history),before);
    transitions++;
   }
  }
  assert.equal(delays.size,2);
 }
 assert.equal(incidents,18);assert.equal(transitions,54);
});
test('Decision vs evidence and equal-score regressions are independent',()=>{
 for(const {k,i} of points){
  const work=projects[k].work[i],j=IMPACTS[k][i].choices.findIndex(c=>c.ok);
  const valid=entry(k,i,j),fields=LABS[k].stages[i].fields;
  const invalidate=n=>entry(k,i,j,{...valid.values,[fields[n].id]:'999999999'});
  const a=invalidate(0),b=invalidate(1);
  assert.equal(a.passed,b.passed);
  assert.ok(a.passed<a.count);
  work.history=[b,a];
  const html=recoveryPanel(k,i);
  assert.match(html,/còn mục chưa đạt/);
  assert.match(html,/Mục vừa sai lại/);
  assert.match(html,/Đã sửa được/);
 }
});
test('Reading a past incident ignores later activity and escapes saved metadata',()=>{
 fc.assert(fc.property(fc.constantFrom(...points),fc.integer({min:0,max:2}),fc.string(),({k,i},choice,s)=>{
  const work=projects[k].work[i],bad=IMPACTS[k][i].choices.findIndex(c=>!c.ok);
  const first=structuredClone(entry(k,i,bad));
  first.impact.owner='<test-tag>'+s;
  work.history=[first];
  const before=recoveryPanel(k,i);
  assert.ok(!before.includes('<test-tag>'));
  work.history.unshift(entry(k,i,choice));
  assert.equal(recoveryPanel(k,i,1),before);
 }),options);
});
test('Changing SQL text vs adding unseen output vs reordering and dropping proofs',()=>{
 fc.assert(fc.property(fc.uniqueArray(fc.integer({min:-100,max:100}),{minLength:2,maxLength:4}),ns=>{
  const proofs=ns.map(n=>({query:`SELECT ${n}`,columns:['n'],rows:[[n]]}));
  const old=entry('de',2,0,undefined,proofs);
  const diff=ps=>recoveryReview([entry('de',2,2,undefined,ps),old],0);
  const subset=proofs.slice(1).reverse();
  for(const ps of [subset,[proofs[0],proofs[0]]]){
   assert.equal(diff(ps).newOutput,false);
   assert.equal(diff(ps).newSql,false);
  }
  const rewrite=[{...proofs[0],query:'SELECT 0 + '+ns[0]}];
  assert.equal(diff(rewrite).newSql,true);
  assert.equal(diff(rewrite).newOutput,false);
  assert.equal(diff([{...proofs[0],rows:[[101]]}]).newOutput,true);
 }),options);
});
