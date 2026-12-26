'use strict';
// node tests/lab.cjs [path/to/WorkTrial.html | http://127.0.0.1:4273/]
// Uses a new guest context. No accounts, uploads, or server data are required.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFile}=require('node:fs/promises');
const input=process.argv[2]||resolve(__dirname,'../lab.html');
const home=/^(file|https?):\/\//i.test(input)?new URL(input):pathToFileURL(resolve(input));
home.hash='';
const mobile={width:390,height:844},desktop={width:1366,height:768};
// Independently verified sentinel values, including deviations that cancel in the grand total.
const checkpoints={
  da:[[2,537,16146000,143748000],[4,296,51429250,30.55],[3,'DH18532','DH18884',7000,-7000,14000]],
  de:[[1,3,126,54,93],[12,1506,797238000,-13065000],[12,-91000,91000,182000]],
  ds:[[3,950,750,23.53],[1,200,250,5,1.35,8.65],[1,20,32,2.37,1400000]]
};
const act=(root,action)=>root.locator('[data-act="'+action+'"]');
const norm=s=>s.replace(/\s+/g,' ').trim();
const includes=(actual,expected)=>assert.ok(norm(actual).includes(norm(expected)),'Thiếu nội dung '+expected.slice(0,115));
const matrix=where=>where.locator('tr').evaluateAll(rows=>rows.map(r=>[...r.cells].map(c=>c.textContent)));
async function fits(page){
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
    .map(el=>el.scrollWidth-el.clientWidth));
  assert.ok(overflow.every(n=>n<=1),'Tràn ngang '+overflow+' px tại '+page.url());
}
async function go(page,hash,selector){
  const old=await page.locator('main > *').first().elementHandle();
  await page.evaluate(value=>{location.hash=value},hash);
  await old.waitForElementState('hidden');
  await old.dispose();
  await page.locator(selector).first().waitFor();
  assert.equal(new URL(page.url()).hash,'#'+hash);
}
async function trial(page,impacts){
  await page.locator('[href="#trial"]').first().click();
  for(const k of ['da','de','ds']){
  if(k!=='da')await act(page,'sim:'+k).click();
  for(const i of [0,1,2]){
    const choice=impacts[k][2].choices[i];
    await act(page,'choose:'+i).click();
    const box=page.locator('.consequence').first();
    await box.waitFor();
    const text=await box.innerText();
    for(const item of [choice.metric,choice.message,choice.action])includes(text,item);
    if(k==='da'&&!i)for(const value of ['19','17','DH18532','DH18884','14.000'])includes(text,value);
    if(i)includes(await box.locator('.comparison').innerText(),impacts[k][2].choices[i-1].metric);
    await fits(page);
    if(i!==2)await act(page,'rewind').click();
  }
  console.log('PASS diễn tập',k,'· đủ ba nhánh và so sánh lần trước');
  }
}
async function solve(page,k,i,impact){
  const stage=require('../roles/'+k+'.js')[k].stages[i];
  const {query,values}=require('./'+k+'.json')[i];
  const choice=impact.choices.find(c=>c.ok);
  if(impact.field)assert.equal(values[impact.field],choice.label);
  const route=k+'/'+i+'/';
  await page.setViewportSize(mobile);
  await go(page,route+'brief','main .prose');
  includes(await page.innerText('main'),stage.message);
  await page.click('[data-contact="0"] summary');
  includes(await page.innerText('main'),stage.contacts[0].answer);
  await fits(page);
  await go(page,route+'sql','#query');
  assert.equal((await page.inputValue('#query')).trim(),stage.starter.trim());
  await page.fill('#query',query);
  await act(page,'run').click();
  await act(page,'attach').waitFor({timeout:15000}).catch(async err=>{
    throw Error((await page.innerText('#results'))+' · '+err.message);
  });
  const results=await matrix(page.locator('#results table'));
  const [count,...required]=checkpoints[k][i];
  assert.equal(results.length-1,count,'Số dòng kết quả SQL '+route);
  for(const value of required)assert.ok(results.slice(1).flat().includes(String(value)),'Thiếu giá trị SQL '+route+' '+value);
  if(k==='da'&&i===0){
    await page.fill('#query','SELECT 1');
    await act(page,'attach').click();
    assert.equal(await page.locator('#proofs pre').count(),0,'Ghim kết quả cũ sau khi sửa SQL');
    await page.fill('#query',query);
  }
  await act(page,'attach').click();
  const proof=page.locator('#proofs .proof');
  assert.equal(await proof.locator('pre').textContent(),query.trim());
  assert.deepEqual(await matrix(proof.locator('table')),results.slice(0,13));
  await page.click('#proofs summary');
  await fits(page);
  await go(page,route+'deliver','#submit');
  const evidence=page.locator('main details').filter({has:page.locator('pre')}).first();
  includes(await evidence.textContent(),query);
  assert.deepEqual(await matrix(evidence.locator('table')),results.slice(0,13));
  for(const f of stage.fields){
    const el=page.locator('[name="'+f.id+'"]');
    const value=values[f.id];
    assert.notEqual(value,undefined);
    if(f.type==='select')await el.selectOption({label:value});
    else await el.fill(String(value));
  }
  if(!impact.field)await page.selectOption('select[name=decisionExtra]',{label:choice.label});
  const reason='Đã đối chiếu phạm vi dữ liệu và kiểm tra số liệu của '+stage.title+' trước khi gửi.';
  await page.fill('textarea[name=reason]',reason);
  await fits(page);
  const repair='Đề nghị Hà mở lại 19 đơn và chuyển hai khoản lệch cho Phúc kiểm tra trước 16 giờ.';
  const correction=k==='da'&&i===2;
  if(correction){
    await page.selectOption('select[name=decisionExtra]',{label:impact.choices[0].label});
    await page.click('#submit');
    const prior=page.locator('dialog[open]');
    includes(await prior.locator('.consequence').innerText(),impact.choices[0].metric);
    await act(prior,'edit:da:2:0').click();
    await act(prior,'restoreWork:da:2:0').click();
    await page.selectOption('select[name=decisionExtra]',{label:choice.label});
    await page.fill('textarea[name=repair]',repair);
    assert.equal(await page.inputValue('textarea[name=reason]'),reason);
  }
  await page.click('#submit');
  const dialog=page.locator('dialog[open]');
  const outcome=dialog.locator('.consequence').first();
  await outcome.waitFor();
  const report=await outcome.innerText();
  for(const item of [choice.metric,choice.message,choice.action])includes(report,item);
  if(correction){
    includes(await outcome.locator('.comparison').innerText(),impact.choices[0].metric);
    includes(await dialog.innerText(),repair);
  }
  await fits(page);
  await page.setViewportSize(desktop);
  await fits(page);
  await act(dialog,'close').first().click();
  console.log('PASS',k,i+1,'·',results.length-1,'dòng SQL ·',choice.metric);
  return [stage.title,values[stage.fields.at(-1).id],choice.message,choice.action,query,reason,...(correction?[repair]:[])];
}
async function portfolio(page,expected){
  await go(page,'folder','[data-act="export"]');
  await page.reload();
  const records=page.locator('.record');
  await records.first().waitFor();
  assert.equal(await records.count(),10);
  await act(page,'report:da:2:1').click();
  includes(await page.innerText('dialog[open] .consequence'),'19 đơn phải mở lại');
  await act(page.locator('dialog[open]'),'close').first().click();
  const pending=page.waitForEvent('download');
  await act(page,'export').click();
  const download=await pending;
  const text=await readFile(await download.path(),'utf8');
  for(const value of expected.flat())includes(text,value);
  await page.setViewportSize(mobile);
  await fits(page);
  console.log('PASS 9 chặng và 1 bản trước sửa sau tải lại, xuất đủ SQL, bài viết, lý do và khắc phục');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:mobile,acceptDownloads:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(7000);
    await page.goto(home.href);
    await page.locator('main .hero').waitFor();
    await fits(page);
    const impacts=await page.evaluate(()=>window.IMPACTS);
    assert.ok(impacts,'Chưa nạp impacts.js');
    await trial(page,impacts);
    const expected=[];
    for(const k of ['da','de','ds']){
      for(let i=0;i<3;i++)expected.push(await solve(page,k,i,impacts[k][i]));
    }
    await portfolio(page,expected);
    assert.deepEqual(errors,[]);
  }catch(err){if(errors.length)console.error(errors);throw err}
  finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
