'use strict';
const {test}=require('node:test');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ctx=vm.createContext({window:{DRILLS:[]},self:{},require,__dirname,process,console,setTimeout,clearTimeout});
for(const file of ['datasets','drills-more','dist/sql-asm','notebook']){
 vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',file+'.js'),'utf8'),ctx,{filename:file+'.js'})
}
vm.runInContext(ctx.window.sqliteWorkerSource,ctx);
ctx.queryWorker();
const bank=structuredClone(ctx.window.DRILLS);
async function run(tables,d){
 let out;
 ctx.postMessage=value=>{out=structuredClone(value)};
 await ctx.self.onmessage({data:{tables,query:d.sql}});
 assert.equal(out.error,undefined,d.id+' '+out.error);
 assert.deepEqual(out.columns,d.columns,d.id);
 assert.ok(out.rows.length>0&&out.rows.length<=200,d.id);
 return out.rows
}
const sum=(xs,f)=>xs.reduce((s,x)=>s+Number(f(x)),0);
const pct=(n,d)=>d?Math.round(10000*n/d)/100:null;
const unique=xs=>[...new Set(xs)];
const group=(xs,field,f)=>unique(xs.map(x=>x[field])).sort((a,b)=>typeof a==='number'?a-b:a<b?-1:1)
 .map(k=>[k,...f(xs.filter(x=>x[field]===k))]);
// Independently derive the expected outputs without SQL or hard-coded sentinel totals.
function da(trips,support){
 const done=trips.filter(x=>x.status==='done');
 const flags=xs=>new Set(xs.map(t=>t.customer));
 const first=flags(done.filter(x=>x.day<=7)),second=flags(done.filter(x=>x.day>=8&&x.day<=14));
 const returned=[...first].filter(x=>second.has(x)).length;
 const delays=new Set(support.filter(s=>s.reason==='delay').map(s=>s.trip_id));
 const toCall=done.filter(x=>x.actual_min-x.promised_min>=5&&!delays.has(x.trip_id));
 const credit=x=>sum(support.filter(s=>s.trip_id===x.trip_id),s=>s.credit);
 return [
  group(done,'depot',xs=>{const onTime=xs.filter(x=>x.actual_min<=x.promised_min).length;return [xs.length,onTime,pct(onTime,xs.length)]}),
  [[first.size,returned,pct(returned,first.size)]],
  group(trips,'depot',xs=>{const fees=sum(xs,x=>x.status==='done'?x.fee:0),credits=sum(xs,credit);return [fees,credits,fees-credits]}),
  group(toCall,'depot',xs=>[xs.length,flags(xs).size,sum(xs,x=>x.actual_min-x.promised_min)]),
  group(done,'depot',xs=>{const a=xs.map(x=>Math.max(0,x.actual_min-x.promised_min)).sort((a,b)=>a-b);
   const p=a[Math.ceil(0.9*a.length)-1];return [a.length,p,a.filter(v=>v>p).length]}),
  group(trips,'depot',xs=>{
   const amt=Array(16).fill(0);
   for(const t of xs)amt[t.day]+=credit(t);
   return Array.from({length:13},(_,i)=>[i+3,amt[i+1]+amt[i+2]+amt[i+3]])
    .sort((x,y)=>y[1]-x[1]||x[0]-y[0]).slice(0,2)
  }).flatMap(([k,...pairs])=>pairs.map((pair,i)=>[k,i+1,...pair]))
 ]
}
function de(batches,runs){
 for(const b of batches){
  b.attempts=runs.filter(r=>r.batch_id===b.batch_id).sort((x,y)=>x.attempt-y.attempt);
  b.ok=b.attempts.filter(r=>r.status==='ok');
  b.timely=b.ok.filter(r=>r.finished_min<=b.due_min)
 }
 return [
  group(batches.filter(b=>!b.attempts.length),'source',xs=>[xs.length,sum(xs,b=>b.expected_rows),Math.min(...xs.map(b=>b.day))]),
  group(batches,'source',xs=>{const onTime=xs.filter(b=>b.timely.length).length;return [xs.length,onTime,pct(onTime,xs.length)]}),
  group(batches,'source',xs=>{
   const expected=sum(xs,b=>b.expected_rows),published=sum(xs,b=>b.ok.at(-1)?.accepted||0);
   return [expected,published,expected-published]
  }),
  group(batches,'source',xs=>{
   let reread=0,n=0,improved=0;
   for(const b of xs)for(let j=1;j<b.attempts.length;j++){
    const prev=b.attempts[j-1],now=b.attempts[j];if(prev.status!=='ok')continue;
    n++;reread+=b.expected_rows;if(now.status==='ok'&&now.accepted>prev.accepted)improved++
   }
   return [n,improved,reread]
  }),
  group(batches,'source',xs=>xs.map(b=>[b.batch_id,b.expected_rows-(b.timely.at(-1)?.accepted||0)])
   .filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,3))
   .flatMap(([k,...pairs])=>pairs.map((pair,i)=>[k,i+1,...pair])),
  group(batches.filter(b=>!b.timely.some(x=>x.rejected===0&&x.accepted===b.expected_rows)),'source',xs=>{
   let best=[],current=[];
   for(const day of xs.map(b=>b.day).sort((a,b)=>a-b)){
    if(current.at(-1)!==day-1)current=[];
    current.push(day);if(current.length>best.length)best=current.slice()
   }
   return [best[0],best.at(-1),best.length]
  })
 ]
}
function ds(scores,labels){
 const schedule=new Map(labels.map(x=>[x.case_id,x]));
 const known=scores.map(x=>({...x,...schedule.get(x.case_id)})).filter(x=>x.label_week<=12);
 const round=(n,d=2)=>Math.sign(n)*Math.round((Math.abs(n)+1e-12)*10**d)/10**d;
 const costs=(xs,c)=>{
  const calls=sum(xs,x=>x.score_pct>=c),missed=sum(xs,x=>x.score_pct<c&&x.churn===1);
  return [c,calls*5000+missed*12000,calls,missed]
 };
 const [cut,cost]=[40,60,80].map(c=>costs(known.filter(x=>x.label_week<=8),c)).sort((a,b)=>a[1]-b[1]||b[0]-a[0])[0];
 const [,testCost,calls,missed]=costs(known.filter(x=>x.week>=8&&x.week<=10),cut);
 return [
  group(scores.filter(x=>x.score_pct>=80),'segment',xs=>{
   const n=xs.filter(x=>schedule.get(x.case_id)?.label_week<=12).length;return [xs.length,n,xs.length-n]
  }),
  group(known,'segment',xs=>{
   const matrix=[0,0,0,0];for(const x of xs)matrix[(x.score_pct>=60?0:2)+1-x.churn]++;return matrix
  }),
  group(known.map(x=>({...x,band:Math.min(4,Math.floor(x.score_pct/20))*20})),'band',xs=>{
   const forecast=sum(xs,x=>x.score_pct)/xs.length,observed=100*sum(xs,x=>x.churn)/xs.length;
   return [xs.length,round(forecast),round(observed),round(forecast-observed)]
  }),
  group(known,'segment',xs=>{
   const brier=rows=>sum(rows,x=>(x.score_pct/100-x.churn)**2)/rows.length;
   const a=brier(xs.filter(x=>x.week<=7)),b=brier(xs.filter(x=>x.week>=8));
   return [round(a,5),round(b,5),round(b-a,5)]
  }),
  group(known,'week',xs=>{
   const n=sum(xs.sort((a,b)=>b.score_pct-a.score_pct||a.case_id-b.case_id).slice(0,12),x=>x.churn);
   return [n,pct(n,12),pct(n,sum(xs,x=>x.churn))]
  }),
  [[cut,cost,calls,missed,testCost]]
 ]
}
test('18 field questions, two populations and reversed order, independent business checks',async t=>{
 assert.equal(bank.length,18);
 for(const [key,oracle] of Object.entries({da,de,ds})){
  const prior={};
  for(const variant of [false,true]){
   const tables=structuredClone(ctx.fieldData(key,variant));
   const expected=oracle(...tables.map(tbl=>tbl.rows.map(r=>Object.fromEntries(tbl.columns.map((k,i)=>[k,r[i]])))));
   const reverse=tables.map(t=>({...t,rows:t.rows.slice().reverse()}));
   for(let i=0;i<6;i++){
    const id=key+'-'+(9+i),d=bank.find(d=>d.id===id);
    assert.equal(d.dataset,'field');assert.equal(d.key,key);
    assert.equal(d.hints.length,2);assert.ok(d.why&&d.brief&&d.sql.length<=5000);
    const rows=await run(tables,d);
    assert.deepEqual(rows,expected[i],id+' variant='+variant);
    assert.deepEqual(await run(reverse,d),rows,id+' input order');
    if(variant)assert.notDeepEqual(prior[id],rows,id+' constant result');
    else prior[id]=rows
   }
   t.diagnostic(key+' '+(variant?'variant':'original')+': '+JSON.stringify(expected[5]))
  }
 }
})
