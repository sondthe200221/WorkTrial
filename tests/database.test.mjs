import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
import {openDatabase,postgresStore} from '../database.mjs';
import {createPostgresPlatform} from '../platform.mjs';
import {createWorkTrialServer} from '../server.mjs';

const url = process.env.WORKTRIAL_TEST_DATABASE_URL;
const integration = {skip:!url && 'Set WORKTRIAL_TEST_DATABASE_URL to a dedicated PostgreSQL test database.'};
const salt = 'b'.repeat(32), hash = 'a'.repeat(64);
async function fixture(t) {
  const {default:pg} = await import('pg');
  const admin = new pg.Pool({connectionString:url,max:1});
  const schema = 'wt_test_'+randomBytes(12).toString('hex');
  const testUrl = new URL(url);
  testUrl.searchParams.set('options','-c search_path='+schema);
  const stores = [];
  try { await admin.query('CREATE SCHEMA '+schema); }
  catch (error) { await admin.end(); throw error; }
  t.after(async()=>{
    try {
      await Promise.all(stores.map(s=>s.close()));
      await admin.query('DROP SCHEMA '+schema+' CASCADE');
    } finally { await admin.end(); }
  });
  return {databaseUrl:testUrl.href,async open(){
    const pool = await openDatabase(testUrl.href);
    const store = postgresStore(pool);
    stores.push(store);
    assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name,schema);
    return store;
  }};
}

test('Shared storage never silently falls back to a local demo',async()=>{
  await assert.rejects(createPostgresPlatform({databaseUrl:''}),/WORKTRIAL_DATABASE_URL/);
  await assert.rejects(openDatabase('http://127.0.0.1'),/PostgreSQL/);
});

test('PostgreSQL account uniqueness, foreign keys and payload validation',integration,async t=>{
  const store = await (await fixture(t)).open();
  assert.equal(await store.createAccount('mai',salt,hash),true);
  assert.equal(await store.createAccount('mai',salt,'f'.repeat(64)),false);
  assert.equal((await store.getAccount('mai')).hash,hash);
  await assert.rejects(store.createAccount('Mai',salt,hash),{code:'23514'});
  await assert.rejects(store.createAccount('binh','bad',hash),{code:'23514'});
  await assert.rejects(store.saveState('abc','qa',0,'{}'),{code:'23503'});
  await assert.rejects(store.saveState('mai','unknown',0,'{}'),{code:'23514'});
  for(const bad of ['?', '[]', '"abc"', JSON.stringify({memo:'ạ'.repeat(360000)})])
    await assert.rejects(store.saveState('mai','qa',0,bad));
  assert.equal(await store.getState('mai','qa'),null);
  const limit = JSON.stringify({memo:'a'.repeat(1048576-Buffer.byteLength(JSON.stringify({memo:''})))});
  assert.equal(await store.saveState('mai','qa',0,limit),true);
  assert.equal(JSON.stringify((await store.getState('mai','qa')).data),limit);
});

test('PostgreSQL compare-and-swap across connection pools, clears and restarts',integration,async t=>{
  const {open} = await fixture(t);
  const a = await open(), b = await open();
  await a.createAccount('mai',salt,hash);
  assert.equal(await a.saveState('mai','ba2',42,'{}'),false);
  const race = v=>Promise.all(Array.from({length:20},(_,i)=>
    (i%2?a:b).saveState('mai','ba2',v,JSON.stringify({i}))));
  for (const v of [0,1]) {
    const results = await race(v);
    assert.equal(results.filter(Boolean).length,1);
    assert.deepEqual(await a.getState('mai','ba2'),{version:v+1,data:{i:results.indexOf(true)}});
  }
  assert.equal(await a.saveState('mai','ba2',2,'null'),true);
  assert.equal(await b.saveState('mai','ba2',2,'{}'),false);
  await a.close(); await b.close();
  const c = await open();
  assert.deepEqual(await c.getState('mai','ba2'),{version:3,data:null});
  assert.equal(await c.getState('mai','ba'),null);
  assert.equal(await c.saveState('mai','ba2',3,'{}'),true);
});

test('PostgreSQL session restart and HTTP save/load',integration,async t=>{
  const {databaseUrl} = await fixture(t);
  const account = {username:'mai',password:'practice-only-1234'};
  const state = {version:0,data:{memo:'Phản hồi'}};
  for(const action of ['register','login']){
    const platform = await createPostgresPlatform({databaseUrl,invite:''});
    const server = createWorkTrialServer({platform});
    try{
      server.listen(0,'127.0.0.1');
      await once(server,'listening');
      const origin='http://127.0.0.1:'+server.address().port;
      const headers={origin,'content-type':'application/json','x-worktrial-user':'mai'};
      const res=await fetch(origin+'/api/account/'+action,{method:'POST',headers,body:JSON.stringify(account)});
      assert.equal(res.status,200);
      headers.cookie=res.headers.get('set-cookie').split(';')[0];
      const path=origin+'/api/account/state/analyst2';
      if(action==='register'){
        const wrote=await fetch(path,{method:'PUT',headers,body:JSON.stringify(state)});
        assert.equal(wrote.status,200);
      }
      assert.deepEqual(await (await fetch(path,{headers})).json(),{version:1,data:state.data});
    } finally {
      await new Promise(resolve=>server.close(resolve));
      await platform.close();
    }
  }
});
