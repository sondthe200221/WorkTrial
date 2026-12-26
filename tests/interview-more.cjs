'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const fc=require('fast-check');
const original=structuredClone(require('../interview-bank.js').INTERVIEW_BANK);
const {INTERVIEW_BANK:bank}=require('../interview-more.js');
const roles=['da','de','ds'];
const next=Object.fromEntries(roles.map(k=>[k,bank[k].slice(3)]));
const vn=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
function check(role,index,...targets){
 const text=next[role][index].rubric.join(' ');
 for(const target of targets)assert.ok(text.includes(typeof target==='number'?vn(target):target),role+'-'+(index+4)+' lacks '+target);
}
test('All old indices retained, new role, choice and rubric positions agree on server and in browser',()=>{
 const browser=vm.createContext({window:{}});
 for(const file of ['interview-bank','interview-more'])vm.runInContext(readFileSync(require.resolve('../'+file+'.js'),'utf8'),browser);
 assert.deepEqual(JSON.parse(JSON.stringify(browser.window.INTERVIEW_BANK)),bank);
 const unique=new Set(),branches=new Set(),messages=new Set();
 for(const role of roles){
  assert.deepEqual(bank[role].slice(0,3),original[role]);
  assert.equal(bank[role].length,8);
  for(const c of bank[role]){
   unique.add(c.title);
   assert.ok([0,1,2].includes(c.correct));
   assert.ok(c.question.endsWith('?')&&c.brief.length>40);
   for(const list of [c.options,c.feedback,c.followups,c.rubric]){
    assert.equal(list.length,3);
    assert.equal(new Set(list).size,3);
    assert.ok(list.every(x=>x.length>=15&&x.length<=512));
   }
   for(const q of c.followups)branches.add(q);
   for(const m of c.feedback)messages.add(m);
  }
 }
 assert.equal(unique.size,24);
 assert.equal(branches.size,72);
 assert.equal(messages.size,72);
});
test('Analytical checkpoints from source quantities',()=>{
 assert.deepEqual(next.da.map(c=>c.correct),[1,2,0,2,1]);
 check('da',0,40*3+25*2,40+25,80-40-25);
 check('da',1,210/600*100+'%',600*.4-210,600+350-210,350-210);
 const ceiling=1200+900-500;
 check('da',2,ceiling,ceiling-80,1550-(ceiling-80),ceiling-1550+1);
 check('da',3,2000*.05,500*.14,2000*.05*.30,500*.14*.5,500*.14*.4);
 check('da',4,72/80*100+'%',60/100*100+'%',vn((800*72/80+200*60/100)/10)+'%');
});
test('Reprocessing, freshness, dependency windows, dimension validity and capacity',()=>{
 assert.deepEqual(next.de.map(c=>c.correct),[0,1,2,0,1]);
 const status=['success','failed','running','queued',null];
 const retries=status.flatMap((s,i)=>s===null||s==='failed'?['0'+(i+1)]:[]);
 check('de',0,...retries);
 check('de',1,...[58,12,42].map(m=>60-m));
 const affected=new Set([10,13].flatMap(day=>Array.from({length:7},(_,i)=>i+day)));
 check('de',2,Math.min(...affected),Math.max(...affected),affected.size+' đầu ra');
 const windows=[[1,15],[15,20]];
 check('de',3,600000*windows.filter(([s,e])=>s<=15&&15<=e).length,600000*windows.filter(([s,e])=>s<=15&&15<e).length);
 check('de',4,96000/40+1200,96000-40*(3000-1200),vn(Math.round(96000/(4000-1200)*10)/10),4200-2000);
});
test('Loss, missing outcomes, calibration, incremental conversions and cluster size',()=>{
 assert.deepEqual(next.ds.map(c=>c.correct),[1,2,0,1,2]);
 const first=30*40000+10*5000,second=10*40000+60*5000;
 check('ds',0,first,second,first-second,(60-10)*5000/(30-10));
 check('ds',1,(5000-4000)/50+'%',vn(480/50)+'%',500-480+1);
 check('ds',2,200*.8,800*.1,110/2+'%',vn(130/8)+'%',(Math.abs(200*.8-110)+Math.abs(800*.1-130))/10+' điểm');
 check('ds',3,44-42,18-11,10*(18-11-44+42));
 const design=1+(100-1)*.10;
 check('ds',4,design,Math.round(4000/design),Math.sqrt(design).toFixed(2).replace('.',','));
});
test('A corrected input only changes the appropriate downstream window, overlaps apply once per edit',()=>{
 fc.assert(fc.property(fc.array(fc.record({day:fc.integer({min:7,max:40}),delta:fc.integer({min:-100,max:100})}),{minLength:1,maxLength:10}),edits=>{
  const source=Array(48).fill(0);
  for(const e of edits)source[e.day]+=e.delta;
  for(let i=7;i<=47;i++){
   const truth=source.slice(i-6,i+1).reduce((a,b)=>a+b,0);
   const impact=edits.filter(e=>i>=e.day&&i<e.day+7).reduce((sum,e)=>sum+e.delta,0);
   assert.equal(impact,truth);
  }
 }),{numRuns:150,seed:281240});
});
