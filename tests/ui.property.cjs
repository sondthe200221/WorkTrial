'use strict';
// Run with fast-check + Playwright and an installed Chrome. No shared accounts.
const fc=require('fast-check');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFile}=require('node:fs/promises');
const assert=require('node:assert/strict');
const file=name=>pathToFileURL(resolve(__dirname,'../'+name+'.html')).href;
const seed=Number(process.env.FC_SEED||204175);
const invalid=fc.array(fc.constantFrom('?','!','。',' ','\u200d','\u3164','\t','\u00a0','1','📦','\n','+','١'),{minLength:1,maxLength:15}).map(x=>x.join(''));
const note=fc.array(fc.constantFrom('kiểm tra','đối soát','đơn hàng','có dấu','\u0111','<em>','\n','①'),{minLength:1,maxLength:5}).map(x=>'Đã '+x.join(' '));
const width=fc.integer({min:320,max:1540});
const act=(page,a)=>page.locator('[data-act="'+a+'"]');
async function prop(name,numRuns,arbs,work){
 await fc.assert(fc.asyncProperty(...arbs,work),{seed,numRuns});
 console.log('PASS '+name+' ('+numRuns+', seed '+seed+')');
}
async function saved(page,a){
 const pending=page.waitForEvent('download');
 await act(page,a).first().click();
 const d=await pending;
 return {file:d.suggestedFilename(),body:(await readFile(await d.path(),'utf8')).replace(/\r\n/g,'\n')};
}
async function fresh(page,app,key,hash){
 await page.goto(file(app)+'#'+hash);
 await page.evaluate(k=>localStorage.removeItem('worktrial.v2.'+k),key);await page.reload();
}
async function deliveryFixture(page){
 await fresh(page,'lab','da','da/0/sql');
 await page.fill('#query','SELECT COUNT(*) AS n FROM orders');
 await act(page,'run').click();
 await act(page,'attach').click();
 await page.click('.tabs [href="#da/0/deliver"]');
 const values=require('./da.json')[0].values;
 for(const [id,v] of Object.entries(values))await page.fill('[name="'+id+'"]',v);
 await page.fill('[name=reason]','Đã kiểm tra hai tuần');
 await page.selectOption('[name=decisionExtra]',{index:1});
 await page.click('#submit');
 await page.locator('dialog[open] .bad').waitFor();
 await act(page,'close').first().click();
 await page.fill('[name=repair]','Đính chính phạm vi.');
}
async function invalidForms(page){
 await deliveryFixture(page);
 await prop('P04 invalid writing leaves history unchanged',24,[invalid],async text=>{
  await page.evaluate(value=>{
   const f=document.querySelector('#delivery');
   for(const id of ['reason','auditNote','repair']){
     const el=f.elements.namedItem(id),saved=el.value;
     const edit=s=>{el.value=s;el.dispatchEvent(new Event('input',{bubbles:true}))};
     edit(value);
     const before=JSON.stringify(draft.history);f.requestSubmit();
     if(JSON.stringify(draft.history)!==before||!f.isConnected)throw Error('invalid '+id+' accepted');
     edit(saved);
   }
  },text);
 });
}
async function queries(page){
 await fresh(page,'lab','da','da/0/sql');
 await prop('P05 SQL stale, multi-statement, error, immutable pin',6,[fc.integer({min:-500,max:500}),fc.boolean()],async(n,during)=>{
  const q="SELECT "+n+" AS n, ';' AS marker; -- one ;";
  const input=page.locator('#query');
  await page.fill('#query',q);
  await act(page,'run').click();
  if(during)await input.fill(q+'x');
  await act(page,'attach').waitFor();
  if(!during)await input.fill(q+'x');
  assert.equal(await act(page,'resultCsv').isDisabled(),true);
  await act(page,'attach').click();
  assert.equal(await page.locator('#proofs pre').count(),0);
  await input.fill(q);assert.equal(await act(page,'resultCsv').isEnabled(),true);
  await act(page,'attach').click();
  const expected=await page.locator('.proof').textContent();
  assert.ok(expected.includes(q));
  for(const other of ['SELECT '+n+'; SELECT 42','SELECT no_such_column']){
   await input.fill(other);await act(page,'run').click();
   await page.locator('#results').filter({hasText:'Lỗi SQL'}).waitFor({timeout:15000});
   assert.equal(await act(page,'resultCsv').count(),0);
   assert.equal(await act(page,'attach').count(),0);
   assert.equal(await page.locator('.proof').textContent(),expected);
  }
  await page.reload();assert.equal(await page.locator('.proof').textContent(),expected);
  await page.click('#proofs summary');await act(page,'unpin:0').click();
 });
}
async function revisions(page){
 await prop('P06 distinct stable exports A/B/unsent C and restore',3,[note,note,note],async(a,b,c)=>{
  await deliveryFixture(page);
  await page.selectOption('[name=decisionExtra]',{index:3});
  // A timestamp alone would collide for repeated exports at the same instant.
  await page.evaluate(()=>{const now=Date.now();Date.now=()=>now});
  const files=[];
  for(const text of ['GIAO_A '+a,'GIAO_B '+b]){
   await page.fill('[name=auditNote]',text);
   await page.click('#submit');
   files.push(await saved(page,'download:da:0:0'));
   assert.ok(files.at(-1).body.includes(text));
   await act(page,'close').first().click();
  }
  await page.fill('[name=auditNote]','NHAP_C '+c);
  const draft=await saved(page,'draft');
  assert.ok(draft.body.includes('NHAP_C '+c));
  assert.equal(new Set([draft.file,...files.map(d=>d.file)]).size,3);
  await page.reload();
  await act(page,'report:da:0:0').click();
  assert.deepEqual(await saved(page,'download:da:0:0'),files[1]);
  await act(page,'close').first().click();
  await page.click('nav [href="#folder"]');
  await act(page,'report:da:0:1').click();
  assert.deepEqual(await saved(page,'download:da:0:1'),files[0]);
  await act(page,'edit:da:0:1').click();
  await act(page,'restoreWork:da:0:1').click();
  assert.equal(await page.inputValue('[name=auditNote]'),'GIAO_A '+a);
  await act(page,'report:da:0:0').click();
  assert.deepEqual(await saved(page,'download:da:0:0'),files[1]);
  await act(page,'close').first().click();
 });
}
async function marketing(page){
 await prop('P07 freeze before 72h reveal',6,[invalid,note,fc.integer({min:1,max:9999})],async (bad,text,n)=>{
  await fresh(page,'index','marketing','marketing');
  const panel=page.locator('[data-source="3"]');
  await page.click('[data-step="1"]');
  for(const k of ['s','m','forecast'])await page.fill('[name='+k+']',String(n));
  await page.fill('[name=note]',bad);
  await page.click('[data-step="2"]');assert.ok(await panel.isDisabled());
  await page.fill('[name=note]',text);
  await page.click('[data-step="2"]');assert.ok(await panel.isEnabled());
  const snap=await page.evaluate(()=>state.forecastSnapshot);
  assert.ok(snap.includes(text));
  await page.click('[data-step="1"]');await page.fill('[name=note]','Đã sửa');
  await page.click('[data-step="2"]');await page.reload();
  assert.equal(await page.evaluate(()=>state.forecastSnapshot),snap);
 });
}
async function carts(page){
 await fresh(page,'index','qa2','qa2');
 // E = fresh, R = non-free, A/B = free at exact threshold / above threshold.
 // Amounts above the threshold use two distinct representatives to test equality.
 const transitions=await page.evaluate(()=>{
  const src=document.querySelector('#source');
  const [run,reset]=src.querySelectorAll('button');
  const quote=(amount,method)=>{
   src.querySelector('input').value=amount;
   src.querySelector('select').selectedIndex=method;
   run.click();
  };
  const traces=[];
  for(const before of [null,299999,300000,300001,300002]){
   for(const now of [299999,300000,300001,300002]){
    for(const method of [0,1]){
     reset.click();
     if(before!==null)quote(before,0);
     quote(now,method);
     traces.push([before,now,method,state.runs.at(-1)]);
    }
   }
  }
  return traces;
 });
 for(const [before,now,method,row] of transitions){
  const fee=method===0?(now<300000?25000:0):(before===now&&now>=300000?20000:45000);
  assert.ok(row.includes('Phí '+fee+' đ'));
  assert.equal(row.endsWith(' · Giỏ mới'),before===null);
 }
 console.log('PASS P08 40 RC3 transition representatives');
 const op=fc.record({total:fc.constantFrom(299999,300000,300001),express:fc.boolean(),reset:fc.boolean()});
 await prop('P08 RC3 first click, reset and last twenty operations',32,[fc.array(op,{minLength:1,maxLength:30})],async seq=>{
  const pre=[{total:300000,express:false,reset:true},{total:300000,express:true},{total:300000,express:true}];
  const ops=pre.concat(seq);
  const expected=ops.map((op,i)=>{
   const prev=ops[i-1];
   const lower=op.total<300000;
   return op.express?(!op.reset&&!lower&&prev&&!prev.express&&prev.total===op.total?20000:45000):lower?25000:0;
  });
  const actual=await page.evaluate(ops=>{
   const src=document.querySelector('#source');
   const [run,reset]=src.querySelectorAll('button');
   for(const o of ops){
    if(o.reset)reset.click();
    src.querySelector('input').value=o.total;
    src.querySelector('select').selectedIndex=+o.express;
    run.click();
   }
   const rows=state.runs.slice(-Math.min(ops.length,20));
   return rows.map(s=>[Number(s.match(/Phí (\d+) đ/)[1]),s.endsWith(' · Giỏ mới')]);
  },ops);
  assert.deepEqual(actual,expected.map((fee,i)=>[fee,!!ops[i].reset]).slice(-20));
 });
 await prop('P09 RC3 cart evidence and reload',12,[fc.boolean(),fc.boolean(),fc.boolean(),fc.integer({min:0,max:22})],async(a,b,c,extra)=>{
  await fresh(page,'index','qa2','qa2');
  // X is another press on the same cart, not a new cart. Prefixes can age out.
  const ops=[...(a?['A']:[]),...(b?['B','X','X']:[]),...(c?['C','Y']:[]),...Array(extra).fill('X')];
  // When no initial cart was selected, create one at a different price.
  ops.unshift('Z');
  const runs=await page.evaluate(ops=>{
   const src=document.querySelector('#source');
   const [run,reset]=src.querySelectorAll('button');
   for(const op of ops){
    if(!['X','Y'].includes(op))reset.click();
    src.querySelector('input').value=op==='Z'?300001:['C','Y'].includes(op)?299999:300000;
    src.querySelector('select').selectedIndex=+['A','X','Y'].includes(op);
    run.click();
   }
   return state.runs;
  },ops);
  assert.equal(runs.length,Math.min(ops.length,20));
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>state.runs),runs);
  const feedback=await page.evaluate(()=>evidenceOf(state));
  const recent=ops.slice(-20).join('');
  for(const [letter,test] of [['A','A'],['B','BX'],['C','CY']])
    assert.equal(feedback.includes(letter+' ·'),!recent.includes(test));
 });
}
async function responsive(page){
 await prop('P10 no page overflow across widths',18,[width,fc.constantFrom('trial','home','da/0/brief','de/0/sql','ds/0/deliver')],async(w,route)=>{
  await page.setViewportSize({width:w,height:780});
  await page.goto(file('lab')+'#'+route);
  await page.waitForFunction(route=>location.hash==='#'+route&&document.querySelector('main>div,main>h1'),route);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+w+' '+route);
 });
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const fn of [invalidForms,queries,revisions,marketing,carts,responsive])if(!process.argv[2]||process.argv[2]===fn.name)await fn(page);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
