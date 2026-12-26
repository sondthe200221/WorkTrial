'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fc=require('fast-check');
const window={};global.window=window;
require('../skill-tasks.js');
const legacy=structuredClone(window.SKILL_TASKS);
require('../skill-more.js');
const bank=window.SKILL_TASKS;
const current=bank.slice(legacy.length);
const sum=(r,f)=>r.reduce((a,b)=>a+f(b),0);
const col=(r,i)=>sum(r,row=>row[i]);
const pct=(a,b)=>100*a/b;
const pctAt=(r,part,all)=>pct(col(r,part),col(r,all));
const audits={
 da:[
  r=>[col(r,1)-col(r,2),['Website','Cửa hàng','Đại lý'].indexOf(r.reduce((a,b)=>a[2]-a[1]<b[2]-b[1]?a:b)[0])],
  r=>{
   const days=Array.from(new Set(r.map(x=>x[0]))).sort((a,b)=>b-a);
   const complete=days.map(day=>r.filter(x=>x[0]===day)).find(block=>new Set(block.map(x=>x[1])).size===2);
   return [col(complete,2),2]
  },
  r=>[pct(sum(r,x=>x[1]*x[4]/x[3]-x[2]),col(r,1)),0],
  r=>{
   const loss=i=>pct(sum(r,x=>Math.abs(x[1]-x[i])),col(r,1));
   return [loss(2),loss(2)>loss(3)?2:0]
  },
  r=>{
   const low=pctAt(r,3,1),high=100-pct(sum(r,x=>x[2]-x[3]),col(r,1));
   return [high,low>=80?0:high<80?2:1]
  },
  r=>{
   const [name,n,x]=r.filter(x=>x[1]>=200).sort((a,b)=>b[2]*a[1]-a[2]*b[1])[0];
   return [pct(x,n),['Đồ bếp','Phụ kiện','Thử nghiệm'].indexOf(name)]
  },
  r=>{
   const events=[[6,120],[10,80],[14,60]];
   const amount=sum(events,([day,value])=>{
    const matched=r.filter(x=>day>=x[2]&&day<x[3]);
    assert.equal(matched.length,1);
    return matched[0][1]==='Đông'?value:0
   });
   return [amount,2]
  },
  r=>{
   const [gain,name]=r.map(([label,yes,no,cost])=>[1000*(yes-no)/100*50-cost,label]).sort((a,b)=>b[0]-a[0])[0];
   return [gain,['Vàng','Mới','Bạc'].indexOf(name)]
  }
 ],
 de:[
  r=>[200+col(r,1)-col(r,2),0],
  r=>{
   const age=r.map(x=>540-x[1]);
   assert.equal(age.filter(x=>x>60).length,1);
   assert.equal(age.filter(x=>x>30&&x<=60).length,1);
   return [Math.max(...age),2]
  },
  r=>{
   const samples=r.flatMap(([ms,n])=>Array(n).fill(ms)).sort((a,b)=>a-b);
   return [samples[Math.ceil(samples.length*0.95)-1],1]
  },
  r=>[pct(col(r.filter(x=>x[2]!==x[3]),1),col(r,1)),0],
  r=>[col(r,2)*1000/col(r,1),2],
  r=>{
   const a=r.map(x=>x[1]).sort((a,b)=>a-b);
   return [2*a.at(-1)/(a[1]+a[2]),1]
  },
  r=>{
   const candidates=r.filter(x=>['missing','success','failed'].includes(x[1]));
   assert.deepEqual(candidates.map(x=>x[0]).sort(),[1,3,5,6]);
   return [candidates.length,0]
  },
  r=>{
   const bad=r.filter(([,start,,version])=>version!==(start>=20&&start<35?'B':'A'));
   assert.deepEqual(bad.map(x=>x[0]).sort(),['Q2','Q4']);
   return [pct(bad.length,r.length),2]
  }
 ],
 ds:[
  r=>[pct(r.find(x=>x[0]==='Cần kiểm duyệt')[2],col(r,2)),1],
  r=>[pctAt(r.filter(x=>x[0]+2<=12),2,1),0],
  r=>{
   const [a,b]=r.map(x=>x[1]);
   const statistic=(a-b)**2/(a+b);
   return [statistic,statistic>6.63?2:0]
  },
  r=>[pct(sum(r,([p,n,actual])=>Math.abs(n*p/100-actual)),col(r,1)),1],
  r=>{
   const adj=s=>Math.min(1,r.find(x=>x[0]===s)[1]*r.length);
   assert.ok(adj('Lưu sản phẩm')<=0.05);
   return [adj('Mua lại'),adj('Mua lại')>0.05?0:1]
  },
  r=>[pct(col(r.filter(x=>Number(x[0].split('–')[1])<=100),1),col(r,1)),2],
  r=>[pct(col(r.filter(x=>x[1]>0),2),col(r,2)),1],
  r=>{
   const score=i=>sum(r,x=>(x[1]-x[i])**2)/r.length;
   const diff=score(2)-score(3);
   return [diff,diff>0?0:2]
  }
 ]
};
test('More tasks append in stable order and keep the legacy bank unchanged',()=>{
 assert.deepEqual(bank.slice(0,legacy.length),legacy);
 assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
 assert.equal(new Set(bank.map(x=>x.title)).size,bank.length);
 assert.equal(current.length,24);
 for(const key of ['da','de','ds']){
  const group=current.filter(d=>d.key===key);
  assert.deepEqual(group.map(d=>d.id),Array.from({length:8},(_,i)=>'ma-'+key+'-'+(i+1)));
  assert.deepEqual(group.slice(0,5).map(x=>x.level),[1,1,2,2,3]);
  assert.deepEqual([...new Set(group.map(x=>x.stage))].sort(),[0,1,2]);
  for(const type of ['visual','concept','stats','ml'])assert.equal(group.filter(d=>d.type===type).length,2)
 }
});
for(const d of current)test(d.id+' · '+d.title,()=>{
 assert.ok(d.rows.length>=2&&d.rows.every(row=>row.length===d.columns.length));
 assert.ok(d.minutes>0&&d.tolerance>=0&&Number.isFinite(d.value));
 for(const list of [d.options,d.explain,d.hints]){
  assert.equal(list.length,list===d.hints?2:3);
  assert.equal(list.length,new Set(list).size)
 }
 for(const s of [d.title,d.skill,d.brief,d.question,d.decision,d.why,d.solution,...d.columns,...d.options,...d.explain,...d.hints])assert.ok(typeof s==='string'&&s.trim());
 if(d.type==='visual')assert.ok(d.rows.every(row=>row.length<=3&&row.slice(1).every(x=>Number.isFinite(x)&&x>=0)));
 const audit=audits[d.key][Number(d.id.split('-')[2])-1];
 fc.assert(fc.property(fc.shuffledSubarray(d.rows,{minLength:d.rows.length,maxLength:d.rows.length}),r=>{
  const [number,option]=audit(r);
  assert.ok(Math.abs(d.value-number)<=d.tolerance+1e-10,`${number} differs from ${d.value}`);
  assert.equal(d.correct,option);
 }),{seed:220125,numRuns:30});
});
