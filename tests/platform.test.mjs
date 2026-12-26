import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp, rm, readdir, readFile} from 'node:fs/promises';
import {createPlatform} from '../platform.mjs';
import {createWorkTrialServer} from '../server.mjs';

const password = 'practice-only-123';
async function fixture(t,opts={}) {
  const dataDir = await mkdtemp(join(tmpdir(),'worktrial-check-'));
  let server, origin, platform;
  const stop = async () => {
    if (server?.listening) await new Promise(resolve=>server.close(resolve));
  };
  const start = async () => {
    await stop();
    platform = createPlatform({dataDir,invite:'',...opts});
    server = createWorkTrialServer({platform});
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    origin = 'http://127.0.0.1:'+server.address().port;
  };
  t.after(async()=>{
    await stop();
    await rm(dataDir,{recursive:true,force:true});
  });
  await start();

  function client() {
    let cookie='', name='';
    async function request(route,body,extra={}) {
      const headers = {cookie,origin,'content-type':'application/json',...extra};
      const method = body === undefined ? 'GET' : route.startsWith('state/') ? 'PUT' : 'POST';
      const res = await fetch(origin+'/api/account/'+route,{
        method,headers,body:body===undefined ? undefined : JSON.stringify(body)
      });
      const result = await res.json(), setCookie=res.headers.get('set-cookie');
      if (setCookie) {
        cookie = setCookie.split(';')[0];
        name = result.user || '';
      }
      return {status:res.status,result,setCookie};
    }
    return {
      request, cookie:()=>cookie,
      active:()=>platform.authenticated({headers:{cookie}}),
      register:(username,invite)=>request('register',{username,password,invite}),
      login:(username,pw=password)=>request('login',{username,password:pw}),
      state:(key,body,expected=name)=>request('state/'+key,body,{'x-worktrial-user':expected})
    };
  }
  return {dataDir,client,restart:start};
}

test('Password changes require the current password, rotate sessions and preserve Data Lab state',async t=>{
 const {client}=await fixture(t);
 const a=client(),b=client(),username='data_lab';
 await a.register(username);
 await b.login(username);
 const data={saved:['da']};
 assert.equal((await a.state('profile',{data,version:0})).status,200);
 const newPassword='another-practice-123',h={'x-worktrial-user':username};
 assert.equal((await a.request('password',{username,password:'wrong-password',newPassword},h)).status,401);
 assert.ok(b.active());
 assert.equal((await a.request('password',{username,password,newPassword},h)).status,200);
 assert.ok(!b.active());
 assert.equal((await b.login(username)).status,401);
 assert.equal((await b.login(username,newPassword)).status,200);
 assert.deepEqual((await b.state('profile')).result.data,data);
});

test('Tài khoản, nghề và ngày tách biệt. Hai tab đổi tài khoản không thể ghi chéo', async t=>{
  const {client,dataDir}=await fixture(t);
  const a=client(),b=client();
  assert.equal((await a.state('analyst')).status,401);
  const [one,two]=await Promise.all([a.register('Mai_01'),b.register('binh-2')]);
  assert.equal(one.result.user,'mai_01');
  assert.equal(two.result.user,'binh-2');
  assert.match(one.setCookie,/HttpOnly.*SameSite=Strict/);
  const data={values:{memo:'Đã kiểm tra hai tuần.'}};
  assert.deepEqual((await a.state('analyst',{version:0,data})).result,{version:1});
  assert.equal((await a.request('state/analyst')).status,401);
  assert.equal((await b.state('analyst',{version:0,data},'mai_01')).status,401);
  assert.equal((await b.state('analyst',undefined,'mai_01')).status,401);
  for (const result of [await a.state('analyst2'),await a.state('ba'),await b.state('analyst')])
    assert.deepEqual(result.result,{version:0,data:null});
  assert.deepEqual((await a.state('analyst')).result,{version:1,data});
  for(const file of await readdir(dataDir)) {
    const text=await readFile(join(dataDir,file),'utf8');
    assert.equal(text.includes(password),false);
    assert.equal(text.includes(a.cookie().split('=')[1]),false);
  }
});

test('Lưu cùng phiên bản chỉ một lần thành công. Xóa bài giữ số phiên bản chống khôi phục nhầm', async t=>{
  const {client}=await fixture(t);
  const a=client(),b=client();
  const registered=await Promise.all([a.register('qa_team'),b.register('QA_TEAM')]);
  assert.deepEqual(registered.map(v=>v.status).sort(),[200,409]);
  assert.equal((await (registered[0].status===409?a:b).login('qa_team')).status,200);
  const submitted=await Promise.all(Array.from({length:12},(_,i)=>
    (i%2?a:b).state('qa2',{version:0,data:{i}})));
  assert.equal(submitted.filter(v=>v.status===409).length,11);
  const winner=submitted.findIndex(v=>v.status===200);
  assert.ok(winner>=0);
  assert.deepEqual((await b.state('qa2')).result,{version:1,data:{i:winner}});
  assert.deepEqual((await a.state('qa2',{version:1,data:null})).result,{version:2});
  assert.equal((await b.state('qa2',{version:1,data:{old:true}})).status,409);
  assert.deepEqual((await a.state('qa2')).result,{version:2,data:null});
});

test('Khởi động lại giữ bài nhưng yêu cầu đăng nhập lại. Đăng xuất thu hồi cookie',async t=>{
  const {client,restart}=await fixture(t);
  const a=client();
  await a.register('Operations');
  const data={records:[{tries:[['DH101']]}]};
  assert.equal((await a.state('operations',{version:0,data})).status,200);
  assert.ok(a.active());
  await restart();
  assert.equal(a.active(),false);
  assert.deepEqual((await a.request('me')).result,{user:null});
  assert.equal((await a.login('operations','incorrect-secret')).status,401);
  assert.equal((await a.login('operations')).status,200);
  assert.deepEqual((await a.state('operations')).result,{version:1,data});
  const old=a.cookie();
  const logout=await a.request('logout',{});
  assert.match(logout.setCookie,/Max-Age=0/);
  assert.equal((await a.request('me',undefined,{cookie:old})).result.user,null);
});

test('Mã mời, chính sách cookie và giới hạn trạng thái 1 MiB',async t=>{
  const {client}=await fixture(t,{invite:'test-class',secure:true});
  const a=client();
  assert.equal((await a.register('intern')).status,403);
  assert.equal((await a.register('tên sai','test-class')).status,400);
  const signup=await a.register('intern','test-class');
  assert.match(signup.setCookie,/^__Host-wt_sid=.*Secure$/);
  assert.equal((await a.state('unlisted')).status,404);
  assert.equal((await a.state('marketing',{version:'0',data:{}})).status,400);
  const memo='a'.repeat(1024*1024-Buffer.byteLength(JSON.stringify({memo:''})));
  assert.equal((await a.state('marketing',{version:0,data:{memo:memo+'x'}})).status,413);
  assert.equal((await a.state('marketing',{version:0,data:{memo}})).status,200);
  assert.equal((await a.state('marketing')).result.data.memo.length,memo.length);
  const denied=await a.request('logout',{}, {origin:'https://unrelated.invalid'});
  assert.equal(denied.status,403);
  assert.ok(a.active());
});
