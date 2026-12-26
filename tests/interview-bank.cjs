'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const fc=require('fast-check');
const {INTERVIEW_BANK:bank}=require('../interview-bank.js');

test('Node reviewer and browser use the same cases and rubric indices',()=>{
 const browser={window:{}};
 vm.runInNewContext(readFileSync(require.resolve('../interview-bank.js'),'utf8'),browser);
 assert.deepEqual(JSON.parse(JSON.stringify(browser.window.INTERVIEW_BANK)),bank);
 assert.deepEqual(Object.keys(bank),['da','de','ds']);
 const names=new Set();
 for(const list of Object.values(bank)){
  assert.equal(list.length,3);
  assert.deepEqual(list.map(c=>c.correct).sort(),[0,1,2]);
  for(const item of list){
   for(const key of ['title','brief','question'])assert.ok(item[key].trim().length>10);
   names.add(item.title);
   for(const key of ['options','feedback','followups','rubric']){
    assert.equal(item[key].length,3);
    assert.equal(new Set(item[key]).size,3);
    assert.ok(item[key].every(t=>typeof t==='string'&&t.trim().length>=15));
   }
   assert.ok(item.followups.every(t=>t.endsWith('?')||t.endsWith('.')));
  }
 }
 assert.equal(names.size,9);
});

test('Every decision has a distinct branch and feedback with three independent review criteria',()=>{
 const branches=Object.values(bank).flat().flatMap(c=>c.options.map((option,i)=>({option,next:c.followups[i],feedback:c.feedback[i],ok:i===c.correct})));
 assert.equal(branches.length,27);
 assert.equal(new Set(branches.map(b=>b.next)).size,27);
 assert.equal(branches.filter(b=>b.ok).length,9);
 assert.equal(new Set(branches.map(b=>b.feedback)).size,27);
});

test('Numerical checkpoints and decision key for the nine interviews',()=>{
 assert.deepEqual(bank.da.map(c=>c.correct),[2,0,1]);
 assert.deepEqual(bank.de.map(c=>c.correct),[1,2,0]);
 assert.deepEqual(bank.ds.map(c=>c.correct),[0,1,2]);
 const DA=bank.da.map(c=>JSON.stringify(c)),DE=bank.de.map(c=>JSON.stringify(c)),DS=bank.ds.map(c=>JSON.stringify(c));
 const percent=(n,d)=>String(+(100*n/d).toFixed(2)).replace('.',',')+'%';
 assert.ok(DA[0].includes(percent(180,1000))&&DA[0].includes(percent(90,1000)));
 assert.equal(new Date(Date.UTC(2026,5,30+30)).toISOString().slice(0,10),'2026-07-30');
 assert.ok(DA[0].includes('30/7'));
 const rates=[80+4,22+24,22*4+24/4,80/4+4*4];
 for(const n of rates)assert.ok(DA[1].includes(percent(n,1000)));
 const gross=[300000,200000],refunds=[50000,50000];
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const joined=sum(gross.flatMap(g=>refunds.map(r=>g-r)));
 const net=sum(gross)-sum(refunds);
 assert.equal(joined,800000);assert.equal(net,400000);
 assert.ok(DA[2].includes('400.000')&&DA[2].includes('800.000'));
 assert.ok(DE[0].includes(String(620-500)+' dòng'));
 assert.ok(DE[1].includes(percent(7000+2900,10000)));
 assert.ok(DE[2].includes('đọc doanh số cũ, đổi con trỏ, đọc hoa hồng mới'));
 const benefit=tp=>(tp*80000-200*10000)/1000000;
 for(const n of [benefit(120),benefit(105),benefit(120)-benefit(105)])assert.ok(DS[0].includes(n.toFixed(1).replace('.',',')));
 assert.ok(DS[1].includes('09:04 khỏi lượt 09:00'));
 assert.ok(DS[2].includes('ngày 14'));
});

test('A larger page still loses same-time events, a paired cursor resumes without omissions',()=>{
 fc.assert(fc.property(fc.integer({min:1,max:90}),fc.integer({min:1,max:160}),(size,tail)=>{
  const batch=Array.from({length:size+tail},(_,id)=>({t:'08:00:00',id}));
  const first=batch.slice(0,size);
  const missing=batch.filter(r=>r.t>first.at(-1).t);
  assert.equal(batch.length-first.length-missing.length,tail);
  const all=first.slice();
  while(all.length<batch.length){
   const last=all.at(-1);
   const next=batch.filter(r=>r.t>last.t||(r.t===last.t&&r.id>last.id)).slice(0,size);
   assert.ok(next.length>0);
   all.push(...next);
  }
  assert.deepEqual(all,batch);
 }),{numRuns:150,seed:83033});
});
