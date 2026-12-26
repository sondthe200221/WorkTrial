'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {once}=require('node:events');
const {randomBytes}=require('node:crypto');
const {join}=require('node:path'),fs=require('node:fs/promises');
(async()=>{
 const {createWorkTrialServer}=await import('../server.mjs');
 const {createPlatform,createPostgresPlatform}=await import('../platform.mjs');
 const dataDir=await fs.mkdtemp(join(require('node:os').tmpdir(),'worktrial-team-'));
 const scope='wt_team_'+randomBytes(8).toString('hex');
 let admin,platform,server,browser;
 try{
  if(process.env.WORKTRIAL_TEST_DATABASE_URL){
    const url=new URL(process.env.WORKTRIAL_TEST_DATABASE_URL);
    admin=new (require('pg').Client)({connectionString:url.href});await admin.connect();
    await admin.query('CREATE SCHEMA '+scope);
    url.searchParams.set('options','-c search_path='+scope);
    platform=await createPostgresPlatform({databaseUrl:url.href,invite:''});
  }else platform=createPlatform({dataDir,invite:''});
  server=createWorkTrialServer({platform});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({channel:'chrome'});
  const errors=[];
  const click=(p,action)=>p.locator('[data-act="'+action+'"]').first().click();
  const password='only-for-test-009';
  async function signup(name){
   const p=await browser.newPage();p.setDefaultTimeout(6500);
   p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
   await click(p,'register');await p.fill('[name=username]',name);
   await p.fill('[name=password]',password);await p.fill('[name=confirm]',password);
   await p.click('#auth .primary');await p.waitForSelector('header .user');
   return p;
  }
  const a=await signup('lan_test'),b=await signup('mai_test');
  await a.click('nav [href="#person"]');await a.fill('[name=name]','Lan');await a.selectOption('[name=target]','ds');await a.click('#prefs button');
  await click(a,'password');
  await a.fill('[name=password]',password);await a.fill('[name=newPassword]',password+'-changed');await a.fill('[name=confirm]',password+'-changed');
  await a.click('#auth .primary');await a.waitForSelector('#prefs');await a.waitForSelector('#auth',{state:'hidden'});
  await click(a,'logout');await a.waitForSelector('[data-act=login]');
  await click(a,'login');await a.fill('[name=username]','lan_test');await a.fill('[name=password]',password+'-changed');await a.click('#auth .primary');
  await a.waitForSelector('header .user');assert.match(await a.innerText('header .user'),/Lan/);
  await a.click('nav [href="#trial"]');await click(a,'choose:0');await click(a,'trace:da');
  assert.match(await a.innerText('dialog'),/103.442.830/);await click(a,'close');await click(a,'sim:de');await click(a,'choose:0');await click(a,'trace:de');
  assert.match(await a.innerText('dialog'),/182.000/);await click(a,'close');await click(a,'sim:ds');await click(a,'choose:0');await click(a,'trace:ds');
  assert.match(await a.innerText('dialog'),/1.400.000/);await click(a,'close');
  await a.goto(url+'#da/0/sql');
  const ex=require('./da.json')[0];
  await a.fill('#query',ex.query);await click(a,'run');await click(a,'attach');
  await a.click('.tabs a[href="#da/0/deliver"]');
  for(const [k,v] of Object.entries(ex.values))await a.fill('[name="'+k+'"]',v);
  await a.fill('[name=reason]','Đã kiểm tra đơn giao thành công trong hai tuần.');
  await a.selectOption('[name=decisionExtra]',{index:2});
  await a.click('#submit');await a.waitForSelector('.consequence');await click(a,'close');
  await a.click('nav [href="#team"]');await click(a,'share');
  await a.fill('[name=to]','mai_test');await a.fill('[name=note]','Đối chiếu giúp mình.');
  await a.click('#peer .primary');await a.waitForSelector('#peer',{state:'hidden'});
  await b.click('nav [href="#team"]');await b.waitForSelector('#inbox details');
  assert.ok((await b.textContent('#inbox')).includes(ex.query));
  await click(b,'reply:0');await b.fill('[name=note]','Xem lại số liệu trước khi hoàn.');await b.click('#peer .primary');await b.waitForSelector('#peer',{state:'hidden'});
  await click(a,'refresh');await a.waitForSelector('#inbox details');assert.match(await a.textContent('#inbox'),/trước khi hoàn/);
  await a.reload();await a.waitForSelector('#inbox details');
  assert.deepEqual(errors,[]);console.log('PASS '+platform.storage+' · profile, password, login, three data traces, submission, peer handoff and reply');
 }finally{
  await browser?.close();if(server?.listening)await new Promise(r=>server.close(r));await platform?.close();
  if(admin){try{await admin.query('DROP SCHEMA IF EXISTS '+scope+' CASCADE')}finally{await admin.end()}}
  await fs.rm(dataDir,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1})
