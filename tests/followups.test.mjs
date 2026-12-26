import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const cases=require('../roles/followups.js');
const examples=require('./followup-examples.json');
function points(k,patch={}){
  return cases[k].grade({...examples[k],...patch}).reduce((n,r)=>n+(r.pass?r.points:0),0);
}
test('Bài mẫu, người nhận và bằng chứng bàn giao của năm ca',()=>{
  assert.deepEqual(Object.keys(cases).sort(),['analyst2','ba2','marketing2','operations2','qa2']);
  for(const [key,c] of Object.entries(cases)){
    const fields=c.steps.flatMap(step=>step.fields);
    assert.equal(cases.initialReviews[key.slice(0,-1)].length>0,true);
    assert.equal(points(key),100,key);
    assert.ok(c.grade({}).every(r=>!r.pass),key);
    assert.deepEqual(fields.map(f=>f.id).sort(),Object.keys(examples[key]).sort());
    for(const f of fields){
      if(f.options)assert.ok(f.options.includes(examples[key][f.id]),key+' '+f.id);
      if(f.type!=='textarea')assert.ok(points(key,{[f.id]:''})<100,key+' '+f.id);
    }
    assert.ok(c.review.length&&c.contacts.every(p=>p.qa.length>=2));
  }
});
test('Đối soát 40 đơn từ lô mới nhất kể cả khi thứ tự gửi đảo',()=>{
  const scans=cases.analyst2.sources[0].rows;
  const final=scans.filter(([id,rev])=>!scans.some(([i,r])=>i===id&&r>rev));
  const sum=j=>final.reduce((n,r)=>n+r[j],0);
  assert.equal(sum(3)+sum(4)+sum(5),40);
  const n=1724+sum(3),d=2040-sum(5);
  assert.equal((n*100/d).toFixed(2),examples.analyst2.rate);
  const high=(n+sum(5))*100/2040;
  assert.equal(high.toFixed(2),examples.analyst2.best);
  assert.ok(high<86&&high.toFixed(1)==='86.0');
  assert.ok(points('analyst2',{best:'86'})<100);
  assert.equal(points('analyst2',{best:'85,98'}),100);
});
test('Đơn trước thời điểm đổi hạn, giây cuối và quá một giây',()=>{
  const [first,boundary,expired]=cases.ba2.sources[0].rows;
  const sec=t=>Date.parse('2026-12-19T'+t+'Z')/1000;
  const age=([,,created,confirmed])=>sec(confirmed)-sec(created);
  assert.ok(age(first)>600&&age(first)<1800&&first[2]<'10:00:00');
  assert.equal(age(boundary),600);assert.equal(age(expired),601);
  assert.ok(points('ba2',{c2:examples.ba2.c3})<100);
});
test('QA nhận diện đúng lỗi phụ thuộc trạng thái, không coi 0 là bỏ trống',()=>{
  assert.ok(points('qa2',{b2:examples.qa2.a})<100);
  assert.ok(points('qa2',{b1:'  '})<100);
});
test('Tỷ lệ đảo chiều khi trộn lô chờ, CRM không cùng thứ tự bảng chi',()=>{
  const [cost,crm]=cases.marketing2.sources;
  const leads=new Map(crm.rows);
  function price(name,hours){
    const r=cost.rows.filter(([,s,t])=>s===name&&t>=hours);
    return r.reduce((n,x)=>n+x[3],0)/r.reduce((n,x)=>n+leads.get(x[0]),0);
  }
  assert.equal(price('A',72),150);
  assert.equal(price('B',72),120);
  assert.ok(price('A',0)<price('B',0));
  assert.ok(points('marketing2',{pct:'25'})<100);
});
test('Hai đơn một cuộc gọi, không phụ thuộc thứ tự nhập mã',()=>{
  assert.equal(points('operations2',{orders:'d04, D02'}),100);
  for(const orders of ['D02','D02,D04,D04','D02,D04,D03'])assert.ok(points('operations2',{orders})<100);
});
