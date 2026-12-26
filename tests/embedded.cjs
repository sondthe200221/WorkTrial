'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage();
  p.setDefaultTimeout(6500);
  const issues=[];
  p.on('pageerror',err=>issues.push(err.message));
  await p.goto(pathToFileURL(require('node:path').resolve(process.argv[2]||'WorkTrial.html')).href);
  await p.click('.shift[href="#operations"]');
  const ops=p.frameLocator('iframe'),click=s=>ops.locator(s).first().click();
  for(const [i,ids] of [[101,105,109,111],[101,109,111],[102,112],[107,112],[204,206]].entries()){
    if(i)await click('[data-action=next]');
    for(const n of ids)await click('[data-id=DH'+n+']');
    await click('#send');
    await ops.locator('dialog[open]').waitFor();
  }
  await click('dialog [data-action=history]');
  assert.match(await ops.locator('#progress').innerText(),/5 \/ 5/);
  await click('dialog [data-action=close]');
  await click('header a');
  await p.waitForSelector('.submitted[href="#operations"]');
  const pick=p.waitForEvent('download');
  await p.click('[data-do=portfolio]');
  const saved=await require('fs/promises').readFile(await (await pick).path(),'utf8');
  assert.match(saved,/DH206/);
  await p.click('.shift[href="#operations2"]');
  await p.click('[data-do=previous]');
  assert.match(await p.innerText('dialog'),/DH206/);
  assert.deepEqual(issues,[]);
  console.log('PASS standalone operations, 5 tasks, portfolio and day 2');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
