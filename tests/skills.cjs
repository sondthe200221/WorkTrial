'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const online=process.argv.includes('--live');
const url=online?'http://127.0.0.1:4273/':pathToFileURL(resolve(process.argv[2]||'../../../../WorkTrial-Data.html')).href;
global.window=global;
require('../drills.js');require('../python-tasks.js');require('../skill-tasks.js');
require('../drills-more.js');require('../python-more.js');require('../skill-more.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:800}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
 p.setDefaultTimeout(15000);
 await p.goto(url);await p.waitForSelector('.pathways');assert.equal(await p.locator('.pathway').count(),4);
 const click=s=>p.locator(s).first().click();
 await click('.pathway[href="#practice"]');
 await p.waitForSelector('.drillRow');
 assert.equal(await p.locator('.drillRow').count(),102);
 const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
 await fit();
 const submit=async ok=>{
  await click('[data-act=grade]');
  await p.waitForFunction(()=>document.querySelector('#verdict').classList.contains('check')||!!document.querySelector('#verdict').textContent&&!document.querySelector('[data-act=grade]').disabled);
  assert.equal(await p.locator('#verdict').getAttribute('class'),ok?'check':'check miss',await p.innerText('#verdict'))
 };
 await click('[data-track=sql]');await click('[href="#practice/da-1"]');
 await p.fill('#query','SELECT 1');await submit(false);
 await p.fill('#query',DRILLS.find(d=>d.id==='da-1').sql);await submit(true);
 await click('[data-act=bookmark]');
 await p.reload();await p.waitForSelector('#past');assert.match(await p.innerText('#past'),/2 lần nộp/);
 console.log('SQL OK');
 for(const d of PY_TASKS){
  await p.goto(url+'#practice/'+d.id);
  await p.waitForSelector('#query');
  if(d.id==='py-1'){
   await p.fill('#query','def solve(rows):\n    return 0');await submit(false)
  }
  await p.fill('#query',d.solution);await submit(true);
 }
 console.log('Python/algorithm OK');
 await p.setViewportSize({width:390,height:844});
 for(const d of SKILL_TASKS){
  await p.goto(url+'#practice/'+d.id);await p.waitForSelector('#decision');
  await p.fill('#query',String(d.value));
  await p.selectOption('#decision',String((d.correct+1)%3));await submit(false);
  await p.selectOption('#decision',String(d.correct));await submit(true);await fit()
 }
 console.log(SKILL_TASKS.length,'analytical tasks OK');
 await p.goto(url+'#practice');await p.waitForSelector('.drillRow');await fit();
 await click('[data-track=visual]');assert.equal(await p.locator('.drillRow').count(),9);
 await click('.drillRow');await p.waitForSelector('.chart');await click('.returnShift a');await p.waitForSelector('.steps');await fit();
 if(online){
  await p.goto(url+'#da/0/chat');await p.waitForSelector('#aiStatus[data-state=online]');
  for(const [i,q] of ['Nếu cùng đơn có hai dòng cùng SKU, em có nên bỏ một dòng cùng SKU trong đơn không?','Thế phân biệt chúng bằng cột nào?'].entries()){
   await p.fill('#ask textarea',q);await click('#ask button[type=submit]');
   await p.waitForFunction(n=>document.querySelectorAll('#chatLog .chat-answer').length>=n,i+1,{timeout:81000});
   assert.match(await p.locator('#chatLog .chat-answer').last().innerText(),/line_no/)
  }
  console.log('live Qwen through UI OK')
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
