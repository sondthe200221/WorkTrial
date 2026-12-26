'use strict';
// Guest mode. Build an isolated offline file so data and caches never touch a live demo.
const fc=require('fast-check');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const {mkdtemp,readFile,rm}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {resolve,join}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const seed=Number(process.env.FC_SEED||231113);
const runs=Number(process.env.FC_RUNS||5);
assert.ok(Number.isSafeInteger(seed)&&Number.isSafeInteger(runs)&&runs>0);
assert.ok(!process.env.FC_ONLY||['P11','P12','P13'].includes(process.env.FC_ONLY));
// Two tabs cache the same initial value and propose different new values.
// A bounded model of getItem/check followed by setItem, not a browser race test.
function exploreWrites(){
 const schedules=[];
 function visit(done){
  if(done.length===4){schedules.push(done);return}
  for(const tab of ['A','B'])if(done.split(tab).length<=2)visit(done+tab);
 }
 visit('');
 const lost=[];
 for(const schedule of schedules){
  let stored='initial';
  const seen=new Map(),writes=[];
  for(const tab of schedule){
   if(!seen.has(tab))seen.set(tab,stored);
   else if(seen.get(tab)==='initial'){stored=tab;writes.push(tab)}
  }
  if(writes.length===2)lost.push(schedule);
  else assert.deepEqual(writes,[schedule[0]]);
 }
 assert.equal(schedules.length,6);
 assert.deepEqual(lost,['ABAB','ABBA','BAAB','BABA']);
 console.log('P11 model: 2 serial schedules safe, 4 overlapping schedules admit lost updates');
}
const widths=fc.oneof(fc.constantFrom(320,360,390,768,1366),fc.integer({min:320,max:1536}));
const phrase=fc.array(fc.constantFrom('phí','đơn hàng','📦','<em>','"A&B"','đổi giỏ','↓','ế','\n'),{minLength:1,maxLength:8}).map(a=>a.join(' ')+' xong');
const shuffle=items=>fc.shuffledSubarray(items,{minLength:items.length,maxLength:items.length});
async function fits(page){
 const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].map(e=>e.scrollWidth-e.clientWidth));
 assert.ok(overflow.every(x=>x<=1),'Tràn ngang '+overflow);
}
async function download(page,button){
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-do="'+button+'"]')]);
 return {name:file.suggestedFilename(),text:(await readFile(await file.path(),'utf8')).replace(/\r\n/g,'\n')};
}
async function stale(ctx,home,[clear,body,edits]){
 const a=await ctx.newPage(),b=await ctx.newPage();
 const story='[name=story]',seconds='[name=seconds]';
 await a.goto(home+'#ba');
 await a.fill(story,'Cũ '+body);
 await b.goto(home+'#ba');
 assert.equal(await b.inputValue(story),'Cũ '+body);
 const expected=clear?'':'Mới '+body;
 if(clear){
  for(const action of ['history','reset','clear'])await a.click('[data-do='+action+']');
  await a.locator('dialog[open]').waitFor({state:'hidden'});
 }else await a.fill(story,expected);
 for(const n of edits){
  await b.fill(seconds,''+n);
  await b.locator('#syncError').waitFor();
  assert.equal(await b.evaluate(async()=>{
   Progress.refreshGuest('ba');
   return Progress.flush();
  }),false,'Tab cũ không được báo đã lưu');
  assert.equal(await b.inputValue(seconds),''+n);
  await a.reload();
  assert.equal(await a.inputValue(story),expected);
  assert.equal(await a.inputValue(seconds),'');
 }
 assert.ok((await download(b,'export')).text.includes(''+edits.at(-1)));
 await fits(b);
}
async function revisions(ctx,home,[words,order,width]){
 const p=await ctx.newPage();
 await p.goto(home+'#qa2');
 const [A,B,C,note]=words.map((s,i)=>'Lượt '+i+' '+s);
 const values={...require('./followup-examples.json').qa2,memo:A};
 const steps=await p.evaluate(()=>window.CASES.qa2.steps.map(s=>s.fields));
 for(const [i,fields] of steps.entries()){
  await p.click('[data-step="'+i+'"]');
  for(const f of fields){
   const el=p.locator('[name="'+f.id+'"]'),v=values[f.id];
   if(f.type==='select')await el.selectOption(v);
   else if(f.type==='radio'||f.type==='checkboxes'){
    for(const item of [].concat(v))await el.nth(f.options.indexOf(item)).check();
   }else await el.fill(String(v));
  }
 }
 const memo=p.locator('[name=memo]');
 const submit=async()=>{
  await p.click('#submit');
  await p.locator('dialog[open]').waitFor();
  await fits(p);
  const file=await download(p,'snapshot');
  await p.click('dialog [data-do=close]');
  return file;
 };
 const first=await submit();
 assert.ok(first.text.includes(A));
 await p.click('[data-step="1"]');
 await memo.fill(B);
 await p.fill('#revisionNote',note);
 const second=await submit();
 assert.notEqual(first.name,second.name);
 assert.ok(second.text.includes(B)&&second.text.includes(note));
 await memo.fill(C);
 await p.setViewportSize({width,height:844});
 await p.reload();
 await fits(p);
 for(const index of order){
  assert.equal(await memo.inputValue(),C);
  await p.click('[data-do=history]');
  await p.click('[data-entry="'+index+'"]');
  await fits(p);
  assert.deepEqual(await download(p,'snapshot'),[second,first][index]);
  await p.click('dialog [data-do=close]');
 }
 assert.equal(await memo.inputValue(),C);
 assert.equal(await p.inputValue('#revisionNote'),'');
 assert.ok((await download(p,'export')).text.includes(C));
}
const tasks=[[101,105,109,111],[101,109,111],[102,112],[107,112],[204,206]];
async function embedded(ctx,home,[length,orders]){
 const p=await ctx.newPage();
 await p.goto(home);
 const card=p.locator('.shift[href="#operations"]');
 await card.click();
 const frame=p.frameLocator('iframe'),click=s=>frame.locator(s).first().click();
 for(const [i,ids] of orders.slice(0,length).entries()){
  if(i)await click('[data-action=next]');
  for(const n of ids)await click('[data-id=DH'+n+']');
  await click('#send');
  await frame.locator('dialog[open]').waitFor();
 }
 if(length===5)await click('dialog [data-action=history]');
 assert.ok((await frame.locator('#progress').innerText()).includes(length+' / 5'));
 await click('dialog [data-action=close]');
 await click('header a');
 for(let i=0;i<2;i++){
  if(i)await p.reload();
  assert.ok((await card.innerText()).includes(length+'/5 bài'));
  assert.equal(await card.evaluate(e=>e.classList.contains('submitted')),length===5);
  await fits(p);
 }
 if(length===5){
  assert.match((await download(p,'portfolio')).text,/DH206/);
  await p.click('.shift[href="#operations2"]');
  await p.click('[data-do=previous]');
  assert.match(await p.innerText('dialog'),/DH206/);
  await fits(p);
 }
}
(async()=>{
 const folder=await mkdtemp(join(tmpdir(),'worktrial-properties-'));
 let browser;
 try{
  if(!process.env.FC_ONLY||process.env.FC_ONLY==='P11')exploreWrites();
  const file=join(folder,'test.html');
  execFileSync(process.execPath,[resolve(__dirname,'../build-offline.mjs'),file]);
  browser=await chromium.launch({channel:'chrome'});
  async function check(id,arb,work,examples){
   if(process.env.FC_ONLY&&process.env.FC_ONLY!==id)return;
   console.log(id,'seed',seed,'generated',runs,'examples',examples.length);
   await fc.assert(fc.asyncProperty(widths,arb,async(width,args)=>{
    const ctx=await browser.newContext({viewport:{width,height:844}});
    ctx.setDefaultTimeout(7000);
    const errors=[];
    ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    try{
     await work(ctx,pathToFileURL(file).href,args);
     assert.deepEqual(errors,[]);
    }finally{await ctx.close()}
   }),{seed,numRuns:runs+examples.length,examples,verbose:true,endOnFailure:process.env.FC_FAST==='1'});
   console.log('PASS',id);
  }
  await check('P11',fc.tuple(fc.boolean(),phrase,fc.uniqueArray(fc.integer({min:1000,max:9999}),{minLength:1,maxLength:4})),stale,
   [[320,[true,'Cập nhật',[1299,4321]]],[1366,[false,'Thay đổi',[9876]]]]);
  await check('P12',fc.tuple(fc.tuple(phrase,phrase,phrase,phrase),shuffle([0,1]),widths),revisions,
   [[320,[['Xem lại','Đã sửa','Cần sửa','Lý do'],[1,0],1366]]]);
  await check('P13',fc.tuple(fc.integer({min:1,max:5}),fc.tuple(...tasks.map(shuffle))),embedded,
   [[320,[5,tasks]],[1366,[2,tasks]]]);
 }finally{await browser?.close();await rm(folder,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
