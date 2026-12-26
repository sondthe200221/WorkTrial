const {chromium}=require('playwright');const {pathToFileURL}=require('node:url');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
const p=await browser.newPage({viewport:{width:1366,height:768}}),issues=[];
p.setDefaultTimeout(5500);
p.on('pageerror',e=>issues.push(e.message));p.on('console',e=>{if(e.type()==='error')console.log('error',e.text())});
const click=s=>p.locator(s).first().click();
const shot=n=>p.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'worktrial-'+process.pid+'-'+n+'.png'),fullPage:true});
const key=(s)=>p.locator(s).innerText();
await p.goto(pathToFileURL(require('node:path').resolve(__dirname,'../operations.html')).href);
await shot('first');console.log(await key('h1'),issues);
await click('[data-role=ops]');await click('[data-q="0"]');
assert.match(await key('.thread'),/14:00/);
await click('[data-id=DH101]');await click('[value=DH102]');await click('#send');await shot('wrong');assert.match(await key('dialog'),/Thừa DH102/);
await click('[data-action=retry]');await click('[value=DH102]');for(const n of [105,109,111])await click('[data-id=DH'+n+']');await click('#send');
assert.match(await key('dialog'),/giảm 4/);await shot('fixed');
for(const ids of [[101,109,111],[102,112],[107,112],[204,206]]){await click('[data-action=next]');for(const n of ids)await click('[data-id=DH'+n+']');await click('#send');assert.match(await key('dialog'),/chính xác/)}
await click('dialog [data-action=history]');console.log(await key('#progress'));
await click('[data-review="1,0"]');assert.match(await key('dialog'),/Thừa DH102/);await click('dialog [data-action=close]');
await p.reload();assert.equal(await key('#picked'),'Đã chọn 4 đơn');await click('[data-action=clear]');
await p.selectOption('#filter','road');await click('#all');assert.match(await key('#picked'),/4 đơn/);
await p.fill('#search','104');assert.match(await key('#picked'),/4 ẩn/);
await click('[data-action=history]');await click('[data-action=reset]');await click('[data-action=confirm]');
await p.setViewportSize({width:390,height:844});await shot('mobile');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);await click('#toggle');await click('[data-task="4"]');await click('[data-id=DH107]');await click('#send');assert.match(await key('dialog'),/DH112/);
await click('[data-action=retry]');const download=p.waitForEvent('download');await click('[data-action=download]');console.log((await download).suggestedFilename());
assert.deepEqual(issues,[]);console.log('PASS interactive file demo and responsive');
if(process.argv.includes('live')){
 await p.setViewportSize({width:1440,height:900});await p.goto('http://127.0.0.1:4173/operations.html');
 await p.locator('#provider.active').waitFor();await shot('qwen');
 await click('[data-role=care]');await click('[data-q="1"]');await p.locator('.loading').waitFor({state:'hidden',timeout:70000});console.log(await key('.thread'));await shot('conversation');
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});


