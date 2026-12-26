'use strict';
// Browser acceptance for the second decision and immutable evidence in independent shifts.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(resolve(process.argv[2]||'../../../../WorkTrial-Data.html')).href;
global.window=global;
require('../field-cases.js');
const all=FIELD_CASES,rows='#incidentList .drillRow';
const href=c=>'#cases/'+c.id;
const memo=c=>'Bằng chứng <em>gốc</em> '+c.id;
const count=(p,css)=>p.locator(css).count();
const read=(p,css)=>p.locator(css).first().innerText();
const select=(p,value)=>p.selectOption('#incidentPick',String(value));
async function fit(p){
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow on '+p.url())
}
async function submit(p,c,{sql,action,follow,verified,first=false}){
 const query=sql||c.sql,good=verified&&action===c.correct&&follow===c.answer;
 await p.fill('#query',query);await select(p,action);await p.fill('#incidentMemo',memo(c));
 if(first){
  await p.reload();await p.waitForSelector('#query');
  assert.equal(await p.inputValue('#query'),query);assert.equal(await p.inputValue('#incidentMemo'),memo(c));
  assert.equal(await p.inputValue('#incidentPick'),String(action))
 }
 await p.click('#incidentSubmit');
 await p.waitForFunction(()=>document.querySelector('#incidentAlert')?.textContent||document.querySelector('.drillsplit .check'));
 assert.equal(await read(p,'#incidentAlert'),'',c.id+' handoff failed');
 assert.equal(await count(p,'#query'),0);
 assert.equal(await read(p,'.drillsplit .check'),c.impacts[action]);
 assert.equal(await count(p,'.drillsplit .check.miss'),Number(action!==c.correct));
 assert.equal(await count(p,'.drillsplit p.copy em'),0);
 assert.equal(await read(p,'.drillsplit p.copy'),memo(c));
 const message=await read(p,'main');
 assert.ok(message.includes(c.arrival),c.id+' missing second event');
 if(verified)assert.match(message,/khớp trên hai tập/);
 else if(query==='SELECT '+c.expected)assert.match(message,/không còn khớp khi đổi mẫu/);
 else assert.match(message,/Sổ gốc/);
 await fit(p);
 const repair='Đối soát bản cập nhật '+c.id;
 await select(p,follow);await p.fill('#incidentMemo',repair);
 if(first){
  await p.reload();await p.waitForSelector('.drillsplit .check');
  assert.equal(await count(p,'#query'),0);assert.equal(await read(p,'.drillsplit pre'),query);
  assert.equal(await p.inputValue('#incidentMemo'),repair);
  assert.equal(await p.inputValue('#incidentPick'),String(follow))
 }
 await p.click('#incidentSubmit');await p.waitForSelector('#incidentResult');
 const status=await read(p,'#incidentResult > .check');
 assert.equal(status.includes('Đã qua kiểm tra tự động'),good,c.id);
 assert.equal(status.includes('Số liệu khớp'),verified,c.id);
 assert.equal(status.includes('Xử lý ban đầu phù hợp'),action===c.correct,c.id);
 assert.equal(status.includes('Cập nhật đúng theo tin mới'),follow===c.answer,c.id);
 const report=await read(p,'#incidentResult');
 for(const line of [c.choices[action],c.follow[follow],c.impacts[action],repair,c.check])assert.ok(report.includes(line),c.id+' '+line);
 await fit(p)
}
async function switchCase(p){
 const first=all[0],second=all.at(-1);
 await p.click('main a[href="'+href(first)+'"]');
 await p.click('#incidentSubmit');
 assert.match(await read(p,'#incidentAlert'),/Chọn một phương án/);
 await select(p,0);await p.fill('#incidentMemo','Kiểm tra kết quả');
 await p.fill('#query','SELECT 1, 2');
 await p.click('#incidentSubmit');await p.waitForSelector('#incidentSubmit:enabled');
 assert.match(await read(p,'#incidentAlert'),/một dòng và một cột/);
 await p.fill('#query','SELECT 11');await p.click('#incidentRun');
 await p.waitForSelector('#incidentOutput td');assert.equal(await read(p,'#incidentOutput td'),'11');
 const slow='WITH RECURSIVE t(i) AS (SELECT 0 UNION ALL SELECT i+1 FROM t WHERE i<50000000) SELECT max(i) FROM t';
 await p.fill('#query',slow);assert.equal(await count(p,'#incidentOutput td'),0);
 await p.click('#incidentSubmit');await p.waitForSelector('#incidentSubmit:disabled');
 await p.click('main a[href="#cases"]');
 await p.click('main a[href="'+href(second)+'"]');
 await p.waitForSelector('#query');
 assert.equal(await p.inputValue('#query'),'');assert.equal(await p.inputValue('#incidentMemo'),'');
 await p.fill('#query','SELECT 17');await p.click('#incidentRun');await p.waitForSelector('#incidentOutput td');
 assert.equal(await read(p,'#incidentOutput td'),'17');
 await p.goto(base+href(first));await p.waitForSelector('#query');assert.equal(await p.inputValue('#query'),slow);
 assert.equal(await count(p,'#incidentResult,.drillsplit .check'),0);
 console.log('PASS invalid scalar, stale preview, SQL cancellation, isolated drafts')
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,160))});p.setDefaultTimeout(18000);
 await p.goto(base);await p.click('.pathway[href="#cases"]');await p.waitForSelector(rows);
 assert.equal(all.length,15);assert.equal(await count(p,rows),15);await fit(p);
 for(const role of ['da','de','ds']){
  await p.selectOption('#incidentRole',role);assert.equal(await count(p,rows),5);
  assert.equal(await count(p,rows+'[href^="#cases/incident-'+role+'-"]'),5)
 }
 await p.selectOption('#incidentRole','');
 await p.fill('#incidentSearch',all[0].title);assert.equal(await count(p,rows),1);
 await p.fill('#incidentSearch','');
 await switchCase(p);
 for(const [i,c] of all.entries()){
  if(i===5)await p.setViewportSize({width:1366,height:820});
  if(i===10)await p.setViewportSize({width:390,height:844});
  await p.goto(base+href(c));await p.waitForSelector('#query');await fit(p);
  if(i%5===0){
   await submit(p,c,{action:(c.correct+1)%3,follow:1-c.answer,verified:true,first:true});
   await p.click('#incidentRetry');await p.waitForSelector('#query');
   assert.equal(await p.inputValue('#query'),c.sql);
   await submit(p,c,{sql:'SELECT -1',action:c.correct,follow:c.answer,verified:false});
   await p.click('#incidentRetry')
  }
  const constant='SELECT '+c.expected;
  await submit(p,c,{sql:constant,action:c.correct,follow:c.answer,verified:false});
  await p.click('#incidentRetry');await p.waitForSelector('#query');
  assert.equal(await p.inputValue('#query'),constant);
  await submit(p,c,{action:c.correct,follow:c.answer,verified:true});
  await p.reload();await p.waitForSelector('#incidentResult');
  await p.getByText('Xem bản trước',{exact:true}).click();
  assert.match(await read(p,'#incidentResult details .check'),/chưa được chứng minh/);
  assert.equal(await p.locator('#incidentResult details details pre').first().textContent(),constant);
  assert.equal(await p.locator('#incidentResult > details pre').first().textContent(),c.sql);
  await fit(p);console.log('PASS',c.id)
 }
 await p.goto(base+'#cases');await p.waitForSelector(rows);await p.selectOption('#incidentProgress','Đã kiểm tra');
 assert.equal(await count(p,rows),15);
 assert.match(await read(p,'.practiceBar'),/15\/15/);
 await p.selectOption('#incidentProgress','Cần sửa');assert.equal(await count(p,rows),0);
 await p.click('main a[href="#cases/projects"]');await p.waitForSelector('#cards .card');
 assert.equal(await count(p,'#cards .card'),3);await fit(p);
 assert.deepEqual(errors,[]);console.log('PASS 15 shifts, two data samples, two decisions, history, progress, three long projects')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
