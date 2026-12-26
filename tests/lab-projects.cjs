'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const Sk=require('skulpt');
const ctx=vm.createContext({window:{},self:{},require,process,console,setTimeout,clearTimeout,__dirname,Sk});
const load=file=>vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',file),'utf8'),ctx,{filename:file});
load('dist/sql-asm.js');
vm.runInContext(ctx.window.sqliteWorkerSource,ctx);
for(const file of ['notebook.js','skills.js','lab-projects.js'])load(file);
const projects=structuredClone(ctx.window.LAB_PROJECTS);
const tables=k=>require('../roles/'+k+'.js')[k].tables;
const checks={
 'mini-da':[15,[['approved',262],['review',37]]],
 'lab-da':[15,[2214,1120,3]],
 'mini-de':[12,[1964,'2026-11-12 10:00:00','2026-11-18 07:18:01']],
 'lab-de':[24,[[['DN','DELETE'],27],[['DN','UPSERT'],952],[['HN','DELETE'],27],[['HN','UPSERT'],958]]],
 'mini-ds':[15,[1114,1046,994]],
 'lab-ds':[4,[2000,360,20149]]
};
test('Three roles, two formats, three deliverables and criteria for every project',()=>{
 assert.equal(projects.length,6);
 assert.deepEqual([...projects.map(d=>d.id)].sort(),Object.keys(checks).sort());
 for(const d of projects){
  assert.equal(d.id,`${d.mini?'mini':'lab'}-${d.key}`);
  assert.equal(d.deliverables.length,3);
  assert.equal(d.rubric.length,3);
  assert.ok(d.mini?d.minutes<=30:d.minutes>=60);
  assert.ok(tables(d.key)[d.table].rows.length>0)
 }
});
test('SQL starters run on actual worker and return bounded exploration tables',async()=>{
 ctx.queryWorker();
 for(const d of projects){
  let out;
  ctx.postMessage=r=>{out=structuredClone(r)};
  await ctx.self.onmessage({data:{tables:tables(d.key),query:d.starter}});
  assert.equal(out.error,undefined,d.id+' '+out.error);
  assert.equal(out.rows.length,checks[d.id][0],d.id);
  assert.equal(out.columns.length,new Set(out.columns).size)
 }
});
test('Python starters consume full extracts, preserving nulls and handling reordered rows',()=>{
 ctx.pythonWorker();
 for(const d of projects){
  let out;
  ctx.postMessage=r=>{out=structuredClone(r)};
  const rows=tables(d.key)[d.table].rows;
  ctx.self.onmessage({data:{query:d.python,inputs:[rows,rows.slice().reverse()]}});
  assert.equal(out.error,undefined,d.id+' '+out.error);
  assert.deepEqual(out.values,[checks[d.id][1],checks[d.id][1]],d.id);
 }
});
test('Both channel cohorts retain nonzero incremental refunds after day 3, including distinct partial claims',()=>{
 const [orders,lines,refunds]=tables('da').map(t=>t.rows);
 const days=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
 const cohorts=[];
 for(const channel of ['LIVE','SHOP'])for(const first of ['2026-11-02','2026-11-09']){
  const cohort=orders.filter(([id,p,d,c,s])=>s==='delivered'&&c===channel&&days(first,d)>=0&&days(first,d)<7);
  let early=0,late=0,sales=0;
  for(const [id,p,d] of cohort){
   for(const row of lines)if(row[0]===id)sales+=row[3]*row[4]-row[5];
   for(const r of refunds)if(r[1]===id&&r[3]==='approved'&&days(d,r[2])>=0){
    if(days(d,r[2])<3)early+=r[4];
    else if(days(d,r[2])<7)late+=r[4]
   }
  }
  cohorts.push([cohort.length,sales,early,late])
 }
 assert.deepEqual(cohorts,[
  [222,60856000,2974000,3163500],[296,74051000,9489000,13132750],
  [240,71213000,1362000,2272000],[241,69697000,330250,2122250]
 ])
});
test('The replay alert distinguishes stores although the aggregate fires',()=>{
 const rows=tables('de')[0].rows.filter(r=>r[3]!==null&&r[8]<'2026-11-18 07:00:00');
 const shouldAlert=arr=>(arr.length-new Set(arr.map(r=>r[1])).size)*10000>645*arr.length;
 assert.equal(shouldAlert(rows),true);
 assert.equal(shouldAlert(rows.filter(r=>r[2]==='DN')),true);
 assert.equal(shouldAlert(rows.filter(r=>r[2]==='HN')),false)
});
test('Payment experiment has users with both outcomes and differing observation windows',()=>{
 const [allocation,,payment]=tables('ds').map(t=>t.rows);
 for(const arm of ['A','B']){
  const group=allocation.filter(r=>r[1]===arm);
  assert.ok(group.some(r=>r[3]+2880>20000));
  assert.ok(group.every(r=>r[3]+2880<=24480));
  const dual=group.filter(([id,,,start])=>{
   const matches=payment.filter(([e,uid,status,when,loaded])=>uid===id&&loaded<=24480&&when>=start&&when<start+2880);
   return ['paid','technical_error'].every(status=>matches.some(r=>r[2]===status));
  });
  assert.equal(dual.length,8)
 }
})
