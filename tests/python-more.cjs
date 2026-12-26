'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const sk=require('skulpt');
const fc=require('fast-check');
const ctx={window:{}};
for(const name of ['python-tasks.js','python-more.js']){
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),ctx);
}
const all=structuredClone(ctx.window.PY_TASKS);
const tasks=all.filter(t=>Number(t.id.slice(3))>=10);
sk.configure({__future__:sk.python3,execLimit:1800});
function run(code,input){
 sk.builtins.wtrows=sk.ffi.remapToPy(input);
 const m=sk.importMainWithBody('<stdin>',false,code+'\nwtresult = solve(wtrows)',false);
 return sk.ffi.remapToJs(m.$d.wtresult);
}
const check=(id,input)=>run(tasks.find(t=>t.id==='py-'+id).solution,input);
test('Unique Python exercises across the two source files',()=>{
 assert.equal(tasks.length,15);
 for(const field of ['id','title','solution'])assert.equal(new Set(all.map(t=>t[field])).size,all.length);
 for(const key of ['da','de','ds']){
  const role=tasks.filter(t=>t.key===key);
  assert.equal(role.length,5);
  assert.equal(new Set(role.map(t=>t.stage)).size,3);
  assert.equal(new Set(role.map(t=>t.level)).size,3);
 }
});
for(const [i,t] of tasks.entries()){
 test(t.id+' · '+t.title,()=>{
  assert.equal(t.id,'py-'+(i+10));
  assert.ok(t.cases.length>=4&&t.hints.length===2);
  assert.ok(['python','algorithm'].includes(t.type));
  assert.ok(require('../roles/'+t.key+'.js')[t.key].stages[t.stage]);
  assert.doesNotMatch(t.solution,/\bimport\b/);
  let failed=false;
  for(const c of t.cases){
   const actual=run(t.solution,c.input);
   assert.deepEqual(actual,c.expected,t.id+' '+JSON.stringify(c.input)+' yielded '+JSON.stringify(actual));
   const header=['py-13','py-24'].includes(t.id)?1:0;
   const reversed=[...c.input.slice(0,header),...c.input.slice(header).reverse()];
   assert.deepEqual(run(t.solution,reversed),c.expected);
   failed ||= JSON.stringify(run(t.starter,c.input))!==JSON.stringify(c.expected);
  }
  assert.ok(failed,'starter must not pass all cases');
 });
}
const int=(min,max)=>fc.integer({min,max});
test('Voucher shares sum to the voucher, preserve quotas and identical-price ties',()=>{
 fc.assert(fc.property(fc.array(int(1,10000),{minLength:1,maxLength:10}),int(0,100000), (values,seed)=>{
  const sum=values.reduce((x,y)=>x+y,0),voucher=seed%(sum+1);
  const lines=values.map((v,i)=>[String.fromCharCode(65+i),v]);
  const out=check(13,[[voucher],...lines.reverse()]);
  assert.equal(out.reduce((x,row)=>x+row[1],0),voucher);
  out.forEach(([key,v],i)=>{
   assert.equal(key,String.fromCharCode(65+i));
   assert.ok(Math.abs(sum*v-voucher*values[i])<sum);
   for(let j=0;j<i;j++)if(values[j]===values[i])assert.ok(out[j][1]>=v);
  });
 }),{seed:221213,numRuns:40});
});
test('Peak load agrees with dense minute-by-minute occupancy',()=>{
 fc.assert(fc.property(fc.array(fc.tuple(int(0,20),int(0,10),int(1,8)),{maxLength:16}),lines=>{
  const rows=lines.map(([s,d,v])=>[s,s+d,v]);
  const load=Array.from({length:30},(_,t)=>rows.reduce((a,[s,e,v])=>a+(s<=t&&t<e?v:0),0));
  const peak=Math.max(...load);
  assert.deepEqual(check(19,rows),peak?[peak,load.indexOf(peak),load.filter(v=>v===peak).length]:[0,0,0]);
 }),{seed:221219,numRuns:40});
});
test('Selected risk threshold agrees with exhaustive feasible decisions',()=>{
 fc.assert(fc.property(fc.array(fc.tuple(int(0,8),int(0,1)),{maxLength:12}),int(0,12),int(0,15),int(0,25),(rows,cap,call,miss)=>{
  const choices=[101,...new Set(rows.map(r=>r[0]))].map(threshold=>{
   const count=rows.filter(r=>r[0]>=threshold).length;
   const missed=rows.filter(r=>r[0]<threshold&&r[1]===1).length;
   return [threshold,count,count*call+missed*miss];
  }).filter(r=>r[1]<=cap).sort((a,b)=>a[2]-b[2]||b[0]-a[0]);
  assert.deepEqual(check(24,[[cap,call,miss],...rows]),choices[0]);
 }),{seed:221224,numRuns:40});
});
