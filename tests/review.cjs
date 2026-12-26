'use strict';
// node tests/review.cjs [path/to/WorkTrial.html]
const {chromium}=require('playwright');
const {readFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const followups=require('./followup-examples.json');
const home=pathToFileURL(resolve(process.argv[2]||resolve(__dirname,'../index.html'))).href;
const mobile={width:390,height:844},desktop={width:1366,height:768};

async function fits(page){
  const over=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
    .map(el=>el.scrollWidth-el.clientWidth));
  assert.ok(over.every(n=>n<=1),'Tràn ngang trang hoặc phản hồi '+over);
}
async function snapshot(page){
  const pending=page.waitForEvent('download');
  await page.click('dialog [data-do=snapshot]');
  const file=await pending;
  return {name:file.suggestedFilename(),text:await readFile(await file.path(),'utf8')};
}
async function fill(page,role,values){
  const steps=await page.evaluate(k=>window.CASES[k].steps.map(s=>s.fields),role);
  for(const [i,fields] of steps.entries()){
    await page.click('[data-step="'+i+'"]');
    for(const f of fields){
      const el=page.locator('[name="'+f.id+'"]');
      const v=values[f.id];
      assert.ok(v!==undefined,'Thiếu dữ liệu '+role+' '+f.id);
      if(f.type==='select')await el.selectOption(v);
      else if(f.type==='radio'||f.type==='checkboxes'){
        for(const item of [].concat(v))await el.nth(f.options.indexOf(item)).check();
      }else await el.fill(String(v));
    }
  }
}
async function feedback(page,role){
  const note=await page.evaluate(k=>window.mentorNotes?.[k],role);
  assert.ok(note,'Thiếu bản mẫu '+role);
  assert.ok(!(await page.innerText('body')).includes(note.sample),'Lộ mẫu trước khi nộp');
  await page.click('#submit');
  const dialog=page.locator('dialog[open]');
  assert.match(await dialog.innerText(),/100\s*\/\s*100/);
  const example=dialog.locator('details.mentor');
  assert.equal(await example.count(),1,role+' cần một ví dụ');
  assert.equal(await example.getAttribute('open'),null,'Ví dụ tự mở');
  assert.ok(!(await dialog.innerText()).includes(note.sample));
  await example.locator('summary').first().click();
  const text=await example.innerText();
  assert.ok(note.why.length>=2);
  for(const item of [note.sample,...note.why,note.pitfall,note.challenge])
    assert.ok(text.includes(item),'Thiếu nội dung '+role+' '+item);
  await fits(page);
  return note.sample;
}
async function checkChanges(page,items){
  const changes=page.locator('dialog[open] details.changes');
  if(await changes.getAttribute('open')===null)await changes.locator('summary').first().click();
  const text=await changes.innerText();
  for(const item of items)assert.ok(text.includes(item),'Thiếu thay đổi '+item);
  await fits(page);
}
async function qa(page){
  const A='Theo em cần kiểm tra thêm.',B=followups.qa2.memo,C='Bản nháp C chưa yêu cầu phát hành.';
  const reason='Bổ sung hai giỏ độc lập để phân biệt thao tác đổi phương thức.';
  const memo=page.locator('[name=memo]');
  const quote=async(method,fee)=>{
    await page.getByLabel('Phương thức giao').selectOption(method);
    await page.getByRole('button',{name:'Xem phí RC3'}).click();
    assert.ok((await page.innerText('#source [role=status]')).includes('Phí '+fee+' đ'));
  };
  const newCart=()=>page.getByRole('button',{name:'Tạo giỏ mới'}).click();
  await page.click('.shift[href="#qa2"]');
  await page.click('[data-do=previous]');
  assert.match(await page.innerText('dialog'),/chưa nộp/i);
  await page.click('dialog [data-do=close]');
  await quote('Tiêu chuẩn',0);
  await quote('Hỏa tốc',20000);
  await quote('Hỏa tốc',45000); // Retry on the same cart is not a fresh-cart control.
  await fill(page,'qa2',{...followups.qa2,memo:A});
  const sample=await feedback(page,'qa2');
  const warnings=page.locator('dialog .evidence');
  const missing=(await warnings.allInnerTexts()).join(' ');
  assert.match(missing,/A · .*giỏ mới/i);
  assert.match(missing,/C · /);
  assert.doesNotMatch(missing,/B · /);
  const first=await snapshot(page);
  assert.ok(first.text.includes(A)&&!first.text.includes(sample));
  assert.match(first.text,/Giỏ 1 · Hỏa tốc · 300000 đ · Phí 20000 đ/);
  assert.doesNotMatch(first.text,/Giỏ 2 · Hỏa tốc/);
  await page.click('#revise');
  await newCart();
  await quote('Hỏa tốc',45000);
  await newCart();
  await page.getByLabel('Tiền hàng (đ)').fill('299999');
  await quote('Tiêu chuẩn',25000);
  await quote('Hỏa tốc',45000);
  await page.click('[data-step="1"]');
  assert.equal(await memo.inputValue(),A,'Mở mẫu đã làm đổi bài');
  await memo.fill(B);
  await page.fill('#revisionNote',reason);
  await page.click('#submit');
  assert.match(await page.innerText('dialog'),/100\s*\/\s*100/);
  assert.match((await warnings.allInnerTexts()).join(' '),/A, B, C/,'Chưa xác nhận đủ ba chuỗi thao tác');
  await checkChanges(page,[A,B,reason,'0 điểm tự động']);
  const second=await snapshot(page);
  assert.notEqual(second.name,first.name);
  for(const item of [A,B,reason,'Giỏ 2 · Hỏa tốc · 300000 đ · Phí 45000 đ','Giỏ 3 · Hỏa tốc · 299999 đ · Phí 45000 đ'])
    assert.ok(second.text.includes(item),'Thiếu trong tệp B '+item);
  assert.ok(!second.text.includes(sample));
  await page.click('dialog [data-do=close]');
  await memo.fill(C);
  await page.setViewportSize(desktop);
  await page.reload();
  assert.equal(await memo.inputValue(),C);
  for(const [index,expected] of [second,first].entries()){
    await page.click('[data-do=history]');
    await page.click('[data-entry="'+index+'"]');
    if(index===0)await checkChanges(page,[A,B]);
    else assert.match((await warnings.allInnerTexts()).join(' '),/giỏ mới/i);
    assert.deepEqual(await snapshot(page),expected,'Lẫn bản nháp hoặc lượt nộp khác');
    await page.click('dialog [data-do=close]');
    assert.equal(await memo.inputValue(),C);
  }
  assert.equal(await page.inputValue('#revisionNote'),'','Ghi chú lượt B tự sang lượt khác');
  await page.click('#submit');
  await page.locator('dialog[open] #revise').waitFor();
  console.log('PASS qa2 · 100 → 100, đối chứng giỏ mới, mẫu, A/B và nháp C, ghi chú tùy chọn');
}
async function oldSubmission(page){
  // Seed the v2 shape in the test profile. Old entries had neither revision notes nor diffs.
  const values=require('./ba-example.json');
  const date='08:30:00 10/11/2026';
  await page.evaluate(({values,date})=>{
    const entry={values,date,asked:[],score:100};
    localStorage.setItem('worktrial.v2.ba',JSON.stringify({values,history:[entry]}));
  },{values,date});
  await page.goto(home+'#ba');
  await page.reload();
  await page.click('[data-do=history]');
  await page.click('[data-entry="0"]');
  const saved=await snapshot(page);
  assert.ok(saved.text.includes(date)&&saved.text.includes(values.acceptance));
  await page.click('#revise');
  assert.equal(await page.inputValue('[name=story]'),values.story);
  console.log('PASS ba · đọc và tải lượt cũ không có ghi chú sửa');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:mobile}),errors=[];
    page.setDefaultTimeout(6500);
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(home);
    await page.locator('.shift').first().waitFor();
    for(const size of [desktop,mobile]){
      await page.setViewportSize(size);
      await fits(page);
      assert.equal(await page.locator('.card').count(),5);
      for(const [key,recipient] of Object.entries({analyst:'Lan',ba:'Mai',qa:'Dương',marketing:'Thảo',operations:'trưởng ca'})){
        const card=page.locator('.card').filter({has:page.locator('.shift[href="#'+key+'2"]')});
        const outcome=card.locator('.outcome');
        assert.ok(await outcome.isVisible(),key+' thiếu đầu ra trên thẻ');
        assert.ok((await outcome.innerText()).includes(recipient),key+' thiếu người nhận');
        assert.equal(await card.locator('.shift').count(),2);
      }
    }
    await qa(page);
    await page.click('dialog [data-do=close]');
    await page.click('.logo');
    const pick=page.waitForEvent('download');
    await page.click('[data-do=portfolio]');
    const saved=await require('node:fs/promises').readFile(await (await pick).path(),'utf8');
    assert.ok(saved.includes('Giỏ 3 · Hỏa tốc')&&!saved.includes('Ví dụ tham khảo'));
    for(const key of ['analyst','ba','qa','marketing',...Object.keys(followups)]){
      if(key==='qa2')continue;
      await page.goto(home+'#'+key);
      await page.locator('[data-step="0"]').waitFor();
      const answers=followups[key]||require('./'+key+'-example.json');
      await fill(page,key,answers);
      if(key==='ba2'){
        await page.click('[data-do=previous]');
        assert.ok((await page.innerText('dialog')).includes(require('./ba-example.json').acceptance));
        await page.click('dialog [data-do=close]');
        assert.equal(await page.inputValue('[name=memo]'),answers.memo);
      }
      await feedback(page,key);
      const fix=page.locator('dialog [data-fix]');
      const field=await fix.getAttribute('data-fix');
      await fix.click();
      assert.equal(await page.evaluate(()=>document.activeElement.name),field);
      assert.equal(await page.inputValue('[name="'+field+'"]'),answers[field]);
      console.log('PASS',key,'· mở ví dụ có chú giải sau nộp');
    }
    await oldSubmission(page);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
