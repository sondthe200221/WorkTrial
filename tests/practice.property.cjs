'use strict';
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const fc=require('fast-check');

const ctx=vm.createContext({window:{}, self:{},require,__dirname,process,console,setTimeout,clearTimeout});
const load=file=>vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',file),'utf8'),ctx,{filename:file});
load('dist/sql-asm.js');
vm.runInContext(ctx.window.sqliteWorkerSource,ctx);
load('notebook.js');
ctx.queryWorker();
load('practice.js');
load('drills.js');
const {changedData,compareResults}=ctx;
const drills=structuredClone(ctx.window.DRILLS);
const keys=['da','de','ds'];
const originals=Object.fromEntries(keys.map(key=>[key,require('../roles/'+key+'.js')[key].tables]));
async function execute(tables,d){
 let result;
 ctx.postMessage=data=>{result=structuredClone(data)};
 await ctx.self.onmessage({data:{tables,query:d.sql}});
 assert.equal(result.error,undefined,d.id+' '+result.error);
 assert.deepEqual(result.columns,d.columns,d.id);
 assert(result.rows.length&&result.rows.length<=200,d.id);
 return result;
}

// No FROM clause. Running this reconstruction checks the actual SQL representation,
// including aliases and text values, rather than relying on identical JS objects.
function constantAnswer({columns,rows}){
 const literal=value=>value===null?'NULL':typeof value==='string'?"'"+value.replaceAll("'","''")+"'":String(value);
 return rows.map((row,n)=>'SELECT '+row.map((v,i)=>literal(v)+(n?'':' AS "'+columns[i].replaceAll('"','""')+'"')).join(',')).join(' UNION ALL ');
}

// Independent project checkpoints from tests/lab.cjs. A legal SQL result that
// changes with the data can still misstate the decision's business impact.
function checkProjectTotals(id,rows){
 const sum=i=>rows.reduce((n,row)=>n+row[i],0);
 switch(id){
  case 'da-1':case 'da-2':assert.equal(sum(1),537);break;
  case 'da-3':assert.deepEqual([sum(1),sum(2),sum(3)],[537,16146000,143748000]);break;
  case 'da-8':assert.deepEqual(rows.map(r=>[r[0],r[3]]),[['DH18532',7000],['DH18884',-7000]]);break;
  case 'de-1':assert.equal(sum(2),3);break;
  case 'de-2':assert.equal(sum(2),126);break;
  case 'de-5':assert.deepEqual([sum(1),sum(2)],[1506,54]);break;
  case 'de-6':assert.equal(sum(1),93);break;
  case 'de-7':assert.equal(sum(3),-13065000);break;
  case 'de-8':assert.deepEqual(rows.map(r=>r.slice(1)),[[2,0,182000]]);break;
  case 'ds-2':assert.equal(sum(1),950+750);break;
  case 'ds-4':assert.deepEqual(rows.map(r=>r[3]),[200,250]);break;
  case 'ds-5':assert.deepEqual(rows.map(r=>r.slice(2,4)),[[200,20],[250,32]]);break;
  case 'ds-7':assert.deepEqual(rows,[[1.2,2.37,0]]);break;
  case 'ds-8':assert.deepEqual(rows,[[1000,240,1400000]]);break;
 }
}
const test=require('node:test');
const seed=Number(process.env.WT_PRACTICE_SEED||241220);
test('24 SQL references are order-independent and reject constant answers on the variant',async t=>{
 assert.equal(drills.length,24);
 assert.equal(new Set(drills.map(d=>d.id)).size,24);
 const snapshot=structuredClone(originals);
 const leaked=[];
 let testedCells=0;
 for(const key of keys){
  const items=drills.filter(d=>d.key===key);
  assert.equal(items.length,8);
  const tables=originals[key];
  const changed=structuredClone(changedData(key,tables));
  assert.deepEqual(changed,structuredClone(changedData(key,tables)),'non-deterministic dataset '+key);
  assert.notDeepEqual(changed,tables);
  const reverse=data=>data.map(table=>({...table,rows:table.rows.slice().reverse()}));
  for(const d of items){
   assert.match(d.sql.trim(),/^(select|with)\b/i);
   assert(d.sql.length<=5000,d.id);
   const a=await execute(tables,d);
   checkProjectTotals(d.id,a.rows);
   const b=await execute(changed,d);
   for(const [data,result] of [[tables,a],[changed,b]]){
    const reversed=await execute(reverse(data),d);
    assert.equal(compareResults(reversed,result),'',d.id+' depends on input order');
    const copy=structuredClone(result);
    assert.equal(compareResults(copy,result),'');
    assert.notEqual(compareResults({...copy,rows:copy.rows.slice(1)},result),'');
    for(let j=0;j<copy.columns.length;j++){
     const columns=copy.columns.slice();
     columns[j]+='_wrong';
     assert.notEqual(compareResults({columns,rows:copy.rows},result),'');
    }
    for(const [i,row] of copy.rows.entries()){
     assert.equal(row.length,copy.columns.length);
     assert(row.some(value=>value!==null),d.id+' unexpected empty row');
     for(const [j,cell] of row.entries()){
      if(typeof cell==='number')assert(Number.isFinite(cell));
      row[j]=typeof cell==='number'?cell+1:cell===null?'NULL':cell+'_wrong';
      const error=compareResults(copy,result);
      assert(error.includes('Dòng '+(i+1)+', cột '+copy.columns[j]+' '),d.id+': '+error);
      row[j]=cell;
      testedCells++;
     }
    }
    assert.deepEqual(copy,result);
   }
   const sql=constantAnswer(a);
   assert(sql.length<=5000,d.id+' answer longer than input limit');
   const fixed=await execute([], {...d,sql});
   assert.equal(compareResults(fixed,a),'',d.id+' failed to reconstruct base output');
   if(!compareResults(fixed,b))leaked.push(d.id);
  }
  assert.deepEqual(originals[key],snapshot[key],key+' mutated');
 }
 t.diagnostic('24 drills x 4 datasets + 24 constant reconstructions. Cells changed individually: '+testedCells);
 assert.deepEqual(leaked,[],'Constant answer passes both datasets: '+leaked.join(', '));
});

test('generated tables preserve types, row order and numeric tolerance',t=>{
 const cell=fc.oneof(fc.integer({min:-10000,max:10000}),fc.string(),fc.constant(null));
 const rows=fc.array(fc.tuple(cell,cell),{minLength:1,maxLength:20});
 fc.assert(fc.property(rows,fc.nat(),fc.boolean(),(input,n,right)=>{
  const expected={columns:['a','b'],rows:input};
  const got=structuredClone(expected),i=n%input.length,j=Number(right),v=input[i][j];
  assert.equal(compareResults(got,expected),'');
  if(typeof v==='number'){
   got.rows[i][j]=v+1e-8;
   assert.equal(compareResults(got,expected),'');
   got.rows[i][j]=v+1e-6;
   assert.notEqual(compareResults(got,expected),'');
  }
  got.rows[i][j]=v===null?'NULL':typeof v==='string'?null:String(v);
  assert.notEqual(compareResults(got,expected),'');
  got.rows[i][j]=v;
  got.rows.reverse();
  assert.equal(compareResults(got,expected)==='',JSON.stringify(got.rows)===JSON.stringify(input));
  got.columns.reverse();
  assert.notEqual(compareResults(got,expected),'');
 }),{seed,numRuns:300});
 t.diagnostic('seed '+seed+' / 300 generated tables');
});
