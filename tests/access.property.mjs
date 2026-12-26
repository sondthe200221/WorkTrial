// Local fixtures only. Pass WORKTRIAL_TEST_DATABASE_URL for a separate disposable schema.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {once} from 'node:events';
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes} from 'node:crypto';
import {createPlatform} from '../platform.mjs';
import {createWorkTrialServer} from '../server.mjs';
import {openDatabase} from '../database.mjs';
import {runAdmin} from '../db-admin.mjs';

const seed=Number(process.env.WT_ACCESS_SEED||181607);
const options=(numRuns)=>({seed,numRuns});
const password='fixture-only-0123';
const task=fc.constantFrom('da','de','ds','profile','analyst2','qa','operations2');
const note=fc.array(fc.constantFrom('Đà Nẵng','📬','\n','1',' ','漢字','x','"','\\'),{maxLength:8}).map(a=>a.join(''));
const fresh=async()=>mkdtemp(join(tmpdir(),'wt-access-'));
async function sandbox(t){
  const dataDir=await fresh(), platform=createPlatform({dataDir,invite:''});
  const server=createWorkTrialServer({platform});
  t.after(async()=>{
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    await rm(dataDir,{recursive:true,force:true,maxRetries:3});
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  function client(){
    let username='',cookie='';
    async function call(route,body,expected=username){
      const res=await fetch(origin+'/api/account/'+route,{
        method:body===undefined?'GET':route.startsWith('state/')?'PUT':'POST',
        headers:{origin,cookie,'content-type':'application/json','x-worktrial-user':expected},
        body:body===undefined?undefined:JSON.stringify(body)
      });
      const result=await res.json();
      if(res.headers.has('set-cookie')){
        cookie=res.headers.get('set-cookie').split(';')[0];
        username=result.user||'';
      }
      return {status:res.status,result};
    }
    return {call, cookie:()=>cookie, name:()=>username, register:async name=>{
      const res=await call('register',{username:name,password});
      assert.equal(res.status,200);assert.equal(username,name.toLowerCase());
    }};
  }
  return {client,platform};
}

test('P16a | A session expiring during the storage read cannot receive the snapshot',async t=>{
  const {client,platform}=await sandbox(t);
  const a=client();await a.register('Owner');
  assert.equal((await a.call('state/da',{version:0,data:{memo:'private'}})).status,200);
  const realNow=Date.now();
  let now=realNow;
  const clock=t.mock.method(Date,'now',()=>now);
  try{
    await fc.assert(fc.asyncProperty(task,fc.integer({min:1,max:480}),async (key,minutes)=>{
      now=realNow;
      const c=client();assert.equal((await c.call('login',{username:a.name(),password})).status,200);
      // No time passes until the handler yields to await storage.
      const req={method:'GET',url:'/api/account/state/'+key,headers:{cookie:c.cookie(),'x-worktrial-user':a.name()},resume(){}};
      let status,response;
      const res={setHeader(){},writeHead(code){status=code},end(text){response=JSON.parse(text)}};
      const complete=platform(req,res);
      now+=(480+minutes)*60000;
      await complete;
      assert.equal(status,401);
      assert.deepEqual(response,{error:'unauthorized'});
    }),{...options(3),examples:[['da',1]]});
  }finally{clock.mock.restore()}
});

test('P16b | Account binding, session rotation and revocation across tabs',async t=>{
  const {client}=await sandbox(t);
  const a=client(),b=client(),other=client();
  await Promise.all([a.register('Owner'),other.register('Other')]);
  await fc.assert(fc.asyncProperty(task,note,async (key,memo)=>{
    for(const wrong of ['',other.name()]){
      const x=await a.call('state/'+key,{version:0,data:{memo}},wrong);
      assert.equal(x.status,401);
      assert.equal((await a.call('state/'+key,undefined,wrong)).status,401);
    }
    assert.deepEqual((await other.call('state/'+key)).result,{version:0,data:null});
  }),options(12));
  let current=password;
  await fc.assert(fc.asyncProperty(fc.nat(),async salt=>{
    const next='test-'+salt+'-new-'+current.length+'-credential';
    const credentials={username:a.name(),password:current};
    assert.equal((await b.call('login',credentials)).status,200);
    const old=a.cookie();
    assert.equal((await a.call('password',{...credentials,newPassword:next},other.name())).status,401);
    assert.equal((await b.call('state/da')).status,200);
    assert.equal((await a.call('password',{...credentials,newPassword:next})).status,200);
    assert.notEqual(old,a.cookie());
    assert.equal((await b.call('state/da')).status,401);
    assert.equal((await b.call('login',credentials)).status,401);
    assert.equal((await other.call('state/da')).status,200);
    current=next;
  }),options(3));
  assert.equal((await a.call('logout',{},other.name())).status,401);
  assert.equal((await a.call('logout',{})).status,200);
  assert.equal((await a.call('state/da')).status,401);
});

test('P17 | CAS reference model per user and task, including clear, stale and racing writes',async t=>{
  const {client}=await sandbox(t);
  const users=[client(),client()];
  await Promise.all(users.map((u,i)=>u.register('owner_'+i)));
  const states=new Map();
  const op=fc.record({key:task,owner:fc.integer({min:0,max:1}),kind:fc.constantFrom('race','clear','write','stale','future'),memo:note});
  await fc.assert(fc.asyncProperty(fc.array(op,{minLength:3,maxLength:11}),async actions=>{
    for(const {owner,key,kind,memo} of actions){
      const path='state/'+key,ref=owner+':'+key,u=users[owner];
      const previous=states.get(ref)||{version:0,data:null};
      const version=previous.version;
      if(kind==='stale'||kind==='future'){
        const rejected=await u.call(path,{version:kind==='stale'&&version?version-1:version+1,data:{memo}});
        assert.equal(rejected.status,409);
      }else{
        const payloads=kind==='race'?[null,{memo,id:1},{memo,id:2}]:[kind==='clear'?null:{memo}];
        const responses=await Promise.all(payloads.map(data=>u.call(path,{version,data})));
        const winner=responses.findIndex(r=>r.status===200);
        assert.notEqual(winner,-1);
        responses.forEach((r,i)=>assert.equal(r.status,i===winner?200:409));
        assert.equal(responses[winner].result.version,version+1);
        states.set(ref,{version:version+1,data:payloads[winner]});
        if(kind==='clear')assert.equal((await u.call(path,{version,data:{memo:'old'}})).status,409);
      }
      assert.deepEqual((await u.call(path)).result,states.get(ref)||previous);
      assert.deepEqual((await users[1-owner].call(path)).result,states.get((1-owner)+':'+key)||{version:0,data:null});
    }
  }),options(14));
});

test('P18 | Team inbox only changes for recipient, ownership derived from session',async t=>{
  const {client}=await sandbox(t);
  const a=client(),b=client(),outsider=client();
  await Promise.all([a.register('from_1'),b.register('to_02'),outsider.register('observer')]);
  const freshInbox=async c=>(await c.call('team')).result.items;
  await fc.assert(fc.asyncProperty(fc.constantFrom('da','de','ds'),fc.integer({min:0,max:2}),note,fc.boolean(),async(task,stage,memo,reply)=>{
    const message={to:b.name(),from:outsider.name(),task,stage,content:'Hồ sơ '+memo,reply};
    assert.equal((await a.call('team',message,b.name())).status,401);
    assert.equal((await a.call('team',message)).status,200);
    assert.equal((await a.call('state/inbox')).status,404);
    assert.equal((await b.call('state/inbox',{version:0,data:{items:[]}})).status,404);
    const items=await freshInbox(b);
    assert.equal(items.length,1);
    const [{id,time,...copy}]=items;
    assert.deepEqual(copy,{task,stage,reply,content:message.content,from:a.name()});
    assert.equal((await outsider.call('team',{remove:id})).status,404);
    assert.deepEqual(await freshInbox(b),items);
    assert.equal((await b.call('team',{remove:id})).status,200);
    for(const user of [a,b,outsider])assert.deepEqual(await freshInbox(user),[]);
  }),options(6));
  const send=(u,n)=>u.call('team',{to:b.name(),task:'ds',stage:2,content:'peer '+n});
  const lot=await Promise.all([send(a,1),send(outsider,2),send(a,3)]);
  assert.deepEqual(lot.map(r=>r.status),[200,200,200]);
  assert.deepEqual((await freshInbox(b)).map(m=>m.content).sort(),['peer 1','peer 2','peer 3']);
});

const testDatabase=process.env.WORKTRIAL_TEST_DATABASE_URL;
const integration={skip:!testDatabase&&'Requires an isolated WORKTRIAL_TEST_DATABASE_URL.'};
test('P19 | A rejected restore never commits partial records, a valid backup round-trips',integration,async()=>{
  const {default:pg}=await import('pg');
  const admin=new pg.Pool({connectionString:testDatabase,max:1});
  const root=await fresh();
  const newScope=async fn=>{
    const scope='wt_access_'+randomBytes(12).toString('hex');
    const url=new URL(testDatabase);
    url.searchParams.set('options','-c search_path='+scope);
    await admin.query('CREATE SCHEMA '+scope);
    try{
      const pool=await openDatabase(url.href);
      try{
        const client=await pool.connect();
        try{
          assert.equal((await client.query('SELECT current_schema() AS name')).rows[0].name,scope);
          await fn(client);
        }finally{client.release()}
      }finally{await pool.end()}
    }finally{await admin.query('DROP SCHEMA '+scope+' CASCADE')}
  };
  try{
    await newScope(async source=>{
      await source.query('INSERT INTO users VALUES ($1,$2,$3)',['fixture','1'.repeat(32),'2'.repeat(64)]);
      await fc.assert(fc.asyncProperty(task,fc.integer({min:1,max:9007199254740991}),fc.option(note),async(key,v,text)=>{
        const data=text===null?null:{memo:text};
        await source.query('INSERT INTO states VALUES($1,$2,$3,$4::json) ON CONFLICT (username,task) DO UPDATE SET version=$3,data=$4::json',
          ['fixture',key,v,JSON.stringify(data)]);
        const dest=join(root,randomBytes(8).toString('hex'));
        const written=await runAdmin(source,dest,'backup');
        const manifest=JSON.parse(await readFile(join(dest,'manifest.json'),'utf8'));
        const dir=join(dest,'records');
        await newScope(async target=>{
          // Simulate a changed snapshot after opening it but before final verification.
          const file=join(dir,'state-fixture.'+key+'.json');
          const original=await readFile(file);
          await writeFile(file,JSON.stringify({version:v,data:{replaced:true}}));
          await assert.rejects(runAdmin(target,dir,'restore',manifest),/thay đổi/);
          assert.deepEqual(await runAdmin(target),{users:0,states:0});
          await writeFile(file,original);
          assert.deepEqual(await runAdmin(target,dir,'restore',manifest),written);
          await assert.rejects(runAdmin(target,dir,'restore',manifest),/trống/);
          for(const query of ['SELECT * FROM users ORDER BY username','SELECT * FROM states ORDER BY username,task']){
            assert.deepEqual((await target.query(query)).rows,(await source.query(query)).rows);
          }
        });
      }),{...options(5),examples:[['da',1,null],['profile',Number.MAX_SAFE_INTEGER,'Tiến độ 📬']]});
    });
  }finally{
    await admin.end();
    await rm(root,{recursive:true,force:true,maxRetries:3});
  }
});
