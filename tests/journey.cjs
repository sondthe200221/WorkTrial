'use strict';
// node tests/journey.cjs — isolated Chrome profiles and a temporary local server.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { once } = require('node:events');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const answers = require('./ba-example.json');
const { ba } = require('../roles/ba.js');
const story = '[A] ' + answers.story;
const otherStory = '[B] Cần chốt thời gian hủy với bộ phận kho.';
const staleStory = 'Lời nhắn đang soạn ở cửa sổ cũ';
const password = 'practice-only-2026';
const el = (p, action) => p.locator('[data-do="' + action + '"]');
const storyBox = p => p.locator('[name="story"]');
const sync = p => p.locator('#saved').filter({hasText:'Đã đồng bộ'}).waitFor();

async function signIn(page, username, action='register') {
  await el(page, action).click();
  const form=page.locator('#account');
  await form.locator('[name=username]').fill(username);
  await form.locator('[name=password]').fill(password);
  if (action==='register') await form.locator('[name=invite]').fill('demo-class');
  await form.locator('[type=submit]').click();
  await page.locator('#actions .mode').filter({hasText:username}).waitFor();
}

async function file(page, action) {
  const [download] = await Promise.all([page.waitForEvent('download'), el(page, action).click()]);
  return {name:download.suggestedFilename(),text:await readFile(await download.path(),'utf8')};
}

async function completeBA(page) {
  for (const [index, step] of ba.steps.entries()) {
    await page.locator('[data-step="'+index+'"]').click();
    for (const f of step.fields) {
      if(f.id==='story')continue;
      const input=page.locator('[name="'+f.id+'"]');
      const value=answers[f.id];
      if (f.type==='radio') await input.nth(f.options.indexOf(value)).check();
      else if(f.type==='select') await input.selectOption(value);
      else await input.fill(value);
    }
  }
  await page.locator('#submit').click();
  await page.locator('dialog[open]').filter({hasText:'100/100'}).waitFor();
  await sync(page);
}

async function run(){
  const {createWorkTrialServer}=await import('../server.mjs');
  const {createPlatform,createPostgresPlatform}=await import('../platform.mjs');
  const dataDir=await mkdtemp(join(tmpdir(),'worktrial-journey-'));
  let admin,scope;
  const opts={dataDir,invite:'demo-class'};
  if(process.env.WORKTRIAL_TEST_DATABASE_URL){
    const url=new URL(process.env.WORKTRIAL_TEST_DATABASE_URL);
    scope='wt_browser_'+require('crypto').randomBytes(10).toString('hex');
    admin=new (require('pg').Client)({connectionString:url.href});
    await admin.connect();
    await admin.query('CREATE SCHEMA '+scope);
    url.searchParams.set('options','-c search_path='+scope);
    opts.databaseUrl=url.href;
  }
  const platform=admin?await createPostgresPlatform(opts):createPlatform(opts);
  const server=createWorkTrialServer({platform});
  let browser;
  try{
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const home='http://127.0.0.1:'+server.address().port+'/index.html';
    browser=await chromium.launch({channel:'chrome',headless:true});
    const issues=[];
    async function newTab(ctx) {
      const p=await ctx.newPage();
      p.setDefaultTimeout(9000);
      p.on('pageerror',err=>issues.push(err.stack));
      await p.goto(home);
      return p;
    }
    const ctxA=await browser.newContext(), ctxB=await browser.newContext({viewport:{width:390,height:844}});
    const a=await newTab(ctxA), b=await newTab(ctxB);
    await Promise.all([signIn(a,'mai_01'),signIn(b,'binh-02')]);
    for(const page of [a,b]) {
      await page.locator('.shift[href="#ba"]').click();
      assert.equal(await storyBox(page).inputValue(),'');
    }
    await storyBox(a).fill(story);
    await storyBox(b).fill(otherStory);
    await Promise.all([sync(a),sync(b)]);
    for(const [p,expected] of [[a,story],[b,otherStory]]){
      await p.reload();
      assert.equal(await storyBox(p).inputValue(),expected);
    }
    console.log('PASS 2 accounts, registration, isolated drafts, reload');

    const stale=await newTab(ctxA);
    await stale.locator('.shift[href="#ba"]').click();
    assert.equal(await storyBox(stale).inputValue(),story);
    await completeBA(a);
    const submitted=await file(a,'snapshot');
    assert.ok(submitted.text.includes(story));
    assert.ok(submitted.text.includes(answers.acceptance));
    assert.match(submitted.text,/mai_01/);
    assert.match(submitted.text,/100\/100/);
    assert.match(submitted.text,/chờ nhận xét/i);
    await storyBox(stale).fill(staleStory);
    await stale.locator('#syncError').waitFor();
    assert.match(await stale.locator('#syncError').innerText(),/cửa sổ khác|xung đột/i);
    const draft=await file(stale,'export');
    assert.ok(draft.text.includes(staleStory));
    assert.notEqual(submitted.name,draft.name);
    await stale.close();
    console.log('PASS stale tab cannot overwrite submission, both versions export separately');

    await a.reload();
    await a.locator('.dayLinks a[href="#ba2"]').click();
    await el(a,'previous').click();
    const previous=a.locator('dialog[open]');
    assert.ok((await previous.innerText()).includes(story));
    assert.ok((await previous.innerText()).includes(answers.acceptance));
    await el(a,'close').click();
    await a.locator('a.logo').click();
    await el(a,'logout').click();
    await el(a,'login').waitFor();
    await a.locator('.shift[href="#ba"]').click();
    assert.equal(await storyBox(a).inputValue(),'');
    await a.locator('a.logo').click();
    await signIn(a,'binh-02','login');
    await a.locator('.shift[href="#ba"]').click();
    assert.equal(await storyBox(a).inputValue(),otherStory);
    await el(a,'history').click();
    assert.equal(await a.locator('dialog [data-entry]').count(),0);
    await el(a,'close').click();
    await a.locator('a.logo').click();
    await el(a,'logout').click();
    await signIn(a,'mai_01','login');
    await a.locator('.shift[href="#ba"]').click();
    await el(a,'history').click();
    assert.equal(await a.locator('dialog [data-entry]').count(),1);
    await a.locator('dialog [data-entry]').click();
    assert.equal((await file(a,'snapshot')).text, submitted.text);
    assert.deepEqual(issues,[]);
    console.log('PASS day 2 handoff, logout, shared device user switch, identical historical export');
  }finally{
    await browser?.close();
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    if(admin){
      await platform.close();
      try{await admin.query('DROP SCHEMA '+scope+' CASCADE')}finally{await admin.end()}
    }
    await rm(dataDir,{recursive:true,force:true});
  }
}
run().catch(err=>{console.error(err);process.exitCode=1});
