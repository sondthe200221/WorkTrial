'use strict';
// Run node tests/day2.cjs [path/to/WorkTrial.html] in an isolated Chrome profile.
const {chromium}=require('playwright');
const {readFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const examples=require('./followup-examples.json');
const home=pathToFileURL(process.argv[2]?resolve(process.argv[2]):resolve(__dirname,'../index.html')).href;
const mobile={width:390,height:844},desktop={width:1366,height:768};

async function fits(p){
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(overflow<=1,'Tràn ngang '+overflow+' px ở '+p.url());
}

async function exportText(p,action){
  const download=p.waitForEvent('download');
  await p.locator('[data-do="'+action+'"]').click();
  const file=await download;
  return {name:file.suggestedFilename(),content:await readFile(await file.path(),'utf8')};
}

async function testSources(p,role){
  if(role==='analyst2'){
    await p.click('[data-source="sql"]');
    await p.fill('#sql','SELECT SUM(on_time) AS net FROM scans s WHERE rev=(SELECT MAX(rev) FROM scans WHERE batch=s.batch)');
    await p.click('#runSql');
    await p.getByRole('cell',{name:'25',exact:true}).waitFor({timeout:15000});
  }
  if(role==='qa2'){
    const quote=async(method,fee)=>{
      await p.getByLabel('Phương thức giao').selectOption(method);
      await p.getByRole('button',{name:'Xem phí RC3'}).click();
      assert.ok((await p.locator('#source [role=status]').innerText()).includes('Phí '+fee+' đ'));
    };
    await quote('Hỏa tốc',45000);
    await p.getByRole('button',{name:'Tạo giỏ mới'}).click();
    await quote('Tiêu chuẩn',0);
    await quote('Hỏa tốc',20000);
    await p.getByRole('button',{name:'Tạo giỏ mới'}).click();
    await p.getByLabel('Tiền hàng (đ)').fill('299999');
    await quote('Tiêu chuẩn',25000);
    await quote('Hỏa tốc',45000);
  }
  await p.click('[data-source=team]');
  await p.locator('#source summary').first().click();
  await p.locator('#source details[open] p').first().waitFor();
}

async function shift(p,role,sample){
  await p.setViewportSize(mobile);
  await p.click('a[href="#'+role+'"]');
  await p.click('[data-do=previous]');
  assert.match(await p.innerText('dialog'),/chưa nộp/i);
  await p.click('dialog [data-do=close]');
  await testSources(p,role);
  await fits(p);
  const steps=await p.evaluate(id=>window.CASES[id].steps.map(s=>s.fields),role);
  for(const [i,fields] of steps.entries()){
    await p.click('[data-step="'+i+'"]');
    for(const field of fields){
      const el=p.locator('[name="'+field.id+'"]');
      assert.ok(Object.hasOwn(sample,field.id),field.id);
      if(field.type==='select')await el.selectOption(sample[field.id]);
      else await el.fill(sample[field.id]);
    }
    await fits(p);
  }
  const memo=p.locator('[name=memo]');
  await p.reload();
  assert.equal(await memo.inputValue(),sample.memo);
  await memo.fill('?');
  await p.click('#submit');
  await p.locator('#step [role=alert]').waitFor();
  await memo.fill(sample.memo);
  await p.click('#submit');
  const dialog=p.locator('dialog[open]');
  assert.match(await dialog.innerText(),/100\s*\/\s*100/);
  assert.ok(await dialog.locator('li').count()>=2,'Thiếu câu hỏi phản biện');
  await dialog.locator('.submittedWork summary').click();
  assert.ok((await dialog.innerText()).includes(sample.memo));
  await fits(p);
  const submitted=await exportText(p,'snapshot');
  for(const phrase of [role,sample.memo,'chờ nhận xét','100/100','Xác nhận với đồng nghiệp']){
    assert.ok(submitted.content.includes(phrase),'Tệp thiếu '+phrase);
  }
  if(role==='qa2')assert.match(submitted.content,/Giỏ 2 · Hỏa tốc · 300000 đ · Phí 20000 đ/);
  if(role==='analyst2')assert.match(submitted.content,/SUM\(on_time\)[\s\S]*net\s+25/);
  await p.click('dialog [data-do=close]');
  await memo.fill('Bản mới chưa nộp');
  const draft=await exportText(p,'export');
  assert.notEqual(submitted.name,draft.name);
  assert.ok(draft.content.includes('Bản mới chưa nộp'));
  await p.setViewportSize(desktop);
  await p.reload();
  await fits(p);
  assert.equal(await memo.inputValue(),'Bản mới chưa nộp');
  await p.click('[data-do=history]');
  await p.click('[data-entry="0"]');
  assert.deepEqual(await exportText(p,'snapshot'),submitted);
  await p.click('dialog [data-do=close]');
  await p.click('.logo');
  await p.locator('a.submitted[href="#'+role+'"]').waitFor();
  console.log('PASS',role,'mobile, reload, feedback, evidence, immutable handover');
}

async function conflict(browser,clear){
  const ctx=await browser.newContext({viewport:desktop});
  try{
    const a=await ctx.newPage(),b=await ctx.newPage();
    ctx.setDefaultTimeout(6000);
    await a.goto(home+'#ba');
    await a.fill('[name=story]','Bản cũ');
    await b.goto(home+'#ba');
    assert.equal(await b.inputValue('[name=story]'),'Bản cũ');
    if(clear){
      await a.click('[data-do=history]');
      await a.click('[data-do=reset]');
      await a.click('[data-do=clear]');
      await a.locator('dialog[open]').waitFor({state:'hidden'});
      assert.equal(await a.inputValue('[name=story]'),'');
    }else await a.fill('[name=story]','Bản đã duyệt');
    await b.fill('[name=seconds]','1800');
    await b.locator('#syncError').waitFor();
    const draft=await exportText(b,'export');
    assert.ok(draft.content.includes('1800'));
    await a.reload();
    assert.equal(await a.inputValue('[name=story]'),clear?'':'Bản đã duyệt');
    assert.equal(await a.inputValue('[name=seconds]'),'');
    console.log('PASS offline stale tab after',clear?'deletion':'edit');
  }finally{await ctx.close()}
}

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const p=await browser.newPage({viewport:mobile}),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(6000);
   await p.goto(home);
   await p.locator('.shift').first().waitFor();
   await fits(p);
   assert.equal(await p.locator('.shift').count(),10);
   for(const [role,sample] of Object.entries(examples)){
     try{await shift(p,role,sample)}
     catch(err){console.error(role,err);process.exitCode=1;await p.goto(home);await p.reload()}
   }
   assert.deepEqual(errors,[]);
   await conflict(browser,false);
   await conflict(browser,true);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
