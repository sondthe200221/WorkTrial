'use strict';
// node tests/studio.cjs [analyst ba qa marketing]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const home = pathToFileURL(process.env.WORKTRIAL_HTML?path.resolve(process.env.WORKTRIAL_HTML):path.resolve(__dirname, '../index.html')).href;
const mobile = {width:390, height:844};
const desktop = {width:1366, height:768};

async function fits(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, 'Trang tràn chiều ngang ' + overflow + ' px');
}

async function enter(page, field, value) {
  const inputs = page.locator('[name="' + field.id + '"]');
  if (field.type === 'radio' || field.type === 'checkboxes') {
    const list = Array.isArray(value) ? value : [value];
    for (const item of list) {
      const index = field.options.indexOf(item);
      assert.notEqual(index, -1, field.id + ' thiếu lựa chọn ' + item);
      const target = inputs.nth(index);
      assert.equal(await target.inputValue(), item);
      await target.check();
    }
  } else if (field.type === 'select') {
    await inputs.selectOption(value);
  } else {
    await inputs.fill(String(value));
  }
}

async function submit(page) {
  await page.locator('#submit').click();
  const result = page.locator('dialog[open]');
  const text = await result.innerText();
  const score = text.match(/(\d+)\s*\/\s*100/);
  assert.ok(score, text);
  await result.locator('#revise').click();
  await result.waitFor({state:'hidden'});
  return Number(score[1]);
}

async function sql(page) {
  await page.locator('[data-source="sql"]').click();
  await page.locator('#sql').fill(
    'SELECT week, SUM(on_time) AS covered FROM delivery WHERE is_current=1 GROUP BY week ORDER BY week;'
  );
  await page.locator('#runSql').click();
  const output = page.locator('#sqlResult');
  await output.getByRole('cell',{name:'1724',exact:true}).waitFor({timeout:12000});
  assert.match(await output.locator('.bars').innerText(), /1724/);
  assert.match(await output.innerText(), /1840/);
}

async function cart(page) {
  await page.locator('[data-source="0"]').click();
  const button = page.getByRole('button', {name:'Tính phí giao hàng',exact:true});
  const status = button.locator('..').locator('[role="status"]');
  const amount = page.getByLabel('Tiền hàng (đ)', {exact:true});
  await amount.fill('0');
  await button.click();
  assert.match(await status.innerText(), /Nhập số nguyên/);
  await amount.fill('300000');
  for (const [release,method,fee] of [
    ['RC1','Tiêu chuẩn','25.000'], ['RC2','Tiêu chuẩn','0'], ['RC2','Hỏa tốc','20.000']
  ]) {
    await page.locator('[aria-label="Bản thử"]').selectOption(release);
    await page.locator('[aria-label="Giao hàng"]').selectOption(method);
    await button.click();
    assert.ok((await status.innerText()).includes('Phí ' + fee + ' đ'));
  }
}

async function exercise(page, role) {
  const example = require('./' + role + '-example.json');
  await page.goto(home + '#' + role);
  const steps = await page.evaluate(id => window.CASES[id].steps.map(step => step.fields), role);
  const step = n => page.locator('[data-step="' + n + '"]').first().click();
  const wrong = {
    analyst: ['known', '2040', 88], // Includes records without a timestamp.
    ba: ['seconds', '1801', 88], // First second outside the agreed cancellation window.
    qa: ['expressActual', '45000', 80], // Mistake expected shipping cost for the observed one.
    marketing: ['s', '4300', 70] // Break the spending cap and invalidate the forecast.
  }[role];
  assert.ok(wrong, 'Thiếu tình huống sai của ' + role);
  const [id, invalid, expected] = wrong;
  const badStep = steps.findIndex(fields => fields.some(field => field.id === id));
  assert.notEqual(badStep, -1);
  await fits(page);
  if (role === 'analyst') await sql(page);
  if (role === 'qa') await cart(page);
  await page.setViewportSize(mobile);
  for (const [n, fields] of steps.entries()) {
    await step(n);
    await fits(page);
    for (const field of fields) {
      assert.ok(Object.hasOwn(example,field.id), role + ' thiếu dữ liệu ' + field.id);
      await enter(page, field, field.id === id ? invalid : example[field.id]);
    }
  }
  const first = await submit(page);
  assert.equal(first, expected, role + ' sai một mục, nhận ' + first);
  await page.setViewportSize(desktop);
  await page.reload();
  await step(badStep);
  const fix = steps[badStep].find(f => f.id === id);
  assert.equal(await page.locator('[name="' + id + '"]').inputValue(), invalid, 'Thiếu bản nháp ' + role);
  await enter(page, fix, example[id]);
  await step(steps.length - 1);
  assert.equal(await submit(page), 100, 'Bản đã sửa chưa đạt ' + role);
  // A perfect structured answer still needs a written handover. Whitespace is empty.
  const written = steps.flat().find(field => field.type === 'textarea');
  const writtenStep = steps.findIndex(fields => fields.includes(written));
  await step(writtenStep);
  await enter(page, written, '   ');
  await step(steps.length - 1);
  await page.locator('#submit').click();
  assert.equal(await page.locator('dialog[open] #revise').count(), 0, 'Đã chấm bài thiếu tự luận');
  await page.locator('[role="alert"]').first().waitFor();
  await page.locator('[name="' + written.id + '"]').waitFor();
  console.log('PASS', role, first, '→ 100, reload, 390px, 1366px, chặn tự luận trống');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const selected = process.argv.slice(2);
    for (const role of selected.length ? selected : ['analyst','ba','qa','marketing']) {
      const page = await browser.newPage({viewport:desktop});
      const issues = [];
      page.setDefaultTimeout(5000);
      page.on('pageerror', err => issues.push(err.message));
      try {
        await exercise(page, role);
        assert.deepEqual(issues, []);
      } catch (err) {
        console.error(role, issues, err);
        process.exitCode = 1;
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
