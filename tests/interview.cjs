'use strict';
// Run from WorkTrial after building the offline app. A fresh Chrome guest context
// for each scenario keeps synthetic interview records out of the demo profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {INTERVIEW_BANK}=require('../interview-more.js');
global.window=global;
require('../drills.js');
require('../python-tasks.js');
require('../skill-tasks.js');
require('../drills-more.js');require('../python-more.js');require('../skill-more.js');

const html=pathToFileURL(resolve(process.argv[2]||'../../../../WorkTrial-Data.html')).href;
const exams=[
 ['da',0,'da-1','py-1','visual-1'],
 ['de',1,'de-5','py-6','concept-2'],
 ['ds',2,'ds-7','py-9','ml-3']
];
const base=Date.UTC(2026,11,22,2,0,0);
for(const [role,start] of [['da',10],['de',15],['ds',20]])for(let i=0;i<5;i++){
 exams.push([role,i+3,role+'-'+[9,10,11,12,14][i],'py-'+(start+i),'ma-'+role+'-'+(i+1)])
}
const defense='Tôi sẽ thống nhất cửa sổ 7 ngày và chỉ so khách đủ thời gian, sau đó chốt lại lúc đủ 30 ngày.';
async function fit(page){
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on '+page.url());
}
async function pageFor(browser,width,[key,plan,sqlId]=exams[0]){
 const p=await browser.newPage({viewport:{width,height:820}});
 p.setDefaultTimeout(18000);
 p.errors=[];
 p.on('pageerror',e=>{p.errors.push(e.message);console.error(e.message.slice(0,210))});
 await p.clock.setFixedTime(base);
 await p.goto(html+'#interview/'+key);
 await p.waitForSelector('#startInterview');
 await fit(p);
 await p.selectOption('#testPlan',String(plan));
 await p.selectOption('#duration','45');
 await p.click('#startInterview');
 await p.getByText(DRILLS.find(d=>d.id===sqlId).title,{exact:false}).first().waitFor();
 assert.ok(await p.isVisible('#remaining'),'Countdown hidden on '+width+'px');
 assert.match(await p.innerText('#remaining'),/45:00/);
 return p
}
async function take(browser,exam,correct){
 const [key,plan,sqlId,pyId,analyticsId]=exam;
 const sql=DRILLS.find(d=>d.id===sqlId);
 const py=PY_TASKS.find(d=>d.id===pyId);
 const visual=SKILL_TASKS.find(d=>d.id===analyticsId);
 const scenario=INTERVIEW_BANK[key][plan];
 const p=await pageFor(browser,correct?1366:390,exam);
 try{
  await fit(p);
  await p.click('#commitRound');
  assert.match(await p.innerText('#mockOutput'),/hoàn thành/);
  await p.fill('#query',sql.sql);
  await p.click('#tryRound');
  await p.waitForSelector('#mockOutput table');
  await p.clock.setFixedTime(base+60000);
  await p.reload();
  await p.waitForSelector('#query');
  assert.equal(await p.inputValue('#query'),sql.sql,'SQL draft changed on reload');
  assert.match(await p.innerText('#remaining'),/44:00/);
  await p.click('#commitRound');
  await p.getByText(py.title,{exact:false}).first().waitFor();
  await fit(p);
  await p.fill('#query',py.solution);
  await p.click('#commitRound');
  await p.waitForSelector('#decision');
  await fit(p);
  await p.fill('#query',String(visual.value).replace('.',','));
  await p.selectOption('#decision',String(visual.correct));
  await p.click('#commitRound');
  await p.waitForSelector('#verdictPick');
  await fit(p);
  const pick=correct?scenario.correct:(scenario.correct+1)%3;
  await p.selectOption('#verdictPick',String(pick));
  await p.getByText(scenario.followups[pick],{exact:false}).first().waitFor();
  const text=key==='da'?defense:'Tôi sẽ đối chiếu nguồn, kiểm tra sai số và ghi nhận giới hạn của mẫu.';
  await p.fill('#defense',text);
  const other=(pick+1)%3;
  await p.selectOption('#verdictPick',String(other));
  assert.equal(await p.inputValue('#defense'),'','Draft carried over to a different challenge');
  assert.equal(await p.innerText('#challenge'),scenario.followups[other]);
  await p.fill('#defense','Nháp cho phương án khác.');
  await p.selectOption('#verdictPick',String(pick));
  assert.equal(await p.inputValue('#defense'),text);
  await p.reload();
  await p.waitForSelector('#defense');
  assert.equal(await p.inputValue('#defense'),text);
  assert.equal(await p.inputValue('#verdictPick'),String(pick));
  await p.selectOption('#verdictPick',String(other));
  assert.equal(await p.inputValue('#defense'),'Nháp cho phương án khác.');
  await p.selectOption('#verdictPick',String(pick));
  await p.click('#commitRound');
  await p.waitForSelector('#debrief');
  const report=await p.locator('#debrief').textContent();
  assert.ok(report.includes(scenario.feedback[pick]),'Feedback must match the selected response');
  assert.ok(report.includes(text),'Missing written defense in history');
  assert.ok(!report.includes('Nháp cho phương án khác.'),'Report included an unsubmitted answer');
  assert.ok(report.includes(scenario.rubric[0]),'Missing self-assessment criteria');
  await fit(p);
  await p.goto(html+'#paths/'+key);
  await p.getByText('1 phiên đã lưu',{exact:false}).first().waitFor();
  await p.reload();
  await p.getByText('1 phiên đã lưu',{exact:false}).first().waitFor();
  const scores=await p.innerText('main');
  if(correct)assert.match(scores,/100\/100/);
  else assert.match(scores,/75\/100/);
  assert.deepEqual(p.errors,[]);
  console.log('PASS',key,'4 rounds, reload, paths, feedback',correct?'correct':'incorrect');
 }finally{await p.close()}
}
async function expiry(browser){
 const p=await pageFor(browser,390);
 try{
  await p.fill('#query','SELECT 1');
  await p.clock.setFixedTime(base+4*60*60*1000);
  await p.waitForSelector('#debrief',{timeout:6000});
  assert.equal(await p.locator('#commitRound').count(),0);
  await p.reload();
  await p.goto(html+'#paths/da');
  await p.getByText('1 phiên đã lưu',{exact:false}).first().waitFor();
  assert.deepEqual(p.errors,[]);
  console.log('PASS deadline closed the session exactly once');
 }finally{await p.close()}
}
async function skip(browser){
 const p=await pageFor(browser,390);
 try{
  for(let i=0;i<3;i++)await p.click('#skipRound');
  const scenario=INTERVIEW_BANK.da[0];
  await p.selectOption('#verdictPick',String(scenario.correct));
  await p.fill('#defense',defense);
  await p.click('#skipRound');
  await p.waitForSelector('#debrief');
  assert.match(await p.innerText('#debrief'),/0\/100/);
  assert.equal(await p.locator('#debrief .check.miss').count(),4);
  assert.equal(await p.locator('#debrief [data-coach]').count(),0);
  assert.deepEqual(p.errors,[]);
  console.log('PASS skip all 4 rounds');
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const exam of exams)await take(browser,exam,true);
  await take(browser,exams[0],false);
  await skip(browser);
  await expiry(browser);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
