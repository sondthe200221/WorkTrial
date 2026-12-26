'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const sk = require('skulpt');
const fc = require('fast-check');
const sandbox = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../python-tasks.js'), 'utf8'),sandbox);
const tasks = structuredClone(sandbox.window.PY_TASKS);
sk.configure({__future__:sk.python3, execLimit:1500});
function run(code, rows) {
  const module = sk.importMainWithBody('<stdin>',false,code+'\nresult = solve('+JSON.stringify(rows)+')',false);
  return sk.ffi.remapToJs(module.$d.result);
}
test('One Python exercise per project stage, correct examples, incorrect starters',()=>{
  assert.equal(tasks.length,9);
  assert.equal(new Set(tasks.map(t=>t.id)).size,9);
  assert.equal(new Set(tasks.map(t=>t.key+t.stage)).size,9);
  for(const t of tasks){
    assert.ok(['python','algorithm'].includes(t.type));
    assert.ok(require('../roles/'+t.key+'.js')[t.key].stages[t.stage]);
    assert.ok(t.cases.length>=3);
    assert.equal(t.hints.length,2);
    assert.doesNotMatch(t.solution,/\bimport\b/);
    for(const c of t.cases)assert.deepEqual(run(t.solution,c.input),c.expected,t.id);
    assert.ok(t.cases.some(c=>JSON.stringify(run(t.starter,c.input))!==JSON.stringify(c.expected)),t.id);
  }
});
test('Reordering does not change the first eight answers. Replays preserve ID-based answers',()=>{
  const replayable = new Set(['py-2','py-4','py-5','py-8']);
  for(const t of tasks.slice(0,8)){
    for(const c of t.cases){
      const reversed = [...c.input].reverse();
      assert.deepEqual(run(t.solution,reversed),c.expected,t.id);
      if(replayable.has(t.id))assert.deepEqual(run(t.solution,c.input.concat(reversed)),c.expected,t.id);
    }
  }
});
test('Generated backfill schedules have exact coverage, disjoint batches and maximal packing',()=>{
  const pair = fc.tuple(fc.integer({min:1,max:31}),fc.integer({min:1,max:31})).map(([a,b])=>[Math.min(a,b),Math.max(a,b)]);
  fc.assert(fc.property(fc.array(pair,{maxLength:12}),rows=>{
    const result = run(tasks.find(d=>d.id==='py-5').solution,rows);
    const need = Array.from({length:31},(_,i)=>i+1).filter(day=>rows.some(([a,b])=>a<=day&&day<=b));
    const covered = [];
    for(const [j,[a,b]] of result.entries()){
      assert.ok(b>=a && b-a<3);
      if(j+1<result.length && b+1===result[j+1][0])assert.equal(b-a,2);
      for(let day=a;day<=b;day++)covered.push(day);
    }
    assert.deepEqual(covered,need);
  }),{seed:171201,numRuns:60});
});
test('Generated CDC streams tolerate shuffled deliveries, replays and later restorations',()=>{
  const change=fc.tuple(fc.constantFrom('DN','HN'),fc.integer({min:0,max:3}),fc.constantFrom('DELETE','UPSERT'),fc.integer({min:0,max:1000000}));
  fc.assert(fc.property(fc.array(change,{maxLength:18}),changes=>{
    const state = new Map();
    const stream = changes.map(([shop,order,action,v],i)=>{
      const key = shop+order;
      if(action==='DELETE')state.delete(key);
      else state.set(key,v);
      return [shop,order,2*i+1,action,action==='DELETE'?0:v];
    });
    const deliveries = [...stream].reverse().concat(stream.filter((_,i)=>i%2===0));
    const expected = [state.size,[...state.values()].reduce((a,b)=>a+b,0)];
    assert.deepEqual(run(tasks.find(d=>d.id==='py-4').solution,deliveries),expected);
  }),{seed:171202,numRuns:60});
});
