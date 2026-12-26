'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const fs=require('node:fs');
const fc=require('fast-check');

const env=vm.createContext({window:{},self:{},require,__dirname,process,console,setTimeout,clearTimeout});
for(const file of ['datasets','field-cases','dist/sql-asm','notebook']){
 vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',file+'.js'),'utf8'),env,{filename:file+'.js'});
}
vm.runInContext(env.window.sqliteWorkerSource,env);
env.queryWorker();
const cases=structuredClone(env.window.FIELD_CASES);
const roles=['da','de','ds'];
const data=(k,v=false)=>structuredClone(env.fieldData(k,v));
const read=(k,i)=>cases.find(d=>d.id===`incident-${k}-${i}`);
async function scalar(tables,item){
 let result;
 env.postMessage=x=>{result=structuredClone(x)};
 await env.self.onmessage({data:{tables,query:item.sql}});
 assert.equal(result.error,undefined,`${item.id}: ${result.error}`);
 assert.deepEqual([result.columns.length,result.rows.length,result.rows[0]?.length],[1,1,1],item.id);
 assert.ok(Number.isSafeInteger(result.rows[0][0]),item.id);
 return result.rows[0][0];
}
// Independent oracles use keys and the data dictionary, never order of input rows.
function records(tables){
 return tables.map(t=>t.rows.map(row=>Object.fromEntries(t.columns.map((c,i)=>[c,row[i]]))));
}
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const oracles={
 da(trips,support){
  const done=trips.filter(t=>t.status==='done');
  const delays=done.map(t=>t.actual_min-t.promised_min);
  const tickets=new Map();
  for(const t of support)tickets.set(t.trip_id,(tickets.get(t.trip_id)||0)+1);
  return [delays.filter(v=>v>0).length,delays.filter(v=>v>=15).length,
   sum(support.map(t=>t.credit)),done.filter(t=>tickets.get(t.trip_id)>1).length,
   done.filter(t=>t.actual_min>30).length];
 },
 de(batches,ingest){
  const failures=[0,0,0,0,0];
  for(const b of batches){
   const attempts=ingest.filter(a=>a.batch_id===b.batch_id).sort((x,y)=>x.attempt-y.attempt);
   const accepted=attempts.filter(a=>a.status==='ok');
   if(!attempts.length)failures[0]++;
   if(!accepted.length){failures[1]++;continue}
   if(attempts.at(-1).status==='failed')failures[2]++;
   if(accepted.length>=2)failures[3]++;
   if(Math.min(...accepted.map(t=>t.finished_min))>b.due_min)failures[4]++;
  }
  return failures;
 },
 ds(scores,labels){
  const observed=new Map(labels.map(l=>[l.case_id,l.churn]));
  const known=scores.filter(s=>observed.has(s.case_id));
  return [scores.length-known.length,known.filter(s=>s.score_pct>=80&&observed.get(s.case_id)===0).length,
   known.filter(s=>s.score_pct<50&&observed.get(s.case_id)===1).length,
   labels.filter(l=>l.label_week<=7).length,known.filter(s=>s.score_pct>=70).length];
 }
};
const keys={da:[[1,0],[2,1],[0,0],[2,1],[1,0]],de:[[2,0],[0,1],[1,0],[2,0],[1,1]],ds:[[0,1],[2,0],[1,0],[2,0],[0,1]]};
test('15 unique tickets, 45 impacts and 30 follow-up actions with stable decision keys',()=>{
 assert.equal(cases.length,15);
 for(const field of ['id','title','question','arrival'])assert.equal(new Set(cases.map(d=>d[field])).size,cases.length,field);
 for(const k of roles)keys[k].forEach((answers,i)=>{
  const d=read(k,i+1);
  assert.equal(d.key,k);
  assert.equal(d.dataset,'field');
  assert.deepEqual([d.correct,d.answer],answers,d.id);
  for(const [arr,n] of [[d.choices,3],[d.impacts,3],[d.follow,2]]){
   assert.equal(arr.length,n,d.id);assert.equal(new Set(arr).size,n,d.id);
  }
  for(const s of [d.title,d.owner,d.question,d.rule,d.arrival,d.check,...d.choices,...d.impacts,...d.follow])
   assert.ok(typeof s==='string'&&s.trim().length>4,d.id);
 });
});
for(const k of roles)test(`All ${k} scalar queries agree with JS on both snapshots and arbitrary row order`,async()=>{
 const originals=[];
 for(const variant of [false,true]){
  const tables=data(k,variant);
  const expected=oracles[k](...records(tables));
  if(!variant)assert.deepEqual(expected,keys[k].map((_,i)=>read(k,i+1).expected));
  for(let i=0;i<expected.length;i++){
   const item=read(k,i+1);
   const result=await scalar(tables,item);
   assert.equal(result,expected[i],item.id);
   if(variant)assert.notEqual(result,originals[i],item.id+' constant answer accepted');
   else originals.push(result);
  }
  const perms=tables.map(t=>fc.shuffledSubarray(t.rows,{minLength:t.rows.length,maxLength:t.rows.length}));
  await fc.assert(fc.asyncProperty(...perms,async(...rows)=>{
   const changed=tables.map((t,i)=>({...t,rows:rows[i]}));
   assert.deepEqual(oracles[k](...records(changed)),expected);
   for(let i=0;i<expected.length;i++)assert.equal(await scalar(changed,read(k,i+1)),expected[i]);
  }),{seed:33105,numRuns:3});
  assert.deepEqual(tables,data(k,variant));
 }
});
const shows=(text,...numbers)=>{
 for(const n of numbers)assert.ok(text.includes(Number(n).toLocaleString('vi-VN')),`${n} missing from ${text}`);
};
test('DA: commitments, contact frequency, credits and refunds use the same grains',()=>{
 const [trips,support]=records(data('da'));
 const done=trips.filter(t=>t.status==='done');
 const [late,eligible,credit,repeats,slow]=oracles.da(trips,support);
 const ontime=done.length-late;
 const a=read('da',1);
 assert.ok(done.some(t=>t.actual_min===t.promised_min));
 assert.ok(ontime/done.length<.8&&(ontime+40)/(done.length+40)<.8);
 shows(a.impacts[0],ontime,done.length);shows(a.check,ontime+40,done.length+40,Math.round(100*(ontime+40)/(done.length+40)));
 const b=read('da',2);
 const due=done.filter(t=>t.actual_min-t.promised_min>=15);
 assert.ok(due.some(t=>t.actual_min-t.promised_min===15));
 for(const t of due)assert.deepEqual(support.filter(e=>e.trip_id===t.trip_id&&e.reason==='delay').map(e=>e.credit),[8000]);
 shows(b.impacts[0],eligible*8000);shows(b.impacts[1],late*8000);shows(b.impacts[2],eligible);
 const c=read('da',3);
 assert.ok(done.some(t=>support.filter(e=>e.trip_id===t.trip_id&&e.credit>0).length>1));
 shows(c.impacts[0],credit-1100000);shows(c.check,credit,credit-1100000-8000);
 shows(read('da',4).impacts[1],repeats);
 assert.ok(slow/done.length>.1&&2/30<=.1);
 shows(read('da',5).impacts[0],slow*10000);shows(read('da',5).impacts[1],slow,done.length);
});
test('DE: unstarted batches are part of unresolved work and new events conserve the exception total',()=>{
 const [batches,runs]=records(data('de'));
 const [silent,unsuccessful,regressed,duplicate,late]=oracles.de(batches,runs);
 assert.deepEqual(runs.filter(r=>r.batch_id===100).sort((a,b)=>a.attempt-b.attempt).map(a=>a.status),['ok','failed']);
 assert.equal(regressed,1);assert.equal(silent-2,6);
 shows(read('de',1).impacts[2],silent);shows(read('de',2).impacts[0],silent,unsuccessful-silent);
 shows(read('de',3).impacts[1],100);shows(read('de',4).impacts[0],duplicate);
 const e=read('de',5);
 shows(e.impacts[1],late,unsuccessful);shows(e.follow[e.answer],late+3,unsuccessful-3);shows(e.check,late+unsuccessful);
});
test('DS: fixed label cutoffs, model errors and campaign capacity match the decision narrative',()=>{
 const [scores,labels]=records(data('ds'));
 const [pending,fp,fn,train,selected]=oracles.ds(scores,labels);
 const week=new Map(scores.map(t=>[t.case_id,t.week]));
 assert.equal(new Set(labels.map(t=>t.case_id)).size,labels.length);
 assert.ok(labels.every(t=>week.get(t.case_id)+2===t.label_week&&t.label_week<=12));
 const next=scores.filter(t=>t.week===11).length;
 shows(read('ds',1).impacts[0],labels.length,pending);shows(read('ds',1).follow[1],labels.length+next,pending-next);
 const cost=fp*20000;
 assert.ok(cost>250000&&fp*15000<=250000);
 shows(read('ds',2).impacts[0],cost,cost-250000);shows(read('ds',2).check,fp*15000);
 assert.ok(fn>100&&fn-20<=100);
 shows(read('ds',3).impacts[0],fn);shows(read('ds',3).follow[1],fn-20);
 shows(read('ds',4).impacts[0],labels.length-train);shows(read('ds',4).impacts[2],train);
 assert.ok(selected>200);
 shows(read('ds',5).impacts[0],selected-200);shows(read('ds',5).follow[1],160-90);
});
