'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fc=require('fast-check');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const window={};
vm.runInNewContext(readFileSync(require.resolve('../skill-tasks.js'),'utf8'),{window});
const tasks=structuredClone(window.SKILL_TASKS);

test('12 independent cases cover each role and stage with complete feedback',()=>{
 const stages=new Set();
 assert.equal(tasks.length,12);
 assert.equal(new Set(tasks.map(d=>d.id)).size,12);
 for(const type of ['stats','ml','visual','concept']){
  assert.equal(tasks.filter(d=>d.type===type).length,3);
 }
 for(const d of tasks){
  assert.ok(d.id.startsWith(d.type+'-'));
  assert.ok(['da','ds','de'].includes(d.key));
  assert.ok([0,1,2].includes(d.stage));
  stages.add(d.key+d.stage);
  assert.ok([1,2,3].includes(d.level)&&d.minutes>0);
  assert.ok(Number.isFinite(d.value)&&Number.isFinite(d.tolerance)&&d.tolerance>=0);
  assert.equal(d.options.length,3);
  assert.equal(new Set(d.options).size,3);
  assert.ok([0,1,2].includes(d.correct));
  assert.equal(d.explain.length,3);
  assert.equal(d.hints.length,2);
  for(const text of [d.title,d.skill,d.brief,d.question,d.decision,d.why,d.solution,...d.hints,...d.options,...d.explain,...d.columns]){
   assert.ok(typeof text==='string'&&text.trim(),d.id);
  }
  assert.ok(d.rows.length>1);
  for(const row of d.rows){
   assert.equal(row.length,d.columns.length);
   if(d.type==='visual'){
    assert.ok([2,3].includes(row.length));
    assert.ok(row.slice(1).every(v=>Number.isFinite(v)&&v>=0));
   }
  }
 }
 assert.equal(stages.size,9);
});

const sum=(rows,get)=>rows.reduce((s,r)=>s+get(r),0);
const percent=(x,n)=>x*100/n;
const rate=([,n,x])=>x/n;
function bound(rows,z){
 const [a,b]=['A','B'].map(key=>rows.find(r=>r[0]===key));
 return 100*(rate(b)-rate(a)+z*Math.sqrt(sum(rows,r=>rate(r)*(1-rate(r))/r[1])));
}
const oracles={
 'stats-1':r=>100*sum(r,([arm,n,,paid])=>(arm==='B'?1:-1)*paid/n),
 'stats-2':r=>bound(r,-1.96),
 'stats-3':r=>bound(r,1.645),
 'ml-1':r=>{
  const [,tp,fp]=r.filter(([,t,f])=>t+f<=80).sort((a,b)=>b[1]-a[1])[0];
  return percent(tp,tp+fp);
 },
 'ml-2':r=>percent(r.filter(([,event,load,score])=>event>score||load>score).length,r.length),
 'ml-3':r=>sum(r,([name,fp,fn])=>(name==='Hiện tại'?1:-1)*(fp*25+fn*300)),
 'visual-1':r=>{
  const [x,y]=[...r].sort((a,b)=>a[0].localeCompare(b[0]));
  return 100*(y[2]/x[2]-1);
 },
 'visual-2':r=>sum(r,([,x,y])=>Math.abs(x-y)),
 'visual-3':r=>percent(Math.max(...r.map(([,a,b])=>a-b)),600),
 'concept-1':r=>sum(r,([,lines,parts])=>lines*Math.max(1,parts)),
 'concept-2':r=>{
  const latest=new Map();
  for(const [shop,order,seq,op] of r){
   const k=shop+'-'+order;
   if(!latest.has(k)||latest.get(k).seq<seq)latest.set(k,{seq,op});
  }
  const kept=[...latest.keys()].filter(k=>latest.get(k).op==='UPSERT').sort();
  assert.deepEqual(kept,['DN-71','DN-72']);
  return kept.length;
 },
 'concept-3':r=>r.filter(([,state,due,wallet])=>state==='Đã chốt'&&due!==wallet).length
};

const actions={'stats-1':1,'stats-2':2,'stats-3':0,'ml-1':1,'ml-2':2,'ml-3':0,'visual-1':2,'visual-2':0,'visual-3':1,'concept-1':0,'concept-2':2,'concept-3':1};
for(const t of tasks)test(t.id+' · independent numeric oracle and row permutation',()=>{
 assert.equal(t.correct,actions[t.id]);
 const actual=oracles[t.id](t.rows);
 assert.equal(Number(actual.toFixed(2)),t.value);
 assert.ok(Math.abs(actual-t.value)<=t.tolerance+1e-12);
 fc.assert(fc.property(fc.shuffledSubarray(t.rows,{minLength:t.rows.length,maxLength:t.rows.length}),rows=>{
  assert.ok(Math.abs(oracles[t.id](rows)-actual)<1e-10);
 }),{numRuns:50,seed:221226});
});

test('CDC total alone is a counterexample to correct order membership',()=>{
 const rows=tasks.find(t=>t.id==='concept-2').rows;
 const naive=new Map(rows.map(([shop,id,,op])=>[shop+'-'+id,op]));
 const kept=[...naive.keys()].filter(k=>naive.get(k)==='UPSERT').sort();
 assert.equal(kept.length,oracles['concept-2'](rows));
 assert.deepEqual(kept,['DN-71','HN-71']);
});
