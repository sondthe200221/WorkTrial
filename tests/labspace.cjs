'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs/promises');
const base=pathToFileURL(resolve(process.argv[2]||'../../../../WorkTrial-Data.html')).href;
global.window=global;require('../lab-projects.js');
require('../lab-more.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:840}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))});
 p.setDefaultTimeout(12000);
 await p.goto(base);await p.waitForSelector('.pathways');
 if(process.env.WT_SCREEN)await p.screenshot({path:resolve(process.env.WT_SCREEN,'home.png')});
 await p.click('.pathway[href="#labspace"]');await p.waitForSelector('#labList .card');
 assert.equal(await p.locator('#labList .card').count(),18);
 await p.selectOption('#labFilter','mini');assert.equal(await p.locator('#labList .card').count(),9);
 for(const d of LAB_PROJECTS){
  await p.goto(base+'#labspace/'+d.id);await p.waitForSelector('#labBook');
  await p.click('#runLabSql');await p.waitForSelector('#labSqlOut table');
  await p.click('#runLabPy');await p.waitForSelector('#labPyOut pre');
  await p.fill('#labNote','Giới hạn báo cáo '+d.id);
  await p.locator('#labReview input').first().check();
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('#exportLab')]);
  const txt=await fs.readFile(await download.path(),'utf8');assert.ok(txt.includes('Giới hạn báo cáo '+d.id)&&txt.includes(d.starter));
  await p.reload();await p.waitForSelector('#labBook');
  assert.equal(await p.inputValue('#labNote'),'Giới hạn báo cáo '+d.id);
  assert.equal(await p.locator('#labReview input').first().isChecked(),true);
  assert.equal(await p.locator('#labSqlOut table').count(),0);
  console.log('PASS',d.id)
 }
 await p.setViewportSize({width:390,height:844});
 await p.fill('#labSql',"SELECT 'Kỳ 1' AS label, 5 AS n UNION ALL SELECT 'Kỳ 2', 8");await p.click('#runLabSql');
 await p.waitForSelector('#labSqlOut .chart');
 await p.selectOption('#labInput','sql');
 await p.fill('#labPy','def solve(rows):\n    return sum(x[1] for x in rows)');await p.click('#runLabPy');
 await p.waitForSelector('#labPyOut pre');assert.equal(await p.innerText('#labPyOut pre'),'13');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
 await p.fill('#labSql','SELECT 0');assert.equal(await p.locator('#labPyOut pre,#labSqlOut table').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS mobile chart, chained SQL → Python and invalidation')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
